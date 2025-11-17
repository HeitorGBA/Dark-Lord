
import React from 'react';
import { Monster } from '../types';
import { MONSTER_TEMPLATES } from '../constants';
import { Heart, Zap, Wind, Shield, Skull, Star } from 'lucide-react';

interface MonsterCardProps {
  monster: Monster;
  canUpgrade: boolean;
  onUpgrade: (id: string, stat: 'power' | 'resistance' | 'speed') => void;
  onEvolve: (id: string) => void;
}

export const MonsterCard: React.FC<MonsterCardProps> = ({ monster, canUpgrade, onUpgrade, onEvolve }) => {
  const isDead = monster.status === 'DEAD';
  const template = MONSTER_TEMPLATES[monster.type];
  const imageSrc = template?.image || '';

  return (
    <div className={`relative rounded-lg border-2 transition-all duration-300 flex flex-col h-full overflow-hidden ${
      isDead 
        ? 'bg-neutral-900 border-neutral-700 opacity-60 grayscale' 
        : 'bg-neutral-800 border-red-900/50 hover:border-red-500 shadow-lg shadow-red-900/20'
    }`}>
      {/* Image Background / Header */}
      <div className="h-32 w-full bg-black relative overflow-hidden group">
        {imageSrc && (
          <img 
            src={imageSrc} 
            alt={monster.type} 
            className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity duration-500"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 to-transparent"></div>
        
        <div className="absolute bottom-2 left-4 right-4 flex justify-between items-end">
           <div>
              <span className="text-xs font-bold text-red-400 uppercase tracking-wider flex items-center gap-1 drop-shadow-md">
                {monster.type} <span className="bg-neutral-950/80 text-white px-1.5 py-0.5 rounded text-[10px]">Lvl {monster.level}</span>
              </span>
              <h3 className="font-bold text-lg text-gray-100 leading-none drop-shadow-lg">{monster.name}</h3>
           </div>
           
           {isDead ? <Skull className="text-neutral-400" /> : (
             <div className="flex flex-col items-end">
                <div className="text-[9px] text-purple-300 mb-0.5 drop-shadow-md">XP {monster.xp}/{monster.maxXp}</div>
                <div className="w-14 h-1 bg-neutral-800/80 rounded-full overflow-hidden border border-neutral-600">
                  <div 
                    className="bg-purple-500 h-full"
                    style={{ width: `${Math.min(100, (monster.xp / monster.maxXp) * 100)}%` }}
                  ></div>
                </div>
             </div>
           )}
        </div>
      </div>

      <div className="p-4 pt-2 space-y-3 flex-1 flex flex-col">
        {/* Health Bar */}
        <div className="w-full bg-neutral-950 h-2.5 rounded-full overflow-hidden border border-neutral-800">
          <div 
            className="bg-red-700 h-full transition-all duration-500" 
            style={{ width: `${Math.min(100, (monster.resistance / monster.maxResistance) * 100)}%` }}
          ></div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2 text-sm mt-1">
          <div className="flex flex-col items-center bg-neutral-900/50 p-1 rounded border border-neutral-800">
            <div className="flex items-center text-red-300 mb-1 text-xs">
              <Zap size={12} className="mr-1" /> Pwr
            </div>
            <span className="font-mono text-white font-bold">{monster.power}</span>
            {!isDead && !monster.evolutionReady && canUpgrade && (
              <button 
                onClick={() => onUpgrade(monster.id, 'power')}
                className="mt-1 text-[10px] bg-red-900/60 hover:bg-red-700 text-white px-2 py-0.5 rounded-full w-full transition-colors"
              >
                +
              </button>
            )}
          </div>

          <div className="flex flex-col items-center bg-neutral-900/50 p-1 rounded border border-neutral-800">
            <div className="flex items-center text-green-300 mb-1 text-xs">
              <Heart size={12} className="mr-1" /> Res
            </div>
            <span className="font-mono text-white font-bold">{monster.resistance}/{monster.maxResistance}</span>
            {!isDead && !monster.evolutionReady && canUpgrade && (
              <button 
                onClick={() => onUpgrade(monster.id, 'resistance')}
                className="mt-1 text-[10px] bg-green-900/60 hover:bg-green-700 text-white px-2 py-0.5 rounded-full w-full transition-colors"
              >
                +
              </button>
            )}
          </div>

          <div className="flex flex-col items-center bg-neutral-900/50 p-1 rounded border border-neutral-800">
            <div className="flex items-center text-blue-300 mb-1 text-xs">
              <Wind size={12} className="mr-1" /> Spd
            </div>
            <span className="font-mono text-white font-bold">{monster.speed}</span>
            {!isDead && !monster.evolutionReady && canUpgrade && (
              <button 
                onClick={() => onUpgrade(monster.id, 'speed')}
                className="mt-1 text-[10px] bg-blue-900/60 hover:bg-blue-700 text-white px-2 py-0.5 rounded-full w-full transition-colors"
              >
                +
              </button>
            )}
          </div>
        </div>
        
        <div className="mt-auto">
           {!isDead && monster.evolutionReady ? (
             <button 
               onClick={() => onEvolve(monster.id)}
               className="w-full flex items-center justify-center bg-purple-900 hover:bg-purple-800 text-white text-xs font-bold py-2 rounded border border-purple-500 animate-pulse shadow-[0_0_10px_rgba(168,85,247,0.5)]"
             >
               <Star size={14} className="mr-2" /> ASCEND
             </button>
           ) : (
             <div className="flex justify-center items-center opacity-40 hover:opacity-100 transition-opacity cursor-help text-[10px] text-neutral-400 bg-neutral-950 rounded py-1" title={`Hidden Armor: ${monster.armor}`}>
               <Shield size={10} className="mr-1" /> {monster.armor} Armor (Hidden)
             </div>
           )}
        </div>
      </div>
    </div>
  );
};
