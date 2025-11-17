
import { MonsterType, MonsterTemplate, EvolutionOption } from './types';

export const INITIAL_SOULS = 10;

// Image Mappings based on user attachment order
// Sucubo: image_0, Elemental: image_1, Zumbi: image_2 (Bat), Besta: image_3 (Wolf)
const IMAGES = {
  [MonsterType.SUCUBO]: './image_0.jpg',
  [MonsterType.ELEMENTAL]: './image_1.jpg',
  [MonsterType.ZUMBI]: './image_2.jpg',
  [MonsterType.BESTA]: './image_3.jpg',
};

export const MONSTER_TEMPLATES: Record<MonsterType, MonsterTemplate> = {
  [MonsterType.BESTA]: { 
    name: 'Besta',
    description: 'A feral predator. Has a chance to turn victims into more beasts.',
    power: 2, resistance: 2, speed: 2, armor: 0, cost: 1,
    abilityDescription: 'Proliferation: 20% chance to spawn a new Besta on soul harvest.',
    image: IMAGES[MonsterType.BESTA]
  },
  [MonsterType.SUCUBO]: { 
    name: 'Sucubo',
    description: 'A seductive demon. Ignores defenses to reach her prey.',
    power: 1, resistance: 1, speed: 4, armor: 0, cost: 2,
    abilityDescription: 'Phase Shift: Completely ignores Kingdom Barriers.',
    image: IMAGES[MonsterType.SUCUBO]
  },
  [MonsterType.ELEMENTAL]: { 
    name: 'Elemental',
    description: 'A being of pure energy. Converts power into both offense and defense.',
    power: 4, resistance: 1, speed: 1, armor: 0, cost: 4,
    abilityDescription: 'Affinity: Adds 50% Power to Attack and Armor. Stealth is halved.',
    image: IMAGES[MonsterType.ELEMENTAL]
  },
  [MonsterType.ZUMBI]: { 
    name: 'Zumbi',
    description: 'A rotting corpse that refuses to die. Protects the horde.',
    power: 1, resistance: 4, speed: 1, armor: 0, cost: 3,
    abilityDescription: 'Meat Shield: Soldiers prioritize Zumbis in defense phase.',
    image: IMAGES[MonsterType.ZUMBI]
  },
};

export const UPGRADE_COST = 1;
export const ATTRIBUTE_INCREMENT = 1;

export const INITIAL_KINGDOM_STATS = {
  vigilance: 2,
  barrier: 1,
  citizenPerception: 2,
  citizenPower: 1,
  soldierPower: 5,
};

export const XP_SETTINGS = {
  STEALTH_SUCCESS: 10,
  HUNT_SUCCESS_PER_SOUL: 5,
  COMBAT_WIN: 25,
  DEFENSE_SURVIVE: 15,
  KILL_SOLDIER: 30,
  BASE_MAX_XP: 100,
};

export const EVOLUTION_TREE: Record<MonsterType, [EvolutionOption, EvolutionOption]> = {
  [MonsterType.BESTA]: [
    {
      name: 'Dire Wolf',
      description: 'Larger, stronger, and faster.',
      powerBonus: 3, resistanceBonus: 2, speedBonus: 2, armorBonus: 1, cost: 5
    },
    {
      name: 'Werewolf',
      description: 'A humanoid beast with terrifying combat potential.',
      powerBonus: 5, resistanceBonus: 1, speedBonus: 1, armorBonus: 0, cost: 5
    }
  ],
  [MonsterType.SUCUBO]: [
    {
      name: 'Lilith',
      description: 'The queen of night. Unmatched speed and allure.',
      powerBonus: 2, resistanceBonus: 2, speedBonus: 5, armorBonus: 0, cost: 6
    },
    {
      name: 'Siren',
      description: 'Her song breaks the strongest wills.',
      powerBonus: 4, resistanceBonus: 1, speedBonus: 2, armorBonus: 0, cost: 6
    }
  ],
  [MonsterType.ELEMENTAL]: [
    {
      name: 'Ifrit',
      description: 'A demon of pure hellfire.',
      powerBonus: 6, resistanceBonus: 0, speedBonus: 0, armorBonus: 2, cost: 8
    },
    {
      name: 'Magma Golem',
      description: 'Hardened lava shell grants immense protection.',
      powerBonus: 2, resistanceBonus: 5, speedBonus: -1, armorBonus: 5, cost: 8
    }
  ],
  [MonsterType.ZUMBI]: [
    {
      name: 'Ghoul',
      description: 'Feasts on the dead to regenerate.',
      powerBonus: 3, resistanceBonus: 3, speedBonus: 2, armorBonus: 0, cost: 5
    },
    {
      name: 'Lich',
      description: 'An undead mage with dark powers.',
      powerBonus: 5, resistanceBonus: 1, speedBonus: 1, armorBonus: 1, cost: 7
    }
  ]
};
