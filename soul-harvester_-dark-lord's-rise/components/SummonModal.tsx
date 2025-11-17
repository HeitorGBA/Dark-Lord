
import React from 'react';
import { MonsterType } from '../types';
import { MONSTER_TEMPLATES } from '../constants';
import { X, Shield, Zap, Wind, Heart } from 'lucide-react';

interface SummonModalProps {
  onClose: () => void;
  onSummon: (type: MonsterType) => void;
  currentSouls: number;
}

export const SummonModal: React.FC<SummonModalProps> = ({ onClose, onSummon, currentSouls }) => {
  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-neutral-900 w-full max-w-5xl rounded-xl border border-red-900/50 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="p-6 border-b border-neutral-800 flex justify-between items-center bg-neutral-950">
          <div>
            <h2 className="text-3xl font-creepster text-red-500">Dark Grimoire</h2>
            <p className="text-neutral-400 text-sm">Conjure nightmare fuel from the void.</p>
          </div>
          <button onClick={onClose} className="text-neutral-400 hover:text-white">
            <X size={24} />
          </button>
        </div>

        <div className="overflow-y-auto p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Object.values(MonsterType).map((type) => {
            const template = MONSTER_TEMPLATES[type];
            const canAfford = currentSouls >= template.cost;

            return (
              <div key={type} className={`relative group flex flex-col border rounded-lg overflow-hidden transition-all ${canAfford ? 'border-neutral-700 hover:border-red-500 hover:scale-[1.02]' : 'border-neutral-800 opacity-50 grayscale'}`}>
                
                {/* Image Area */}
                <div className="h-32 w-full bg-black relative">
                  <img src={template.image} alt={template.name} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-all" />
                  <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 via-transparent to-transparent"></div>
                  <div className="absolute bottom-2 left-2">
                     <h3 className="text-lg font-bold text-white drop-shadow-md">{template.name}</h3>
                  </div>
                  <div className="absolute top-2 right-2">
                    <span className={`text-xs font-bold px-2 py-1 rounded shadow-md ${canAfford ? 'bg-red-700 text-white' : 'bg-neutral-800 text-neutral-400'}`}>
                        {template.cost} Souls
                    </span>
                  </div>
                </div>

                <div className="p-3 bg-neutral-800 flex-1 flex flex-col">
                  <p className="text-neutral-400 text-xs italic mb-3 h-8 leading-tight overflow-hidden">{template.description}</p>

                  <div className="grid grid-cols-4 gap-1 mb-3 bg-neutral-900/50 p-1.5 rounded border border-neutral-800/50">
                    <div className="text-center">
                      <div className="text-[10px] text-neutral-500 flex justify-center"><Zap size={10}/></div>
                      <div className="font-mono text-sm text-red-300 font-bold">{template.power}</div>
                    </div>
                    <div className="text-center">
                      <div className="text-[10px] text-neutral-500 flex justify-center"><Heart size={10}/></div>
                      <div className="font-mono text-sm text-green-300 font-bold">{template.resistance}</div>
                    </div>
                    <div className="text-center">
                      <div className="text-[10px] text-neutral-500 flex justify-center"><Wind size={10}/></div>
                      <div className="font-mono text-sm text-blue-300 font-bold">{template.speed}</div>
                    </div>
                    <div className="text-center border-l border-neutral-800">
                      <div className="text-[10px] text-neutral-500 flex justify-center text-yellow-500"><Shield size={10}/></div>
                      <div className="font-mono text-sm text-yellow-500 font-bold">{template.armor}</div>
                    </div>
                  </div>

                  <div className="mb-4 flex-1">
                    <span className="text-[10px] font-bold text-red-400 uppercase tracking-wider">Trait</span>
                    <p className="text-xs text-gray-300 leading-snug">{template.abilityDescription}</p>
                  </div>

                  <button
                    onClick={() => { onSummon(type); onClose(); }}
                    disabled={!canAfford}
                    className={`w-full py-2 rounded font-bold text-xs uppercase tracking-wider flex items-center justify-center mt-auto
                      ${canAfford ? 'bg-red-900 hover:bg-red-700 text-white border border-red-800' : 'bg-neutral-900 text-neutral-600 cursor-not-allowed border border-neutral-800'}`}
                  >
                    {canAfford ? 'Summon' : 'Locked'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
