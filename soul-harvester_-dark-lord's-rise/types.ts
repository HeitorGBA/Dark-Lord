
export enum MonsterType {
  BESTA = 'Besta',
  SUCUBO = 'Sucubo',
  ELEMENTAL = 'Elemental',
  ZUMBI = 'Zumbi'
}

export interface Monster {
  id: string;
  type: MonsterType;
  name: string; 
  power: number;
  resistance: number;
  maxResistance: number;
  speed: number;
  armor: number; // Hidden stat
  soulsCarried: number;
  status: 'ALIVE' | 'DEAD' | 'DEFENDING';
  
  // Progression
  level: number;
  xp: number;
  maxXp: number;
  evolutionReady: boolean;

  // State for Defense Phase
  justLostCombat?: boolean;
}

export interface Kingdom {
  vigilance: number; 
  barrier: number; 
  citizenPerception: number; 
  citizenPower: number; 
  soldierPower: number; 
}

export enum GamePhase {
  PREPARATION = 'PREPARATION',
  ATTACK_CALCULATION = 'ATTACK_CALCULATION',
  DEFENSE_CALCULATION = 'DEFENSE_CALCULATION',
  GAME_OVER = 'GAME_OVER'
}

export interface BattleLog {
  id: string;
  turn: number;
  message: string;
  type: 'info' | 'success' | 'danger' | 'warning';
}

export interface EvolutionOption {
  name: string;
  description: string;
  powerBonus: number;
  resistanceBonus: number;
  speedBonus: number;
  armorBonus: number;
  cost: number;
}

export interface MonsterTemplate {
  name: string;
  description: string;
  power: number;
  resistance: number;
  speed: number;
  armor: number;
  cost: number;
  abilityDescription: string;
  image: string; // Added image path
}
