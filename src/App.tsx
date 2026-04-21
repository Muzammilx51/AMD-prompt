/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sword, 
  Shield, 
  Zap, 
  Heart, 
  Sparkles, 
  Utensils, 
  Camera, 
  User, 
  Users, 
  Trophy, 
  Skull, 
  ScrollText, 
  Flame,
  ChevronRight,
  Brain,
  Moon,
  Info,
  Target,
  Send,
  Timer,
  BookOpen,
  Zap as EnergyIcon
} from 'lucide-react';
import { GameState, Stats, MealAnalysis, CharacterClass } from './types.ts';
import { analyzeMeal } from './services/geminiService.ts';

// --- Shared Components ---

const StatBar = ({ label, value, max, icon: Icon, color, glowColor, gradient }: any) => {
  const percentage = (value / max) * 100;
  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center text-[10px] tracking-widest font-bold">
        <div className="flex items-center gap-1.5">
          <Icon className="w-3 h-3" style={{ color }} />
          <span className="uppercase text-white/70">{label}</span>
        </div>
        <span className="font-mono text-white/50">{value}/{max}</span>
      </div>
      <div className="stat-bar-bg border-white/10" style={{ borderColor: `${color}44` }}>
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className="h-full relative overflow-hidden"
          style={{ 
            background: gradient || `linear-gradient(90deg, ${color}cc, ${color})`,
            boxShadow: `0 0 10px ${color}66`
          }}
        >
          <div className="absolute inset-0 bg-white/10" />
        </motion.div>
      </div>
    </div>
  );
};

const FantasyButton = ({ children, onClick, active, pulse }: any) => (
  <button onClick={onClick} className="btn-fantasy-primary group">
    <div className="btn-fantasy-primary-inner group-hover:bg-transparent">
      {children}
    </div>
  </button>
);

// --- Dummy Data ---

const INITIAL_STATE: GameState = {
  playerName: "",
  characterClass: "Warrior",
  level: 1,
  xp: 0,
  nextLevelXp: 1000,
  stats: {
    energy: 20,
    focus: 20,
    strength: 20,
    immunity: 20,
    calm: 20,
    glow: 20
  },
  maxStats: {
    energy: 100,
    focus: 100,
    strength: 100,
    immunity: 100,
    calm: 100,
    glow: 100
  },
  quests: [
    {
      id: "q1",
      title: "Hero's First Bite",
      description: "Log your first meal to awaken your latent attributes.",
      reward: "Newbie Adventurer Badge",
      progress: 0,
      total: 1,
      isClaimed: false
    }
  ],
  activeBossId: "b1",
  availableBosses: [
    {
      id: "b1",
      name: "Sugar Demon",
      hp: 10000,
      maxHp: 10000,
      daysRemaining: 7,
      weakness: "Bitter Essence",
      weaknessItems: ["Bitter Gourd", "Broccoli", "Eggs", "Tofu"],
      imageSeed: "dark-demon-rpg",
      color: "#ff4444"
    },
    {
      id: "b2",
      name: "Sodium Golem",
      hp: 12000,
      maxHp: 12000,
      daysRemaining: 14,
      weakness: "Potassium Strike",
      weaknessItems: ["Banana", "Spinach", "Coconut Water", "Potato"],
      imageSeed: "stone-golem-fantasy",
      color: "#fbbf24"
    },
    {
      id: "b3",
      name: "Brain Fog Hydra",
      hp: 8000,
      maxHp: 8000,
      daysRemaining: 5,
      weakness: "Omega Clarity",
      weaknessItems: ["Walnuts", "Blueberries", "Dark Chocolate", "Salmon"],
      imageSeed: "hydra-mist-monster",
      color: "#60a5fa"
    },
    {
      id: "b4",
      name: "Inflammatory Wraith",
      hp: 15000,
      maxHp: 15000,
      daysRemaining: 10,
      weakness: "Cural Essence",
      weaknessItems: ["Turmeric", "Ginger", "Green Tea", "Garlic"],
      imageSeed: "wraith-specter-dark",
      color: "#a855f7"
    }
  ]
};

