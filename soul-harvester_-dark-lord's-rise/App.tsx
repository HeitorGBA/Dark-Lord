import React, { useState, useEffect, useRef } from 'react';
import { Monster, Kingdom, GamePhase, MonsterType, BattleLog, EvolutionOption } from './types';
import { INITIAL_SOULS, MONSTER_TEMPLATES, INITIAL_KINGDOM_STATS, UPGRADE_COST, ATTRIBUTE_INCREMENT, XP_SETTINGS } from './constants';
import { processAttackPhase, processDefensePhase, generateId } from './utils/gameLogic';
import { MonsterCard } from './components/MonsterCard';
import { SummonModal } from './components/SummonModal';
import { EvolutionModal } from './components/EvolutionModal';
import { Ghost, Sword, Eye, BrickWall, Activity, User, RefreshCcw, Skull, BookOpen, History, Save } from 'lucide-react';

const STORAGE_KEY = 'soulHarvesterSave';

const App: React.FC = () => {
  // --- Initial State Loading ---
  const loadState = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved);
      }
    } catch (e) {
      console.error("Failed to load save", e);
    }
    return null;
  };

  const savedData = loadState();

  // Game State
  const [souls, setSouls] = useState<number>(savedData?.souls ?? INITIAL_SOULS);
  const [monsters, setMonsters] = useState<Monster[]>(savedData?.monsters ?? []);
  const [kingdom, setKingdom] = useState<Kingdom>(savedData?.kingdom ?? INITIAL_KINGDOM_STATS);
  const [phase, setPhase] = useState<GamePhase>(savedData?.phase ?? GamePhase.PREPARATION);
  const [turn, setTurn] = useState<number>(savedData?.turn ?? 1);
  const [logs, setLogs] = useState<BattleLog[]>(savedData?.logs ?? []);
  const [gameOverReason, setGameOverReason] = useState<string>('');

  // Modal States
  const [isSummonModalOpen, setIsSummonModalOpen] = useState(false);
  const [monsterToEvolve, setMonsterToEvolve] = useState<Monster | null>(null);
  const [showSaveIndicator, setShowSaveIndicator] = useState(false);

  const logContainerRef = useRef<HTMLDivElement>(null);

  // Scroll logs to bottom
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs]);

  // --- Auto Save Effect ---
  useEffect(() => {
    if (phase !== GamePhase.GAME_OVER) {
      const dataToSave = {
        souls,
        monsters,
        kingdom,
        phase,
        turn,
        logs
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
      
      // Visual feedback for save
      setShowSaveIndicator(true);
      const timer = setTimeout(() => setShowSaveIndicator(false), 1000);
      return () => clearTimeout(timer);
    }
  }, [souls, monsters, kingdom, phase, turn, logs]);

  // --- Actions ---

  const summonMonster = (type: MonsterType) => {
    const template = MONSTER_TEMPLATES[type];
    if (souls < template.cost) return;

    const newMonster: Monster = {
      id: generateId(),
      type,
      name: `${type} ${monsters.filter(m => m.type === type).length + 1}`,
      power: template.power,
      resistance: template.resistance,
      maxResistance: template.resistance,
      speed: template.speed,
      armor: template.armor,
      soulsCarried: 0,
      status: 'ALIVE',
      level: 1,
      xp: 0,
      maxXp: XP_SETTINGS.BASE_MAX_XP,
      evolutionReady: false
    };

    setSouls(prev => prev - template.cost);
    setMonsters(prev => [...prev, newMonster]);
    addLog(`Summoned ${newMonster.name}.`, 'info');
  };

  const upgradeMonster = (id: string, stat: 'power' | 'resistance' | 'speed') => {
    if (souls < UPGRADE_COST) return;

    setMonsters(prev => prev.map(m => {
      if (m.id === id) {
        const updates: Partial<Monster> = {};
        if (stat === 'power') updates.power = m.power + ATTRIBUTE_INCREMENT;
        if (stat === 'resistance') {
            updates.resistance = m.resistance + ATTRIBUTE_INCREMENT;
            updates.maxResistance = m.maxResistance + ATTRIBUTE_INCREMENT;
        }
        if (stat === 'speed') updates.speed = m.speed + ATTRIBUTE_INCREMENT;
        return { ...m, ...updates };
      }
      return m;
    }));

    setSouls(s => s - UPGRADE_COST);
    addLog(`Upgraded monster stats.`, 'info');
  };

  const openEvolutionModal = (id: string) => {
    const monster = monsters.find(m => m.id === id);
    if (monster) {
      setMonsterToEvolve(monster);
    }
  };

  const evolveMonster = (monsterId: string, option: EvolutionOption) => {
    if (souls < option.cost) return;

    setSouls(prev => prev - option.cost);
    setMonsters(prev => prev.map(m => {
      if (m.id === monsterId) {
        return {
          ...m,
          name: option.name,
          power: m.power + option.powerBonus,
          resistance: m.resistance + option.resistanceBonus,
          maxResistance: m.maxResistance + option.resistanceBonus,
          speed: m.speed + option.speedBonus,
          armor: m.armor + option.armorBonus,
          level: m.level + 1,
          xp: 0,
          maxXp: Math.floor(m.maxXp * 1.5), // Harder to level up next time
          evolutionReady: false
        };
      }
      return m;
    }));
    
    setMonsterToEvolve(null);
    addLog(`Monster evolved into ${option.name}!`, 'success');
  };

  const addLog = (message: string, type: BattleLog['type']) => {
    setLogs(prev => [...prev, { id: generateId(), turn, message, type }]);
  };

  // --- Phase Management ---

  const startAttack = () => {
    if (monsters.filter(m => m.status !== 'DEAD').length === 0) {
      addLog("You have no monsters to attack with!", 'warning');
      return;
    }

    setPhase(GamePhase.ATTACK_CALCULATION);
    
    // Small delay for UX
    setTimeout(() => {
      const result = processAttackPhase(monsters, kingdom, turn);
      setMonsters(result.updatedMonsters);
      setKingdom(result.updatedKingdom);
      setLogs(prev => [...prev, ...result.logs]);
      
      // Animate/Wait before Defense
      setTimeout(() => {
        if (result.soulsGained > 0) {
           setSouls(prev => prev + result.soulsGained);
           addLog(`Total Souls Harvested: ${result.soulsGained}`, 'success');
        }
        startDefense(result.updatedMonsters, result.updatedKingdom);
      }, 1500);
    }, 500);
  };

  const startDefense = (currentMonsters: Monster[], currentKingdom: Kingdom) => {
    setPhase(GamePhase.DEFENSE_CALCULATION);
    
    setTimeout(() => {
      const result = processDefensePhase(currentMonsters, currentKingdom, turn);
      setMonsters(result.updatedMonsters);
      setKingdom(result.updatedKingdom);
      setLogs(prev => [...prev, ...result.logs]);

      if (result.gameOver) {
        setPhase(GamePhase.GAME_OVER);
        setGameOverReason('Your army has been annihilated.');
        localStorage.removeItem(STORAGE_KEY); // Clear save on death
      } else if (currentKingdom.soldierPower <= 0 && currentMonsters.every(m => m.status === 'DEAD')) {
          setPhase(GamePhase.GAME_OVER);
          setGameOverReason('Mutual destruction. The dark lineage ends.');
          localStorage.removeItem(STORAGE_KEY);
      } else {
        setTurn(t => t + 1);
        setPhase(GamePhase.PREPARATION);
      }
    }, 1500);
  };

  const restartGame = () => {
    setSouls(INITIAL_SOULS);
    setMonsters([]);
    setKingdom(INITIAL_KINGDOM_STATS);
    setPhase(GamePhase.PREPARATION);
    setTurn(1);
    setLogs([]);
    setGameOverReason('');
    localStorage.removeItem(STORAGE_KEY);
  };

  // --- UI Helpers ---

  const getPhaseLabel = () => {
    switch(phase) {
      case GamePhase.PREPARATION: return "Preparation Phase";
      case GamePhase.ATTACK_CALCULATION: return "Attack Phase";
      case GamePhase.DEFENSE_CALCULATION: return "Defense Phase";
      case GamePhase.GAME_OVER: return "Game Over";
      default: return "";
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-gray-200 flex flex-col md:flex-row relative">
      
      {/* Modals */}
      {isSummonModalOpen && (
        <SummonModal 
          onClose={() => setIsSummonModalOpen(false)} 
          onSummon={summonMonster} 
          currentSouls={souls} 
        />
      )}
      {monsterToEvolve && (
        <EvolutionModal
          monster={monsterToEvolve}
          currentSouls={souls}
          onClose={() => setMonsterToEvolve(null)}
          onEvolve={evolveMonster}
        />
      )}

      {/* LEFT PANEL: Game Board & Monsters */}
      <div className="flex-1 flex flex-col p-4 md:p-6 overflow-y-auto">
        
        {/* Header */}
        <header className="flex justify-between items-center mb-8 border-b border-red-900/30 pb-4">
          <div>
            <h1 className="text-4xl md:text-5xl font-creepster text-red-600 tracking-wider drop-shadow-[0_2px_2px_rgba(255,0,0,0.2)]">
              Soul Harvester
            </h1>
            <div className="flex items-center gap-3">
              <p className="text-neutral-500 text-sm">Turn {turn} • {getPhaseLabel()}</p>
              {showSaveIndicator && (
                <span className="text-green-500 text-xs flex items-center animate-pulse">
                  <Save size={10} className="mr-1"/> Saved
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center bg-neutral-900 px-4 py-2 rounded-lg border border-red-900/50">
            <Ghost className="text-purple-400 mr-2 animate-pulse" />
            <span className="text-2xl font-bold text-purple-100">{souls}</span>
            <span className="text-xs text-neutral-500 ml-2 uppercase tracking-widest">Souls</span>
          </div>
        </header>

        {/* Main Content Area */}
        {phase === GamePhase.GAME_OVER ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center animate-in fade-in zoom-in duration-700">
            <Skull size={80} className="text-red-600 mb-4" />
            <h2 className="text-5xl font-creepster text-white mb-4">DEFEAT</h2>
            <p className="text-xl text-neutral-400 max-w-md mb-8">{gameOverReason}</p>
            <button 
              onClick={restartGame}
              className="flex items-center bg-red-700 hover:bg-red-600 text-white px-8 py-3 rounded font-bold tracking-wider transition-colors"
            >
              <RefreshCcw className="mr-2" /> Resurrect
            </button>
          </div>
        ) : (
          <div className="flex-1">
            
            {/* Kingdom Stats Bar */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
               <div className="bg-neutral-900/50 p-3 rounded border border-neutral-800 flex flex-col items-center">
                 <div className="text-xs text-neutral-500 uppercase mb-1 flex items-center"><Eye size={12} className="mr-1"/> Vigilance</div>
                 <div className="font-mono text-yellow-500">{kingdom.vigilance}</div>
               </div>
               <div className="bg-neutral-900/50 p-3 rounded border border-neutral-800 flex flex-col items-center">
                 <div className="text-xs text-neutral-500 uppercase mb-1 flex items-center"><BrickWall size={12} className="mr-1"/> Barrier</div>
                 <div className="font-mono text-blue-400">{kingdom.barrier}</div>
               </div>
               <div className="bg-neutral-900/50 p-3 rounded border border-neutral-800 flex flex-col items-center">
                 <div className="text-xs text-neutral-500 uppercase mb-1 flex items-center"><Activity size={12} className="mr-1"/> Perception</div>
                 <div className="font-mono text-orange-400">{kingdom.citizenPerception}</div>
               </div>
               <div className="bg-neutral-900/50 p-3 rounded border border-neutral-800 flex flex-col items-center">
                 <div className="text-xs text-neutral-500 uppercase mb-1 flex items-center"><User size={12} className="mr-1"/> Cit. Power</div>
                 <div className="font-mono text-red-400">{kingdom.citizenPower}</div>
               </div>
               <div className="bg-neutral-900/50 p-3 rounded border border-neutral-800 flex flex-col items-center col-span-2 md:col-span-1">
                 <div className="text-xs text-neutral-500 uppercase mb-1 flex items-center"><Sword size={12} className="mr-1"/> Soldiers</div>
                 <div className="font-mono text-gray-200 text-xl">{kingdom.soldierPower}</div>
               </div>
            </div>

            {/* Monsters Grid */}
            <h3 className="text-xl font-bold text-neutral-300 mb-4 flex items-center">
              <Ghost className="mr-2 text-neutral-500" size={20}/> Your Horde ({monsters.filter(m => m.status !== 'DEAD').length})
            </h3>
            
            {monsters.length === 0 ? (
              <div className="text-center py-12 border-2 border-dashed border-neutral-800 rounded-lg text-neutral-600">
                No monsters summoned yet. Open the Grimoire to summon your army.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                {monsters.map(monster => (
                  <MonsterCard 
                    key={monster.id} 
                    monster={monster} 
                    canUpgrade={souls >= UPGRADE_COST && phase === GamePhase.PREPARATION}
                    onUpgrade={upgradeMonster}
                    onEvolve={openEvolutionModal}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* RIGHT PANEL: Controls & Logs */}
      <div className="w-full md:w-80 bg-[#111] border-l border-neutral-800 p-4 flex flex-col h-[50vh] md:h-auto shrink-0">
        
        {/* Summoning Control */}
        <div className="mb-6">
          <button
            onClick={() => setIsSummonModalOpen(true)}
            disabled={phase !== GamePhase.PREPARATION}
            className="w-full bg-neutral-800 hover:bg-neutral-700 hover:border-red-500 text-left p-4 rounded border border-neutral-700 transition-all group"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-red-200 font-bold flex items-center"><BookOpen size={16} className="mr-2"/> Open Grimoire</span>
              <span className="text-xs text-neutral-500 group-hover:text-red-400">Summon</span>
            </div>
            <p className="text-xs text-neutral-500">View monster details and conjure new minions.</p>
          </button>
        </div>

        {/* Action Button */}
        <div className="mb-6">
          <button
            onClick={startAttack}
            disabled={phase !== GamePhase.PREPARATION || monsters.filter(m => m.status !== 'DEAD').length === 0}
            className={`w-full py-4 rounded font-bold text-lg tracking-wider uppercase transition-all duration-200 flex items-center justify-center
              ${phase === GamePhase.PREPARATION 
                ? 'bg-red-700 hover:bg-red-600 text-white shadow-[0_0_15px_rgba(220,38,38,0.5)]' 
                : 'bg-neutral-800 text-neutral-500 cursor-not-allowed'}`
            }
          >
             {phase === GamePhase.PREPARATION ? (
               <>Begin Assault <Sword className="ml-2" /></>
             ) : (
               <><Activity className="animate-spin mr-2"/> Processing...</>
             )}
          </button>
        </div>

        {/* Battle Log */}
        <div className="flex-1 flex flex-col min-h-0 bg-neutral-950 rounded border border-neutral-800">
          <div className="p-2 border-b border-neutral-800 text-xs font-bold text-neutral-500 flex items-center">
            <History size={12} className="mr-1" /> Chronicles
          </div>
          <div 
            ref={logContainerRef}
            className="flex-1 overflow-y-auto p-2 space-y-2 font-mono text-xs"
          >
            {logs.length === 0 && <span className="text-neutral-700 italic">The chronicles are empty...</span>}
            {logs.map(log => (
              <div key={log.id} className={`p-2 rounded border-l-2 animate-in fade-in slide-in-from-left-1 duration-300
                ${log.type === 'danger' ? 'bg-red-950/30 border-red-600 text-red-200' : 
                  log.type === 'success' ? 'bg-green-950/30 border-green-600 text-green-200' : 
                  log.type === 'warning' ? 'bg-yellow-950/30 border-yellow-600 text-yellow-200' : 
                  'bg-neutral-900/50 border-neutral-600 text-neutral-400'}`}
              >
                <span className="opacity-50 text-[10px] mr-2">[T{log.turn}]</span>
                {log.message}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;