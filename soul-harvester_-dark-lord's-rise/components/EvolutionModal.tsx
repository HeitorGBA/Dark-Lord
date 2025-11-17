import React from 'react';
import { Monster, EvolutionOption } from '../types';
import { EVOLUTION_TREE } from '../constants';
import { X, ArrowUpCircle, Shield, Zap, Wind, Heart } from 'lucide-react';

interface EvolutionModalProps {
  monster: Monster;
  currentSouls: number;
  onClose: () => void;
  onEvolve: (monsterId: string, option: EvolutionOption) => void;
}

export const EvolutionModal: React.FC<EvolutionModalProps> = ({ monster, currentSouls, onClose, onEvolve }) => {
  const options = EVOLUTION_TREE[monster.type];

  if (!options) return null;

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-neutral-900 w-full max-w-3xl rounded-xl border-2 border-purple-900 shadow-[0_0_30px_rgba(147,51,234,0.3)] flex flex-col max-h-[90vh] overflow-hidden">
        <div className="p-6 bg-gradient-to-r from-neutral-900 to-purple-900/20 border-b border-purple-900/30 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-creepster text-purple-400">Evolution Ascension</h2>
            <p className="text-gray-400 text-sm">Choose a destiny for <span className="text-white font-bold">{monster.name}</span>.</p>
          </div>
          <button onClick={onClose} className="text-neutral-500 hover:text-white"><X /></button>
        </div>

        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 overflow-y-auto">
          {options.map((option, idx) => {
            const canAfford = currentSouls >= option.cost;
            
            return (
              <div key={idx} className="bg-neutral-800 rounded-lg p-5 border border-neutral-700 hover:border-purple-500 transition-all group flex flex-col">
                <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold text-purple-200 group-hover:text-purple-400 transition-colors">{option.name}</h3>
                    <div className={`text-xs font-bold px-2 py-1 rounded ${canAfford ? 'bg-purple-900/50 text-purple-200' : 'bg-red-900/30 text-red-500'}`}>
                        {option.cost} Souls
                    </div>
                </div>
                
                <p className="text-sm text-gray-400 mb-4 min-h-[40px]">{option.description}</p>

                <div className="space-y-2 mb-6 bg-neutral-900/50 p-3 rounded">
                   <div className="flex justify-between text-sm">
                        <span className="text-neutral-500 flex items-center"><Zap size={12} className="mr-1"/> Power</span>
                        <span className="text-green-400">+{option.powerBonus}</span>
                   </div>
                   <div className="flex justify-between text-sm">
                        <span className="text-neutral-500 flex items-center"><Heart size={12} className="mr-1"/> Resistance</span>
                        <span className="text-green-400">+{option.resistanceBonus}</span>
                   </div>
                   <div className="flex justify-between text-sm">
                        <span className="text-neutral-500 flex items-center"><Wind size={12} className="mr-1"/> Speed</span>
                        <span className="text-green-400">+{option.speedBonus}</span>
                   </div>
                   <div className="flex justify-between text-sm">
                        <span className="text-neutral-500 flex items-center"><Shield size={12} className="mr-1"/> Armor</span>
                        <span className="text-green-400">+{option.armorBonus}</span>
                   </div>
                </div>

                <button 
                    onClick={() => onEvolve(monster.id, option)}
                    disabled={!canAfford}
                    className={`mt-auto w-full py-3 rounded font-bold uppercase tracking-widest flex items-center justify-center
                    ${canAfford ? 'bg-purple-700 hover:bg-purple-600 text-white shadow-lg shadow-purple-900/20' : 'bg-neutral-700 text-neutral-500 cursor-not-allowed'}`}
                >
                    <ArrowUpCircle size={16} className="mr-2" /> Evolve
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};