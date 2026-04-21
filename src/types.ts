/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type CharacterClass = 'Warrior' | 'Elf Ranger' | 'Paladin' | 'Cursed Rogue' | 'Water Mage';

export interface Stats {
  energy: number;
  focus: number;
  strength: number;
  immunity: number;
  calm: number;
  glow: number;
}

export interface MealAnalysis {
  mealName: string;
  stats: Stats;
  loreTip: string;
  suggestion: string;
  comboAlert?: string;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  reward: string;
  progress: number;
  total: number;
  isClaimed: boolean;
}

export interface PartyMember {
  id: string;
  name: string;
  class: CharacterClass;
  streak: number;
  damage: number;
}

export interface Boss {
  id: string;
  name: string;
  hp: number;
  maxHp: number;
  daysRemaining: number;
  weakness: string;
  weaknessItems: string[];
  imageSeed: string;
  color: string;
}

export interface GameState {
  playerName: string;
  level: number;
  xp: number;
  nextLevelXp: number;
  characterClass: CharacterClass;
  stats: Stats;
  maxStats: Stats;
  quests: Quest[];
  activeBossId: string;
  availableBosses: Boss[];
}