const CharacterCreation = ({ onComplete }: { onComplete: (name: string, characterClass: CharacterClass) => void }) => {
  const [name, setName] = useState('');
  const [selectedClass, setSelectedClass] = useState<CharacterClass>('Warrior');
  
  const classes: { name: CharacterClass, desc: string, icon: any, seed: string }[] = [
    { name: 'Warrior', desc: 'Focuses on Strength and Raw Power.', icon: Sword, seed: 'fantasy-knight' },
    { name: 'Elf Ranger', desc: 'Masters of Speed and Agility.', icon: Zap, seed: 'elf-archer' },
    { name: 'Paladin', desc: 'Defenders with high Immunity and Vitality.', icon: Shield, seed: 'cleric-warrior' },
    { name: 'Water Mage', desc: 'Wields Calm and Focus magic.', icon: Brain, seed: 'wizard-water' },
    { name: 'Cursed Rogue', desc: 'Harnesses Dark Energy and Glow.', icon: Sparkles, seed: 'rogue-assassin' },
  ];

  const currentClassData = classes.find(c => c.name === selectedClass) || classes[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onComplete(name.trim(), selectedClass);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="fixed inset-0 z-[100] bg-fantasy-bg flex items-center justify-center p-6 sm:p-12 overflow-y-auto"
    >
      <div className="max-w-xl w-full space-y-12 py-12">
        <div className="text-center space-y-4">
          <div className="inline-block p-4 border-2 border-fantasy-gold rotate-45 mb-4 shadow-[0_0_20px_rgba(255,215,0,0.3)] bg-fantasy-purple">
             <Flame className="w-10 h-10 text-fantasy-gold -rotate-45" />
          </div>
          <h2 className="text-4xl font-serif text-fantasy-gold tracking-[0.3em] uppercase glow-text-gold">Awaken, Hero</h2>
          <p className="text-white/40 italic">"The Sugar Barrens await your arrival. Identity yourself."</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-10">
          <div className="space-y-4">
            <label className="text-[10px] uppercase font-bold tracking-[0.2em] text-fantasy-gold block text-center">Your Legend's Name</label>
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="ENTER NAME..."
              className="w-full bg-black/40 border-b-2 border-fantasy-gold/30 focus:border-fantasy-gold p-4 text-2xl text-center text-white font-serif outline-none transition-all placeholder:text-white/10 uppercase"
              autoFocus
            />
          </div>

          <div className="space-y-6">
            <label className="text-[10px] uppercase font-bold tracking-[0.2em] text-fantasy-gold block text-center">Choose Your Path</label>
            
            <div className="flex flex-col sm:flex-row gap-8 items-center">
              <div className="w-48 h-64 border-4 border-fantasy-gold/30 bg-fantasy-header relative overflow-hidden shrink-0 shadow-2xl">
                <img 
                  src={`https://picsum.photos/seed/${currentClassData.seed}/400/600`} 
                  alt={selectedClass}
                  className="w-full h-full object-cover grayscale contrast-125 opacity-60"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black to-transparent p-4">
                  <p className="text-[10px] text-fantasy-gold uppercase font-bold tracking-widest text-center">{selectedClass}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 flex-1">
                {classes.map((c) => (
                  <div 
                    key={c.name}
                    onClick={() => setSelectedClass(c.name)}
                    className={`fantasy-card p-3 cursor-pointer transition-all border-2 ${selectedClass === c.name ? 'border-fantasy-gold bg-fantasy-gold/10' : 'border-white/5 hover:border-white/20'}`}
                  >
                    <div className="flex items-center gap-3">
                      <c.icon className={`w-4 h-4 ${selectedClass === c.name ? 'text-fantasy-gold' : 'text-white/40'}`} />
                      <div>
                        <h4 className={`font-serif text-xs uppercase tracking-wider ${selectedClass === c.name ? 'text-fantasy-gold' : 'text-white/70'}`}>{c.name}</h4>
                        <p className="text-[8px] text-gray-500 italic">{c.desc}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <FantasyButton active pulse disabled={!name.trim()}>
            BEGIN THE QUEST
          </FantasyButton>
        </form>
      </div>
    </motion.div>
  );
};

// --- Pages ---

const HomeScreen = ({ gameState, activeBoss, setView }: any) => {
  const classImageSeeds: Record<string, string> = {
    'Warrior': 'fantasy-knight',
    'Elf Ranger': 'elf-archer',
    'Paladin': 'cleric-warrior',
    'Water Mage': 'wizard-water',
    'Cursed Rogue': 'rogue-assassin'
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      className="h-full p-4 lg:p-8"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full">
        {/* Col 1: Attributes */}
        <div className="lg:col-span-3 space-y-6">
          <div className="fantasy-card p-4">
            <h2 className="fantasy-card-title">Vital Attributes</h2>
            <div className="space-y-4">
              <StatBar label="Energy" value={gameState.stats.energy} max={gameState.maxStats.energy} icon={EnergyIcon} color="#f97316" gradient="linear-gradient(90deg, #7c2d12, #f97316)" />
              <StatBar label="Focus" value={gameState.stats.focus} max={gameState.maxStats.focus} icon={Brain} color="#60a5fa" gradient="linear-gradient(90deg, #1e3a8a, #60a5fa)" />
              <StatBar label="Strength" value={gameState.stats.strength} max={gameState.maxStats.strength} icon={Sword} color="#ef4444" gradient="linear-gradient(90deg, #7f1d1d, #ef4444)" />
              <StatBar label="Immunity" value={gameState.stats.immunity} max={gameState.maxStats.immunity} icon={Shield} color="#eab308" gradient="linear-gradient(90deg, #713f12, #eab308)" />
              <StatBar label="Calm" value={gameState.stats.calm} max={gameState.maxStats.calm} icon={Moon} color="#a855f7" gradient="linear-gradient(90deg, #581c87, #a855f7)" />
              <StatBar label="Glow" value={gameState.stats.glow} max={gameState.maxStats.glow} icon={Sparkles} color="#ec4899" gradient="linear-gradient(90deg, #831843, #ec4899)" />
            </div>
          </div>

          <div className="fantasy-card p-4 border-fantasy-purple/30">
            <h2 className="fantasy-card-title !text-fantasy-purple !border-fantasy-purple/20">Sustenance Tips</h2>
            <div className="space-y-3">
               <div className="flex items-start gap-2 text-[11px] text-gray-300">
                 <span className="text-fantasy-gold mt-1">✦</span>
                 <p>Combine <span className="text-white font-bold">Turmeric + Black Pepper</span> to unlock massive immunity.</p>
               </div>
               <div className="flex items-start gap-2 text-[11px] text-gray-300">
                 <span className="text-fantasy-gold mt-1">✦</span>
                 <p>Consume <span className="text-white font-bold">Walnuts</span> for direct DHA brain fuel.</p>
               </div>
               <button 
                 onClick={() => setView('library')}
                 className="w-full mt-2 border border-fantasy-purple/30 py-2 text-[10px] text-fantasy-purple uppercase font-bold hover:bg-fantasy-purple hover:text-white transition-colors"
               >
                 OPEN LIBRARY
               </button>
            </div>
          </div>
        </div>

        {/* Col 2: Character Central */}
        <div className="lg:col-span-6 flex flex-col items-center justify-between pb-8 min-h-[500px]">
          <div className="text-center z-10">
            <h3 className="text-fantasy-gold text-4xl font-serif uppercase tracking-[0.2em] glow-text-gold">{gameState.playerName}</h3>
            <p className="text-fantasy-purple text-sm tracking-[0.4em] mb-4 uppercase">LEVEL {gameState.level} {gameState.characterClass}</p>
          </div>

          <div className="relative w-full flex-1 flex items-center justify-center py-8">
             <div className="absolute w-96 h-96 bg-fantasy-purple rounded-full blur-[100px] opacity-20" />
             <div className="w-72 h-96 border-4 border-fantasy-gold shadow-[0_0_50px_rgba(123,47,190,0.3)] bg-fantasy-header relative overflow-hidden group">
               <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-80 z-10" />
               <img 
                 src={`https://picsum.photos/seed/${classImageSeeds[gameState.characterClass]}/600/900`} 
                 alt="Hero"
                 className="absolute inset-0 w-full h-full object-cover grayscale contrast-125 brightness-[0.7] sepia-[0.2] transition-transform duration-700 group-hover:scale-110"
                 referrerPolicy="no-referrer"
               />
               <div className="absolute inset-0 shadow-[inset_0_0_100px_rgba(0,0,0,0.8)] z-20" />
               <div className="relative z-30 flex flex-col items-center justify-end h-full pb-8 px-6 text-center">
                  <p className="text-gray-300 text-[10px] italic leading-relaxed font-serif bg-black/60 p-2 border border-white/5 shadow-2xl">
                    "A {gameState.characterClass} is forged in the fires of discipline and fueled by the essence of pure nutrition."
                  </p>
               </div>
             </div>
          </div>

          <div className="w-full lg:px-12 z-10">
            <FantasyButton onClick={() => setView('log')}>LOG A MEAL</FantasyButton>
          </div>
        </div>

      {/* Col 3: Quests & Boss */}
      <div className="lg:col-span-3 space-y-6">
        <div className="fantasy-card p-4">
          <h2 className="fantasy-card-title">Active Quest</h2>
          <div className="bg-black/40 p-3 border-l-2 border-fantasy-gold">
            <p className="text-xs font-bold text-fantasy-gold mb-1 uppercase tracking-wider">{gameState.quests[0].title}</p>
            <p className="text-[10px] text-gray-400 leading-tight mb-3 italic">{gameState.quests[0].description}</p>
            <div className="flex justify-between text-[10px] mb-1 font-mono">
              <span className="text-gray-500 uppercase">Progress</span>
              <span>Day {gameState.quests[0].progress} / {gameState.quests[0].total}</span>
            </div>
            <div className="h-2 bg-white/5 rounded-full overflow-hidden">
              <div 
                className="h-full bg-fantasy-gold shadow-[0_0_10px_rgba(255,215,0,0.5)]" 
                style={{ width: `${(gameState.quests[0].progress / gameState.quests[0].total) * 100}%` }}
              />
            </div>
          </div>
        </div>

        <div className="fantasy-card p-4 border-fantasy-red/30">
          <h2 className="fantasy-card-title !text-fantasy-red !border-fantasy-red/20">Boss Alert</h2>
          <div className="text-center space-y-4 py-2">
            <div className="w-24 h-24 mx-auto bg-gradient-to-b from-red-950 to-black border border-fantasy-red/50 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(255,68,68,0.2)]">
               <Skull className="w-12 h-12 animate-pulse" style={{ color: activeBoss.color }} />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-bold uppercase tracking-widest" style={{ color: activeBoss.color }}>{activeBoss.name}</p>
              <p className="text-[10px] text-gray-500 font-mono">Siege Ends in {activeBoss.daysRemaining} Days</p>
            </div>
            <button 
              onClick={() => setView('boss')}
              className="w-full border py-2 text-[10px] uppercase font-bold hover:text-white transition-colors"
              style={{ borderColor: `${activeBoss.color}55`, color: activeBoss.color }}
            >
              VIEW WEAKNESS
            </button>
          </div>
        </div>
      </div>
    </div>
  </motion.div>
  );
};

const LogMealScreen = ({ onLog }: any) => {
  const [meal, setMeal] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [analysis, setAnalysis] = useState<MealAnalysis | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!meal.trim() || isSubmitting) return;

    setIsSubmitting(true);
    const result = await analyzeMeal(meal, "Warrior");
    setAnalysis(result);
    
    // Animate for a bit before completing
    setTimeout(() => {
        onLog(result);
    }, 4000);
  };

  if (analysis) {
    return (
      <div className="max-w-2xl mx-auto p-4 lg:p-8 space-y-8 pb-20">
        <div className="text-center space-y-2">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="inline-block p-4 bg-fantasy-gold/10 border-2 border-fantasy-gold rounded-full mb-4 shadow-[0_0_30px_rgba(255,215,0,0.2)]"
          >
            <Utensils className="w-12 h-12 text-fantasy-gold" />
          </motion.div>
          <h2 className="text-3xl font-serif text-white tracking-widest uppercase">{analysis.mealName}</h2>
          <p className="text-fantasy-gold text-sm tracking-[0.3em] font-bold uppercase">LOGGED SUCCESSFULLY</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="fantasy-card p-6 space-y-4">
            <h3 className="text-xs uppercase tracking-widest text-white/50 border-b border-white/10 pb-2 mb-4 font-bold">Attribute Impact</h3>
            <div className="space-y-3">
              <StatBar label="Energy" value={analysis.stats.energy} max={20} icon={EnergyIcon} color="#f97316" />
              <StatBar label="Focus" value={analysis.stats.focus} max={20} icon={Brain} color="#60a5fa" />
              <StatBar label="Strength" value={analysis.stats.strength} max={20} icon={Sword} color="#ef4444" />
              <StatBar label="Immunity" value={analysis.stats.immunity} max={20} icon={Shield} color="#eab308" />
              <StatBar label="Calm" value={analysis.stats.calm} max={20} icon={Moon} color="#a855f7" />
              <StatBar label="Glow" value={analysis.stats.glow} max={20} icon={Sparkles} color="#ec4899" />
            </div>
          </div>

          <div className="flex flex-col gap-6">
            <div className="fantasy-card p-6 border-fantasy-purple/30 bg-gradient-to-br from-fantasy-purple/5 to-transparent">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-fantasy-purple shrink-0 mt-1" />
                <div>
                  <h4 className="text-sm font-bold text-fantasy-purple uppercase tracking-widest mb-2">Lore & Insight</h4>
                  <p className="text-sm text-gray-300 italic leading-relaxed">"{analysis.loreTip}"</p>
                </div>
              </div>
            </div>

            {analysis.comboAlert && (
              <motion.div 
                initial={{ x: 20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                className="fantasy-card p-6 border-fantasy-gold/40 bg-fantasy-gold/5"
              >
                <div className="flex items-start gap-3">
                  <Flame className="w-5 h-5 text-fantasy-gold shrink-0 mt-1" />
                  <div>
                    <h4 className="text-sm font-bold text-fantasy-gold uppercase tracking-widest mb-1">COMBO ALERT</h4>
                    <p className="text-xs text-white/90 font-medium">{analysis.comboAlert}</p>
                  </div>
                </div>
              </motion.div>
            )}

            <div className="fantasy-card p-6 border-fantasy-green/30 bg-fantasy-green/5">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-fantasy-green/20 flex items-center justify-center shrink-0">
                   <Target className="w-4 h-4 text-fantasy-green" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-fantasy-green uppercase tracking-widest mb-1">Opportunity</h4>
                  <p className="text-xs text-white/70">{analysis.suggestion}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="p-6 h-full flex flex-col items-center justify-center max-w-lg mx-auto"
    >
      <h2 className="text-3xl font-serif text-fantasy-gold mb-8 text-center glow-text-gold uppercase tracking-[0.2em]">Consecrate Your Feast</h2>
      
      <form onSubmit={handleSubmit} className="w-full space-y-8">
        <div className="relative group">
          <textarea
            value={meal}
            onChange={(e) => setMeal(e.target.value)}
            disabled={isSubmitting}
            placeholder="What did you devour today, traveler?"
            className="w-full h-40 bg-[#1a1a2e] border-2 border-white/10 rounded-xl p-6 text-white placeholder-white/20 focus:border-fantasy-gold outline-none transition-all font-serif resize-none"
          />
          <div className="absolute bottom-4 right-4 flex gap-2">
             <button type="button" className="p-2 bg-white/5 hover:bg-white/10 rounded-full text-white/40 hover:text-white transition-colors">
               <Camera className="w-6 h-6" />
             </button>
          </div>
        </div>

        <FantasyButton active pulse onClick={handleSubmit}>
          {isSubmitting ? 'ANALYZING ESSENCE...' : 'SACRIFICE MEAL'}
        </FantasyButton>
      </form>

      <div className="grid grid-cols-2 gap-4 w-full mt-8">
        <div className="fantasy-card p-4 border-fantasy-gold/20 flex flex-col items-center justify-center text-center">
          <Zap className="w-5 h-5 text-fantasy-gold mb-1" />
          <p className="text-[10px] text-white/50 uppercase font-bold">Bonus</p>
          <p className="text-xs text-white">+250 XP</p>
        </div>
        <div className="fantasy-card p-4 border-fantasy-red/20 flex flex-col items-center justify-center text-center">
          <Skull className="w-5 h-5 text-fantasy-red mb-1" />
          <p className="text-[10px] text-white/50 uppercase font-bold">Siege</p>
          <p className="text-xs text-white">+50 Damage</p>
        </div>
      </div>
    </motion.div>
  );
};

const BossScreen = ({ boss, allBosses, onSelect }: any) => {
  const hpPercentage = (boss.hp / boss.maxHp) * 100;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="p-6 h-full flex flex-col"
    >
      {/* Boss Selector Scroll */}
      <div className="mb-8 overflow-x-auto custom-scrollbar-hide pb-4 flex gap-4 snap-x">
        {allBosses.map((b: any) => (
          <div 
            key={b.id}
            onClick={() => onSelect(b.id)}
            className={`flex-shrink-0 w-24 snap-center cursor-pointer transition-all duration-300 ${b.id === boss.id ? 'opacity-100 scale-105' : 'opacity-30 scale-95 hover:opacity-60'}`}
          >
            <div 
              className={`w-full aspect-square rounded-lg border-2 mb-2 p-1 bg-black/40 shadow-lg`}
              style={{ borderColor: b.id === boss.id ? b.color : 'transparent' }}
            >
              <img 
                src={`https://picsum.photos/seed/${b.imageSeed}/100/100`} 
                alt={b.name}
                className="w-full h-full object-cover rounded grayscale"
              />
            </div>
            <p className="text-[8px] uppercase font-bold text-center tracking-tighter truncate text-white">{b.name}</p>
          </div>
        ))}
      </div>

        <div className="max-w-lg mx-auto w-full flex-1">
          <div className="relative mb-12 text-center group">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 blur-[100px] -z-10" style={{ backgroundColor: `${boss.color}44` }} />
            <div className="relative w-64 h-80 mx-auto border-4 border-white/10 shadow-2xl overflow-hidden bg-black/40 transform transition-transform group-hover:scale-105 duration-700">
               <img 
                 src={`https://picsum.photos/seed/${boss.imageSeed}/600/800`} 
                 alt={boss.name}
                 className="w-full h-full object-cover grayscale contrast-150 brightness-[0.6] sepia-[0.3] hover:brightness-[0.8] transition-all"
                 referrerPolicy="no-referrer"
               />
               <div className="absolute inset-0 border-[15px] border-black/40 pointer-events-none" />
               <div className="absolute inset-0 shadow-[inset_0_0_60px_rgba(0,0,0,0.9)]" />
            </div>
            
            <div className="mt-6">
              <h2 className="text-4xl font-serif uppercase tracking-widest mb-1 glow-text-gold" style={{ color: boss.color }}>{boss.name}</h2>
              <div className="flex items-center justify-center gap-2 text-white/20 font-mono text-[10px] uppercase tracking-[0.3em]">
                <Skull className="w-3 h-3" /> Tier III Abomination
              </div>
            </div>
          </div>

        <div className="mb-12">
          <div className="flex justify-between items-center mb-2 px-1">
            <span className="text-xs font-bold uppercase tracking-tighter" style={{ color: boss.color }}>Life Essence</span>
            <span className="text-xs font-mono font-bold" style={{ color: boss.color }}>{Math.round(hpPercentage)}%</span>
          </div>
          <div className="h-4 bg-black/40 border rounded-md overflow-hidden p-0.5" style={{ borderColor: `${boss.color}33` }}>
            <motion.div 
              initial={{ width: '100%' }}
              animate={{ width: `${hpPercentage}%` }}
              className="h-full"
              style={{ 
                background: `linear-gradient(90deg, ${boss.color}, #000, ${boss.color})`,
                boxShadow: `0 0 15px ${boss.color}44`
              }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-2">
          <div className="fantasy-card p-4" style={{ borderColor: `${boss.color}33` }}>
            <p className="text-[10px] text-white/40 uppercase mb-1">Time Left</p>
            <div className="flex items-center gap-2 text-2xl font-mono font-bold" style={{ color: boss.color }}>
              <Timer className="w-5 h-5" /> {boss.daysRemaining}d
            </div>
          </div>
          <div className="fantasy-card p-4 border-fantasy-purple/30">
            <p className="text-[10px] text-white/40 uppercase mb-1">Weakness</p>
            <div className="text-sm font-serif text-fantasy-gold uppercase tracking-tight">
              {boss.weakness}
            </div>
          </div>
        </div>

        <div className="fantasy-card p-4 mb-10 border-white/5">
          <p className="text-[10px] text-white/40 uppercase mb-2 text-center">Bane Items (x2 Damage)</p>
          <div className="flex flex-wrap justify-center gap-2">
             {boss.weaknessItems.map((item: string) => (
               <span key={item} className="text-[10px] bg-white/5 border border-white/10 px-3 py-1 rounded-full text-white/70 italic">
                 {item}
               </span>
             ))}
          </div>
        </div>

        <div className="flex justify-center pb-8">
          <button className="relative group overflow-hidden bg-transparent border-2 px-12 py-4 rounded-lg font-serif text-2xl uppercase tracking-[0.3em] transition-all hover:text-white"
            style={{ borderColor: boss.color, color: boss.color }}
          >
             <div className="absolute inset-0 opacity-10 group-hover:opacity-100 transition-opacity" style={{ backgroundColor: boss.color }} />
             <span className="relative z-10 flex items-center justify-center gap-3">
               <Flame className="w-6 h-6 animate-bounce" /> ATTACK
             </span>
          </button>
        </div>
      </div>
    </motion.div>
  );
};

const LibraryScreen = () => {
  const categories = [
    { name: 'Energy', icon: EnergyIcon, color: '#f97316', items: ['Biryani', 'Banana', 'Oats', 'Sweet Potato', 'Dates'] },
    { name: 'Focus', icon: Brain, color: '#60a5fa', items: ['Walnuts', 'Dark Chocolate', 'Eggs', 'Blueberries', 'Salmon'] },
    { name: 'Strength', icon: Sword, color: '#ef4444', items: ['Chicken Breast', 'Paneer', 'Dal', 'Eggs', 'Greek Yogurt'] },
    { name: 'Immunity', icon: Shield, color: '#eab308', items: ['Curd', 'Amla', 'Turmeric', 'Ginger', 'Garlic'] },
    { name: 'Calm', icon: Moon, color: '#a855f7', items: ['Warm Milk', 'Banana', 'Dark Chocolate', 'Curd Rice'] },
    { name: 'Glow', icon: Sparkles, color: '#ec4899', items: ['Tomatoes', 'Avocado', 'Amla', 'Carrots', 'Coconut Water'] },
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="p-6 max-w-4xl mx-auto"
    >
      <div className="text-center mb-12">
        <h2 className="text-3xl font-serif text-fantasy-gold glow-text-gold uppercase tracking-[0.2em] mb-2">Sustenance Library</h2>
        <p className="text-white/40 text-xs italic">"Knowledge is the greatest weapon in the barrens."</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((cat) => (
          <div key={cat.name} className="fantasy-card p-5 border-white/5 hover:border-white/20 transition group">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-white/5 group-hover:bg-white/10 transition">
                <cat.icon className="w-5 h-5" style={{ color: cat.color }} />
              </div>
              <h3 className="font-serif text-lg text-white/90">{cat.name}</h3>
            </div>
            <ul className="space-y-2">
              {cat.items.map((item, idx) => (
                <li key={item} className="flex items-center gap-2 text-xs text-gray-400">
                  <span className="text-[8px] opacity-30">0{idx + 1}</span>
                  <span className="group-hover:text-white transition">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="mt-12 fantasy-card p-6 border-fantasy-gold/20 bg-gradient-to-br from-[#1a1a2e] to-fantasy-bg">
        <h4 className="font-serif text-sm tracking-widest text-fantasy-gold mb-4 uppercase">Legendary Combos</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-black/40 p-4 rounded border-l-2 border-fantasy-green">
            <p className="text-xs font-bold text-white mb-1">Dal + Rice</p>
            <p className="text-[10px] text-gray-500 italic">Complete Protein Unlocked</p>
          </div>
          <div className="bg-black/40 p-4 rounded border-l-2 border-fantasy-purple">
            <p className="text-xs font-bold text-white mb-1">Curd + Fruit</p>
            <p className="text-[10px] text-gray-500 italic">Gut + Glow Blessing</p>
          </div>
          <div className="bg-black/40 p-4 rounded border-l-2 border-fantasy-red">
            <p className="text-xs font-bold text-white mb-1">Eggs + Spinach</p>
            <p className="text-[10px] text-gray-500 italic">Strength + Defense Ritual</p>
          </div>
          <div className="bg-black/40 p-4 rounded border-l-2 border-fantasy-gold">
            <p className="text-xs font-bold text-white mb-1">Warm Milk + Ashwagandha</p>
            <p className="text-[10px] text-gray-500 italic">Ultimate Mind Calm</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const QuestScreen = ({ quests }: any) => (
  <motion.div 
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    className="p-6"
  >
    <h2 className="text-3xl font-serif text-fantasy-gold mb-12 text-center glow-text-gold uppercase tracking-[0.2em]">Trials & Tribulations</h2>

    <div className="space-y-6">
      {quests.map((quest: any) => (
        <div key={quest.id} className="fantasy-card p-6 group cursor-pointer hover:bg-white/5 transition">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h3 className="text-xl font-serif text-fantasy-gold group-hover:glow-text-gold transition">{quest.title}</h3>
              <p className="text-xs text-white/40 mt-1 line-clamp-2 italic">{quest.description}</p>
            </div>
            <Trophy className="w-6 h-6 text-fantasy-gold opacity-20 group-hover:opacity-100 transition" />
          </div>

          <div className="mb-6">
            <div className="flex justify-between items-center mb-1">
              <span className="text-[10px] uppercase font-bold text-white/40">Progress</span>
              <span className="text-[10px] font-mono">{quest.progress}/{quest.total}</span>
            </div>
            <div className="h-2 bg-black/40 rounded-full overflow-hidden border border-white/5">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${(quest.progress / quest.total) * 100}%` }}
                className="h-full bg-gradient-to-r from-fantasy-gold/50 to-fantasy-gold shadow-[0_0_10px_rgba(255,215,0,0.3)]"
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-[8px] uppercase tracking-widest bg-fantasy-gold/10 text-fantasy-gold px-2 py-1 rounded border border-fantasy-gold/20">Reward</span>
              <span className="text-xs text-white/80 font-serif">{quest.reward}</span>
            </div>
            <ChevronRight className="w-4 h-4 text-white/20" />
          </div>
        </div>
      ))}
    </div>
  </motion.div>
);


// --- Main App Component ---

export default function App() {
  const [view, setView] = useState<'home' | 'log' | 'boss' | 'library' | 'quests'>('home');
  const [gameState, setGameState] = useState<GameState>(INITIAL_STATE);

  const handleCreateHero = (name: string, characterClass: CharacterClass) => {
    setGameState(prev => ({
      ...prev,
      playerName: name,
      characterClass: characterClass
    }));
  };

  useEffect(() => {
    // Initial animation delay or something could go here
  }, []);

  const handleLogMeal = (analysis: MealAnalysis) => {
    const newGains = analysis.stats;
    const currentBoss = gameState.availableBosses.find(b => b.id === gameState.activeBossId);
    let damage = 50; // Base damage

    if (currentBoss) {
      const isWeakness = currentBoss.weaknessItems.some(item => 
        analysis.mealName.toLowerCase().includes(item.toLowerCase())
      );
      if (isWeakness) {
        damage *= 2;
      }
    }

    setGameState(prev => ({
      ...prev,
      stats: {
        energy: Math.min(prev.maxStats.energy, prev.stats.energy + (newGains.energy || 0)),
        focus: Math.min(prev.maxStats.focus, prev.stats.focus + (newGains.focus || 0)),
        strength: Math.min(prev.maxStats.strength, prev.stats.strength + (newGains.strength || 0)),
        immunity: Math.min(prev.maxStats.immunity, prev.stats.immunity + (newGains.immunity || 0)),
        calm: Math.min(prev.maxStats.calm, prev.stats.calm + (newGains.calm || 0)),
        glow: Math.min(prev.maxStats.glow, prev.stats.glow + (newGains.glow || 0)),
      },
      availableBosses: prev.availableBosses.map(b => 
        b.id === prev.activeBossId ? { ...b, hp: Math.max(0, b.hp - damage) } : b
      ),
      xp: prev.xp + 250,
    }));
    
    // Check for level up
    if (gameState.xp >= gameState.nextLevelXp) {
        setGameState(prev => ({
            ...prev,
            level: prev.level + 1,
            xp: 0,
            nextLevelXp: prev.nextLevelXp + 1000,
        }));
    }

    setTimeout(() => {
        setView('home');
    }, 500);
  };

  const handleSelectBoss = (id: string) => {
    setGameState(prev => ({
      ...prev,
      activeBossId: id
    }));
  };

  const activeBoss = gameState.availableBosses.find(b => b.id === gameState.activeBossId) || gameState.availableBosses[0];

  return (
    <div className="fantasy-main-frame custom-scrollbar max-w-6xl mx-auto shadow-2xl relative overflow-hidden bg-fantasy-bg">
      <AnimatePresence>
        {!gameState.playerName && <CharacterCreation onComplete={handleCreateHero} />}
      </AnimatePresence>

      <header className="fantasy-header">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 border-2 border-fantasy-gold rotate-45 flex items-center justify-center bg-fantasy-purple shadow-[0_0_15px_rgba(255,215,0,0.3)]">
            <span className="-rotate-45 font-bold text-xl font-serif text-fantasy-gold">NQ</span>
          </div>
          <h1 className="text-2xl font-serif tracking-[0.2em] text-fantasy-gold font-bold uppercase hidden sm:block">NutriSense</h1>
        </div>
        <div className="flex items-center gap-4 sm:gap-8 text-sm font-mono text-white/80">
          <div className="flex flex-col items-end hidden md:flex">
            <span className="text-fantasy-purple text-[10px] uppercase font-bold tracking-widest">Current Realm</span>
            <span className="text-fantasy-gold text-xs italic">The Sugar Barrens</span>
          </div>
          <div className="h-8 w-[1px] bg-fantasy-gold opacity-30 px-px"></div>
          <div className="flex flex-col items-end">
            <span className="text-[10px] uppercase font-bold tracking-widest" style={{ color: activeBoss.color }}>{activeBoss.name}</span>
            <div className="w-24 sm:w-32 h-2 bg-black border rounded-sm p-[1px] mt-0.5" style={{ borderColor: `${activeBoss.color}44` }}>
               <div 
                 className="h-full shadow-[0_0_10px_rgba(255,68,68,0.7)] transition-all duration-1000" 
                 style={{ 
                   width: `${(activeBoss.hp / activeBoss.maxHp) * 100}%`,
                   backgroundColor: activeBoss.color
                 }}
               />
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 relative z-10 overflow-y-auto pb-24 lg:pb-16 custom-scrollbar">
        <AnimatePresence mode="wait">
          {view === 'home' && <HomeScreen key="home" gameState={gameState} activeBoss={activeBoss} setView={setView} />}
          {view === 'log' && <LogMealScreen key="log" onLog={handleLogMeal} />}
          {view === 'boss' && (
             <BossScreen 
               key="boss" 
               boss={activeBoss} 
               allBosses={gameState.availableBosses}
               onSelect={handleSelectBoss} 
             />
          )}
          {view === 'library' && <LibraryScreen key="library" />}
          {view === 'quests' && <QuestScreen key="quests" quests={gameState.quests} />}
        </AnimatePresence>
      </main>

      <footer className="fantasy-footer fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-6xl flex-wrap gap-y-2">
        <div className="flex items-center flex-1 min-w-[200px]">
          <div className="w-24 text-[10px] font-bold text-fantasy-gold tracking-tighter uppercase shrink-0 font-mono">XP: {gameState.xp.toLocaleString()}</div>
          <div className="flex-1 h-3 bg-[#111] mx-4 border border-fantasy-gold/20 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${(gameState.xp / gameState.nextLevelXp) * 100}%` }}
              className="h-full bg-fantasy-purple shadow-[0_0_10px_#7B2FBE]"
            />
          </div>
        </div>
        
        <nav className="flex gap-4 sm:gap-8 justify-center sm:justify-end">
          <NavButton icon={User} label="Hero" active={view === 'home'} onClick={() => setView('home')} />
          <NavButton icon={ScrollText} label="Log" active={view === 'log'} onClick={() => setView('log')} />
          <NavButton icon={Skull} label="Boss" active={view === 'boss'} onClick={() => setView('boss')} />
          <NavButton icon={BookOpen} label="Library" active={view === 'library'} onClick={() => setView('library')} />
          <NavButton icon={Trophy} label="Trials" active={view === 'quests'} onClick={() => setView('quests')} />
        </nav>
      </footer>
    </div>
  );
}

const NavButton = ({ icon: Icon, label, active, onClick }: any) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center gap-1 transition-all duration-300 relative ${active ? 'text-fantasy-gold' : 'text-white/30 hover:text-white/60'}`}
  >
    {active && (
      <motion.div 
        layoutId="nav-active"
        className="absolute -top-1 w-8 h-0.5 bg-fantasy-gold shadow-[0_0_10px_rgba(255,215,0,0.8)]"
      />
    )}
    <Icon className={`w-6 h-6 transition-transform ${active ? 'scale-110' : ''}`} />
    <span className="text-[9px] uppercase font-bold tracking-[0.1em]">{label}</span>
  </button>
);
