export type WeaponId =
  | 'whip'
  | 'wand'
  | 'orbs'
  | 'axe'
  | 'aura'
  | 'lightning'
  | 'dagger'
  | 'fireball'
  | 'hammer'
  | 'scythe'
  | 'frost'
  | 'boomerang'
  | 'poison'
  | 'spear'
  | 'meteor'
  | 'crossbow'
  | 'totem';
export type PassiveId = 'boots' | 'heart' | 'tome' | 'magnet' | 'gauntlet' | 'armor' | 'clover' | 'crown' | 'area' | 'revival' | 'dash';
export type EnemyId =
  | 'bat'
  | 'spider'
  | 'skeleton'
  | 'cultist'
  | 'zombie'
  | 'wraith'
  | 'gargoyle'
  | 'demon'
  | 'werewolf'
  | 'hellhound'
  | 'lich_acolyte'
  | 'boss_vampire'
  | 'boss_necromancer'
  | 'boss_golem'
  | 'boss_dragon'
  | 'boss_reaper'
  | 'boss_hydra';
export type DifficultyId = 'easy' | 'normal' | 'hard' | 'nightmare';

export interface DifficultyDef {
  id: DifficultyId;
  name: string;
  icon: string;
  color: string;
  description: string;
  enemySpeedMult: number;
  enemyHpMult: number;
  enemyDmgMult: number;
  spawnRateMult: number;
  goldMult: number;
}

export interface CharacterDef {
  id: string;
  name: string;
  title: string;
  icon: string;
  color: string;
  startWeapon: WeaponId;
  bonusText: string;
  unlockHint?: string;
  unlockCost?: number;
  stats: {
    maxHp: number;
    speed: number;
    damageMult: number;
    cooldownMult: number;
    pickupRadius: number;
    regen?: number;
  };
}

export interface WeaponStats {
  damage: number;
  cooldown?: number;
  range?: number;
  bothSides?: boolean;
  count?: number;
  speed?: number;
  pierce?: number;
  radius?: number;
  rotSpeed?: number;
  interval?: number;
  aoeRadius?: number;
}

export interface WeaponEvolutionDef {
  name: string;
  icon: string;
  passive: PassiveId;
  description: string;
}

export interface WeaponDef {
  id: WeaponId;
  name: string;
  icon: string;
  maxLevel: number;
  description: string;
  unlockHint?: string;
  unlockCost?: number;
  evolution: WeaponEvolutionDef;
  levelDesc: string[];
  getStats: (lvl: number, evolved?: boolean) => WeaponStats;
}

export interface PassiveDef {
  id: PassiveId;
  name: string;
  icon: string;
  maxLevel: number;
  description: string;
}

export interface EnemyTypeDef {
  id: EnemyId;
  name: string;
  icon: string;
  radius: number;
  hp: number;
  speed: number;
  damage: number;
  xp: number;
  color: string;
  eyeColor: string;
  behavior: string;
  description: string;
  isBoss?: boolean;
}

export type PermUpgradeId =
  | 'might'
  | 'vitality'
  | 'agility'
  | 'haste'
  | 'greedMagnet'
  | 'recovery'
  | 'armorPerm'
  | 'wisdom'
  | 'fortune';

export interface PermUpgradeDef {
  id: PermUpgradeId;
  name: string;
  icon: string;
  maxLevel: number;
  baseCost: number;
  costStep: number;
  description: string;
}

export const DEFAULT_UNLOCKED_CHARS = ['alaric', 'lyra', 'gideon'];
export const DEFAULT_UNLOCKED_WEAPONS: WeaponId[] = [
  'whip',
  'wand',
  'orbs',
  'axe',
  'aura',
  'lightning',
  'boomerang',
  'poison',
];

export const CHARACTERS: CharacterDef[] = [
  {
    id: 'alaric',
    name: 'Alaric',
    title: 'Caçador de Vampiros',
    icon: '🧛',
    color: '#e11d48',
    startWeapon: 'whip',
    bonusText: '+15% de Dano Base',
    stats: { maxHp: 110, speed: 185, damageMult: 1.15, cooldownMult: 1.0, pickupRadius: 72 },
  },
  {
    id: 'lyra',
    name: 'Lyra',
    title: 'Arcanista Sombria',
    icon: '🧙‍♀️',
    color: '#8b5cf6',
    startWeapon: 'wand',
    bonusText: '-15% Tempo de Recarga',
    stats: { maxHp: 95, speed: 192, damageMult: 1.0, cooldownMult: 0.85, pickupRadius: 82 },
  },
  {
    id: 'gideon',
    name: 'Gideon',
    title: 'Paladino da Aurora',
    icon: '🛡️',
    color: '#f59e0b',
    startWeapon: 'orbs',
    bonusText: '+30 HP Máximo & +1 Regen/s',
    stats: { maxHp: 140, speed: 178, damageMult: 1.0, cooldownMult: 1.0, pickupRadius: 72, regen: 1.0 },
  },
  {
    id: 'vesper',
    name: 'Vesper',
    title: 'Assassina das Sombras',
    icon: '🥷',
    color: '#06b6d4',
    startWeapon: 'dagger',
    bonusText: '+20% Velocidade & +10% Dano',
    unlockHint: 'Sobreviva 1 minuto (01:00) em uma partida',
    stats: { maxHp: 95, speed: 222, damageMult: 1.1, cooldownMult: 0.95, pickupRadius: 80 },
  },
  {
    id: 'ignis',
    name: 'Ignis',
    title: 'Piromante Infernal',
    icon: '🌋',
    color: '#f97316',
    startWeapon: 'fireball',
    bonusText: '+25% de Dano Base',
    unlockHint: 'Derrote um Chefe (Senhor Vampiro ou Golem)',
    stats: { maxHp: 115, speed: 182, damageMult: 1.25, cooldownMult: 1.0, pickupRadius: 75 },
  },
  {
    id: 'aurelia',
    name: 'Aurelia',
    title: 'Paladina do Alvorecer',
    icon: '🛡️',
    color: '#eab308',
    startWeapon: 'hammer',
    bonusText: '+40 HP Máximo & +0.8 HP/s',
    unlockCost: 220,
    unlockHint: 'Disponível na Loja por 220 Ouro',
    stats: { maxHp: 150, speed: 186, damageMult: 1.08, cooldownMult: 1.0, pickupRadius: 85, regen: 0.8 },
  },
  {
    id: 'selene',
    name: 'Selene',
    title: 'Cronomante Glacial',
    icon: '⏳',
    color: '#38bdf8',
    startWeapon: 'frost',
    bonusText: '-15% Recarga & +25% Raio de Coleta',
    unlockCost: 280,
    unlockHint: 'Disponível na Loja por 280 Ouro',
    stats: { maxHp: 100, speed: 198, damageMult: 1.05, cooldownMult: 0.85, pickupRadius: 105 },
  },
  {
    id: 'moros',
    name: 'Moros',
    title: 'Ceifador da Lua',
    icon: '💀',
    color: '#c084fc',
    startWeapon: 'scythe',
    bonusText: '+18% Dano & +12% Velocidade',
    unlockCost: 340,
    unlockHint: 'Disponível na Loja por 340 Ouro',
    stats: { maxHp: 105, speed: 215, damageMult: 1.18, cooldownMult: 0.94, pickupRadius: 90 },
  },
];

export const WEAPONS: Record<WeaponId, WeaponDef> = {
  whip: {
    id: 'whip',
    name: 'Chicote Sombrio',
    icon: '〰️',
    maxLevel: 8,
    description: 'Ataca horizontalmente em arco largo na direção do olhar.',
    evolution: {
      name: 'Lâmina Sanguinária',
      icon: '🩸',
      passive: 'heart',
      description: 'Golpes carmesins gigantes que causam dano massivo e curam 2 HP por ataque.',
    },
    levelDesc: [
      'Golpe frontal em arco largo.',
      'Ataca também para trás!',
      '+30% de dano e maior alcance.',
      '-15% tempo de recarga.',
      '+35% de dano.',
      'Área do golpe +25% maior.',
      '-15% tempo de recarga.',
      'Golpes críticos sombrios (+50% dano).',
    ],
    getStats(lvl, evolved = false) {
      if (evolved) {
        return { damage: 155, cooldown: 0.65, range: 235, bothSides: true };
      }
      return {
        damage: 22 + lvl * 8 + (lvl >= 8 ? 15 : 0),
        cooldown: Math.max(0.55, 1.25 - (lvl >= 4 ? 0.18 : 0) - (lvl >= 7 ? 0.18 : 0)),
        range: 135 + (lvl >= 3 ? 25 : 0) + (lvl >= 6 ? 30 : 0),
        bothSides: lvl >= 2,
      };
    },
  },
  wand: {
    id: 'wand',
    name: 'Varinha Arcana',
    icon: '🪄',
    maxLevel: 8,
    description: 'Dispara projéteis mágicos no inimigo mais próximo.',
    evolution: {
      name: 'Varinha Sagrada',
      icon: '☄️',
      passive: 'tome',
      description: 'Dispara rajadas contínuas de energia sagrada perfurante.',
    },
    levelDesc: [
      'Dispara 1 projétil arcano.',
      '+1 projétil adicional.',
      '-20% tempo de recarga.',
      '+1 projétil adicional.',
      '+30% de dano.',
      '+1 projétil adicional e perfura 1 alvo.',
      '-15% tempo de recarga.',
      'Salva arcana com 5 projéteis rápidos.',
    ],
    getStats(lvl, evolved = false) {
      if (evolved) {
        return { damage: 64, cooldown: 0.22, count: 4, speed: 620, pierce: 4 };
      }
      let count = 1;
      if (lvl >= 2) count++;
      if (lvl >= 4) count++;
      if (lvl >= 6) count++;
      if (lvl >= 8) count++;
      return {
        damage: 16 + lvl * 5,
        cooldown: Math.max(0.4, 1.05 - (lvl >= 3 ? 0.2 : 0) - (lvl >= 7 ? 0.15 : 0)),
        count,
        speed: 440 + lvl * 15,
        pierce: lvl >= 6 ? 2 : 1,
      };
    },
  },
  orbs: {
    id: 'orbs',
    name: 'Orbes Sagrados',
    icon: '🔮',
    maxLevel: 8,
    description: 'Orbes orbitam você causando dano e empurrando inimigos.',
    evolution: {
      name: 'Vésperas Eternas',
      icon: '🌟',
      passive: 'boots',
      description: '8 orbes celestiais giram em alta velocidade formando uma barreira impenetrável.',
    },
    levelDesc: [
      '2 orbes sagrados em órbita.',
      '+1 orbe em órbita.',
      'Órbita 25% mais rápida.',
      '+1 orbe em órbita.',
      '+35% de dano.',
      '+1 orbe em órbita.',
      'Raio de órbita maior.',
      '6 orbes sagrados implacáveis.',
    ],
    getStats(lvl, evolved = false) {
      if (evolved) {
        return { damage: 72, count: 8, radius: 118, rotSpeed: 5.2 };
      }
      let count = 2;
      if (lvl >= 2) count++;
      if (lvl >= 4) count++;
      if (lvl >= 6) count++;
      if (lvl >= 8) count++;
      return {
        damage: 14 + lvl * 5,
        count,
        radius: 78 + (lvl >= 7 ? 24 : 0),
        rotSpeed: 2.6 + (lvl >= 3 ? 0.8 : 0) + lvl * 0.12,
      };
    },
  },
  axe: {
    id: 'axe',
    name: 'Machado Giratório',
    icon: '🪓',
    maxLevel: 8,
    description: 'Arremessa machados em arco alto que atravessam vários inimigos.',
    evolution: {
      name: 'Espiral da Morte',
      icon: '🌀',
      passive: 'gauntlet',
      description: 'Lança um anel de 8 foices gigantes em todas as direções.',
    },
    levelDesc: [
      'Arremessa 1 machado pesado.',
      '+1 machado por disparo.',
      '+35% de dano.',
      'Atravessa mais inimigos.',
      '+1 machado por disparo.',
      '-20% tempo de recarga.',
      '+40% de dano.',
      'Chuva de 4 machados devastadores.',
    ],
    getStats(lvl, evolved = false) {
      if (evolved) {
        return { damage: 135, cooldown: 1.1, count: 8, pierce: 99, speed: 340 };
      }
      let count = 1;
      if (lvl >= 2) count++;
      if (lvl >= 5) count++;
      if (lvl >= 8) count++;
      return {
        damage: 30 + lvl * 9,
        cooldown: Math.max(0.85, 1.7 - (lvl >= 6 ? 0.35 : 0)),
        count,
        pierce: 3 + (lvl >= 4 ? 3 : 0) + (lvl >= 8 ? 3 : 0),
      };
    },
  },
  aura: {
    id: 'aura',
    name: 'Aura Profana',
    icon: '🟣',
    maxLevel: 8,
    description: 'Causa dano contínuo e reduz a velocidade de inimigos próximos.',
    evolution: {
      name: 'Devorador de Almas',
      icon: '🕳️',
      passive: 'magnet',
      description: 'Vórtice abissal massivo que esmaga e empurra hordas inteiras.',
    },
    levelDesc: [
      'Aura protetora ao redor do corpo.',
      '+25% raio da aura.',
      'Pulsa mais rápido.',
      '+35% de dano.',
      '+25% raio da aura.',
      'Empurra inimigos com mais força.',
      '+40% de dano.',
      'Aura massiva de purgação.',
    ],
    getStats(lvl, evolved = false) {
      if (evolved) {
        return { damage: 46, interval: 0.16, radius: 175 };
      }
      return {
        damage: 8 + lvl * 4,
        interval: Math.max(0.22, 0.5 - (lvl >= 3 ? 0.1 : 0) - (lvl >= 7 ? 0.08 : 0)),
        radius: 74 + (lvl >= 2 ? 18 : 0) + (lvl >= 5 ? 22 : 0) + (lvl >= 8 ? 20 : 0),
      };
    },
  },
  lightning: {
    id: 'lightning',
    name: 'Anel de Relâmpago',
    icon: '⚡',
    maxLevel: 8,
    description: 'Invoca raios do céu sobre inimigos aleatórios próximos.',
    evolution: {
      name: 'Trovão Celestial',
      icon: '⛈️',
      passive: 'tome',
      description: 'Tempestade implacável com 7 relâmpagos de altíssima área.',
    },
    levelDesc: [
      'Invoca 1 raio em área.',
      '+1 raio adicional.',
      '-20% tempo de recarga.',
      '+35% de dano.',
      '+1 raio adicional.',
      'Área de impacto 30% maior.',
      '+1 raio adicional.',
      'Tempestade com 5 raios simultâneos.',
    ],
    getStats(lvl, evolved = false) {
      if (evolved) {
        return { damage: 140, cooldown: 0.95, count: 7, aoeRadius: 88 };
      }
      let count = 1;
      if (lvl >= 2) count++;
      if (lvl >= 5) count++;
      if (lvl >= 7) count++;
      if (lvl >= 8) count++;
      return {
        damage: 28 + lvl * 10,
        cooldown: Math.max(0.8, 1.9 - (lvl >= 3 ? 0.38 : 0)),
        count,
        aoeRadius: 46 + (lvl >= 6 ? 18 : 0),
      };
    },
  },
  dagger: {
    id: 'dagger',
    name: 'Adaga Sombria',
    icon: '🗡️',
    maxLevel: 8,
    description: 'Dispara adagas rápidas na direção em que você se move.',
    unlockHint: 'Sobreviva 1 minuto (01:00) em uma partida',
    evolution: {
      name: 'Mil Lâminas',
      icon: '🌑',
      passive: 'boots',
      description: 'Fluxo incessante de lâminas sombrias perfurantes.',
    },
    levelDesc: [
      'Dispara 1 adaga veloz.',
      '+1 adaga por disparo.',
      '+30% de dano.',
      '+1 adaga e perfura 1 alvo.',
      '-20% tempo de recarga.',
      '+2 adagas por disparo.',
      '+40% de dano.',
      'Rajada de 6 adagas mortais.',
    ],
    getStats(lvl, evolved = false) {
      if (evolved) {
        return { damage: 52, cooldown: 0.14, count: 3, speed: 680, pierce: 4 };
      }
      let count = 1;
      if (lvl >= 2) count++;
      if (lvl >= 4) count++;
      if (lvl >= 6) count += 2;
      if (lvl >= 8) count++;
      return {
        damage: 18 + lvl * 6,
        cooldown: Math.max(0.38, 0.85 - (lvl >= 5 ? 0.2 : 0)),
        count,
        speed: 560 + lvl * 15,
        pierce: lvl >= 4 ? 2 : 1,
      };
    },
  },
  fireball: {
    id: 'fireball',
    name: 'Lança Infernal',
    icon: '🔥',
    maxLevel: 8,
    description: 'Dispara bolas de fogo que explodem em área ao atingir um inimigo.',
    unlockHint: 'Abata 100 inimigos em uma partida',
    evolution: {
      name: 'Fúria do Inferno',
      icon: '☄️',
      passive: 'gauntlet',
      description: 'Meteoros infernais gigantes com explosões devastadoras.',
    },
    levelDesc: [
      'Lança 1 bola de fogo explosiva.',
      '+1 bola de fogo.',
      '+35% de dano e explosão maior.',
      '-15% tempo de recarga.',
      '+1 bola de fogo.',
      '+40% de dano.',
      'Explosão massiva.',
      'Salva de 4 bolas de fogo infernais.',
    ],
    getStats(lvl, evolved = false) {
      if (evolved) {
        return { damage: 135, cooldown: 0.9, count: 4, speed: 420, aoeRadius: 115 };
      }
      let count = 1;
      if (lvl >= 2) count++;
      if (lvl >= 5) count++;
      if (lvl >= 8) count++;
      return {
        damage: 28 + lvl * 8,
        cooldown: Math.max(0.9, 1.75 - (lvl >= 4 ? 0.3 : 0)),
        count,
        speed: 340 + lvl * 10,
        aoeRadius: 56 + (lvl >= 3 ? 16 : 0) + (lvl >= 7 ? 20 : 0),
      };
    },
  },
  hammer: {
    id: 'hammer',
    name: 'Martelo Sagrado',
    icon: '🔨',
    maxLevel: 8,
    description: 'Arremessa martelos pesados com alto impacto que esmagam hordas próximas.',
    unlockCost: 180,
    unlockHint: 'Compre na Loja por 180 Ouro',
    evolution: {
      name: 'Juízo Final',
      icon: '⚖️',
      passive: 'heart',
      description: 'Libera uma tempestade de 6 martelos colossais em todas as direções.',
    },
    levelDesc: [
      'Arremessa 1 martelo sagrado pesado.',
      '+1 martelo por disparo.',
      '+30% de dano e maior alcance.',
      '-15% tempo de recarga.',
      '+1 martelo por disparo.',
      'Atravessa mais inimigos.',
      '+35% de dano.',
      'Salva de 4 martelos esmagadores.',
    ],
    getStats(lvl, evolved = false) {
      if (evolved) {
        return { damage: 120, cooldown: 0.95, count: 6, pierce: 8, speed: 360 };
      }
      let count = 1;
      if (lvl >= 2) count++;
      if (lvl >= 5) count++;
      if (lvl >= 8) count++;
      return {
        damage: 34 + lvl * 9,
        cooldown: Math.max(0.85, 1.6 - (lvl >= 4 ? 0.25 : 0)),
        count,
        pierce: 3 + (lvl >= 6 ? 3 : 0),
        speed: 310 + lvl * 10,
      };
    },
  },
  scythe: {
    id: 'scythe',
    name: 'Lâmina Lunar',
    icon: '🌙',
    maxLevel: 8,
    description: 'Dispara foices lunares cortantes que atravessam fileiras inteiras.',
    unlockCost: 240,
    unlockHint: 'Compre na Loja por 240 Ouro',
    evolution: {
      name: 'Lua Sangrenta',
      icon: '🩸',
      passive: 'boots',
      description: 'Anel contínuo de 8 lâminas sangrentas velozes ao seu redor.',
    },
    levelDesc: [
      'Dispara 1 lâmina lunar cortante.',
      '+1 lâmina por disparo.',
      '+30% de dano.',
      'Atravessa +2 inimigos.',
      '+1 lâmina por disparo.',
      '-18% tempo de recarga.',
      '+35% de dano.',
      'Rajada de 4 lâminas lunares.',
    ],
    getStats(lvl, evolved = false) {
      if (evolved) {
        return { damage: 95, cooldown: 0.68, count: 8, pierce: 12, speed: 520 };
      }
      let count = 1;
      if (lvl >= 2) count++;
      if (lvl >= 5) count++;
      if (lvl >= 8) count++;
      return {
        damage: 24 + lvl * 7,
        cooldown: Math.max(0.7, 1.35 - (lvl >= 6 ? 0.25 : 0)),
        count,
        pierce: 4 + (lvl >= 4 ? 2 : 0),
        speed: 440 + lvl * 12,
      };
    },
  },
  frost: {
    id: 'frost',
    name: 'Estilhaço Glacial',
    icon: '❄️',
    maxLevel: 8,
    description: 'Lança cristais de gelo que congelam e desaceleram inimigos atingidos.',
    unlockCost: 220,
    unlockHint: 'Compre na Loja por 220 Ouro',
    evolution: {
      name: 'Zero Absoluto',
      icon: '🧊',
      passive: 'tome',
      description: 'Explosões glaciais em área que congelam hordas inteiras.',
    },
    levelDesc: [
      'Dispara 2 estilhaços de gelo.',
      '+1 estilhaço por disparo.',
      '+30% de dano.',
      '-15% tempo de recarga.',
      '+1 estilhaço por disparo.',
      'Atravessa inimigos.',
      '+35% de dano.',
      'Rajada de 5 estilhaços glaciais.',
    ],
    getStats(lvl, evolved = false) {
      if (evolved) {
        return { damage: 82, cooldown: 0.55, count: 5, pierce: 5, speed: 560, aoeRadius: 72 };
      }
      let count = 2;
      if (lvl >= 2) count++;
      if (lvl >= 5) count++;
      if (lvl >= 8) count++;
      return {
        damage: 16 + lvl * 5,
        cooldown: Math.max(0.65, 1.25 - (lvl >= 4 ? 0.2 : 0)),
        count,
        pierce: lvl >= 6 ? 3 : 1,
        speed: 480 + lvl * 14,
      };
    },
  },
  boomerang: {
    id: 'boomerang',
    name: 'Cruz de Prata',
    icon: '✝️',
    maxLevel: 8,
    description: 'Arremessa cruzes sagradas giratórias que avançam e retornam atravessando todos os inimigos.',
    evolution: {
      name: 'Cruz do Julgamento',
      icon: '🌟',
      passive: 'clover',
      description: 'Cruzes celestiais colossais que cruzam a tela inteira em ida e volta com dano crítico massivo.',
    },
    levelDesc: [
      'Arremessa 1 cruz bumerangue.',
      '+1 cruz por disparo.',
      '+30% de dano e maior alcance.',
      '-15% tempo de recarga.',
      '+1 cruz por disparo.',
      '+35% de velocidade e alcance.',
      '+40% de dano.',
      'Salva de 4 cruzes sagradas.',
    ],
    getStats(lvl, evolved = false) {
      if (evolved) {
        return { damage: 115, cooldown: 0.65, count: 5, pierce: 99, speed: 540 };
      }
      let count = 1;
      if (lvl >= 2) count++;
      if (lvl >= 5) count++;
      if (lvl >= 8) count++;
      return {
        damage: 22 + lvl * 7,
        cooldown: Math.max(0.75, 1.35 - (lvl >= 4 ? 0.22 : 0)),
        count,
        pierce: 99,
        speed: 420 + (lvl >= 6 ? 70 : 0),
      };
    },
  },
  poison: {
    id: 'poison',
    name: 'Frasco Alquímico',
    icon: '🧪',
    maxLevel: 8,
    description: 'Lança frascos voláteis que explodem em poças ácidas, causando dano em área e lentidão.',
    evolution: {
      name: 'Praga Esmeralda',
      icon: '☣️',
      passive: 'crown',
      description: 'Bombas alquímicas supremas que derretem hordas inteiras com explosões ácidas gigantes.',
    },
    levelDesc: [
      'Arremessa 1 frasco alquímico explosivo.',
      '+1 frasco por disparo.',
      '+25% raio da explosão ácida.',
      '+35% de dano.',
      '+1 frasco por disparo.',
      '-20% tempo de recarga.',
      '+30% raio da explosão.',
      'Chuva de 4 frascos alquímicos.',
    ],
    getStats(lvl, evolved = false) {
      if (evolved) {
        return { damage: 128, cooldown: 0.78, count: 5, speed: 390, aoeRadius: 112 };
      }
      let count = 1;
      if (lvl >= 2) count++;
      if (lvl >= 5) count++;
      if (lvl >= 8) count++;
      return {
        damage: 25 + lvl * 8,
        cooldown: Math.max(0.85, 1.55 - (lvl >= 6 ? 0.28 : 0)),
        count,
        speed: 330 + lvl * 10,
        aoeRadius: 62 + (lvl >= 3 ? 16 : 0) + (lvl >= 7 ? 20 : 0),
      };
    },
  },
  spear: {
    id: 'spear',
    name: 'Lança Solar',
    icon: '🔱',
    maxLevel: 8,
    description: 'Dispara lanças de luz em altíssima velocidade que perfuram fileiras inteiras de inimigos.',
    unlockCost: 200,
    unlockHint: 'Compre na Loja por 200 Ouro',
    evolution: {
      name: 'Tridente de Hélio',
      icon: '☀️',
      passive: 'armor',
      description: 'Dispara rajadas implacáveis de tridentes solares dourados que atravessam tudo.',
    },
    levelDesc: [
      'Dispara 1 lança solar perfurante.',
      '+1 lança por disparo.',
      '+35% de dano.',
      '-18% tempo de recarga.',
      '+1 lança por disparo.',
      'Perfura +4 inimigos.',
      '+40% de dano.',
      'Rajada de 5 lanças solares.',
    ],
    getStats(lvl, evolved = false) {
      if (evolved) {
        return { damage: 110, cooldown: 0.45, count: 6, pierce: 99, speed: 740 };
      }
      let count = 1;
      if (lvl >= 2) count++;
      if (lvl >= 5) count++;
      if (lvl >= 8) count += 2;
      return {
        damage: 26 + lvl * 8,
        cooldown: Math.max(0.55, 1.15 - (lvl >= 4 ? 0.22 : 0)),
        count,
        pierce: 5 + (lvl >= 6 ? 4 : 0),
        speed: 620 + lvl * 15,
      };
    },
  },
  meteor: {
    id: 'meteor',
    name: 'Cajado Estelar',
    icon: '🌠',
    maxLevel: 8,
    description: 'Invoca meteoros astrais do cosmos que esmagam grupos de inimigos com dano massivo.',
    unlockCost: 260,
    unlockHint: 'Compre na Loja por 260 Ouro',
    evolution: {
      name: 'Supernova Astral',
      icon: '🌌',
      passive: 'clover',
      description: 'Tempestade cósmica de supernovas que devasta toda a área ao redor.',
    },
    levelDesc: [
      'Invoca 1 meteoro astral em área.',
      '+1 meteoro por invocação.',
      '+35% de dano.',
      '+25% área de impacto.',
      '+1 meteoro por invocação.',
      '-20% tempo de recarga.',
      '+45% de dano.',
      'Chuva cósmica com 5 meteoros.',
    ],
    getStats(lvl, evolved = false) {
      if (evolved) {
        return { damage: 175, cooldown: 0.9, count: 6, aoeRadius: 110 };
      }
      let count = 1;
      if (lvl >= 2) count++;
      if (lvl >= 5) count++;
      if (lvl >= 8) count += 2;
      return {
        damage: 38 + lvl * 12,
        cooldown: Math.max(0.95, 2.0 - (lvl >= 6 ? 0.4 : 0)),
        count,
        aoeRadius: 64 + (lvl >= 4 ? 18 : 0),
      };
    },
  },
  crossbow: {
    id: 'crossbow',
    name: 'Besta Sombria',
    icon: '🏹',
    maxLevel: 8,
    description: 'Dispara virotes velozes e perfurantes contra os inimigos mais próximos.',
    unlockCost: 200,
    unlockHint: 'Compre na Loja por 200 Ouro',
    evolution: {
      name: 'Saraivada Eterna',
      icon: '🎯',
      passive: 'clover',
      description: 'Rajada contínua de virotes críticos de altíssima perfuração.',
    },
    levelDesc: [
      'Dispara 1 virote perfurante.',
      '+1 virote por disparo.',
      '+25% de dano.',
      '+2 perfuração.',
      '+1 virote por disparo.',
      '-18% tempo de recarga.',
      '+30% de dano.',
      'Dispara 4 virotes perfurantes.',
    ],
    getStats(lvl, evolved = false) {
      if (evolved) {
        return { damage: 85, cooldown: 0.42, count: 5, speed: 680, pierce: 8 };
      }
      let count = 1;
      if (lvl >= 2) count++;
      if (lvl >= 5) count++;
      if (lvl >= 8) count++;
      return {
        damage: 24 + lvl * 8,
        cooldown: Math.max(0.5, 1.15 - (lvl >= 6 ? 0.22 : 0)),
        count,
        speed: 580 + lvl * 12,
        pierce: 2 + (lvl >= 4 ? 2 : 0),
      };
    },
  },
  totem: {
    id: 'totem',
    name: 'Totem Solar',
    icon: '☀️',
    maxLevel: 8,
    description: 'Emite pulsos solares em área ao redor do caçador que repelem inimigos.',
    unlockCost: 230,
    unlockHint: 'Compre na Loja por 230 Ouro',
    evolution: {
      name: 'Solstício Eterno',
      icon: '🌟',
      passive: 'area',
      description: 'Explosões solares gigantes que incineram e empurram toda a horda.',
    },
    levelDesc: [
      'Pulso solar de curto alcance.',
      '+20% área do pulso.',
      '+25% de dano.',
      '-15% tempo de recarga.',
      '+25% área do pulso.',
      '+30% de dano.',
      '-15% tempo de recarga.',
      'Supernova solar devastadora.',
    ],
    getStats(lvl, evolved = false) {
      if (evolved) {
        return { damage: 115, cooldown: 0.9, aoeRadius: 185 };
      }
      return {
        damage: 28 + lvl * 10,
        cooldown: Math.max(0.95, 1.85 - (lvl >= 4 ? 0.25 : 0) - (lvl >= 7 ? 0.25 : 0)),
        aoeRadius: 96 + (lvl >= 2 ? 20 : 0) + (lvl >= 5 ? 24 : 0),
      };
    },
  },
};

export const PASSIVES: Record<PassiveId, PassiveDef> = {
  boots: {
    id: 'boots',
    name: 'Botas Aladas',
    icon: '🥾',
    maxLevel: 5,
    description: '+12% de velocidade de movimento por nível.',
  },
  heart: {
    id: 'heart',
    name: 'Coração de Ferro',
    icon: '❤️',
    maxLevel: 5,
    description: '+25 HP Máximo e +0.6 regeneração/s por nível.',
  },
  tome: {
    id: 'tome',
    name: 'Tomo Arcano',
    icon: '📖',
    maxLevel: 5,
    description: '-8% tempo de recarga de todas as armas por nível.',
  },
  magnet: {
    id: 'magnet',
    name: 'Pedra Ímã',
    icon: '🧲',
    maxLevel: 5,
    description: '+30% raio de coleta de gemas por nível.',
  },
  gauntlet: {
    id: 'gauntlet',
    name: 'Luva Carmesim',
    icon: '🥊',
    maxLevel: 5,
    description: '+15% de dano em todas as armas por nível.',
  },
  armor: {
    id: 'armor',
    name: 'Armadura Rúnica',
    icon: '🛡️',
    maxLevel: 5,
    description: 'Reduz o dano recebido de todos os ataques em -3 por nível.',
  },
  clover: {
    id: 'clover',
    name: 'Trevo Dourado',
    icon: '🍀',
    maxLevel: 5,
    description: '+10% de chance de Golpe Crítico (2x dano) e +10% Ouro por nível.',
  },
  crown: {
    id: 'crown',
    name: 'Coroa Real',
    icon: '👑',
    maxLevel: 5,
    description: '+12% de ganho de XP em todas as gemas por nível.',
  },
  area: {
    id: 'area',
    name: 'Lente Arcana',
    icon: '🔮',
    maxLevel: 5,
    description: '+15% de área de efeito e alcance das armas por nível.',
  },
  revival: {
    id: 'revival',
    name: 'Fênix Eterna',
    icon: '🔥',
    maxLevel: 2,
    description: 'Concede +1 ressurreição por nível (revive com 50% HP e explosão).',
  },
  dash: {
    id: 'dash',
    name: 'Manto do Vento',
    icon: '💨',
    maxLevel: 5,
    description: '-15% recarga do Dash e +10% velocidade/duração da esquiva por nível.',
  },
};

export const ENEMY_TYPES: Record<EnemyId, EnemyTypeDef> = {
  bat: {
    id: 'bat',
    name: 'Morcego',
    icon: '🦇',
    radius: 13,
    hp: 16,
    speed: 84,
    damage: 8,
    xp: 1,
    color: '#a855f7',
    eyeColor: '#fde047',
    behavior: 'Enxame Veloz',
    description: 'Criatura noturna ágil que ataca em grandes bandos logo no início da caçada.',
  },
  spider: {
    id: 'spider',
    name: 'Aranha Sombria',
    icon: '🕷️',
    radius: 13,
    hp: 26,
    speed: 90,
    damage: 11,
    xp: 2,
    color: '#84cc16',
    eyeColor: '#bef264',
    behavior: 'Emboscada Rápida',
    description: 'Predadora veloz das ruínas que cerca o caçador com agilidade.',
  },
  skeleton: {
    id: 'skeleton',
    name: 'Esqueleto',
    icon: '💀',
    radius: 15,
    hp: 36,
    speed: 62,
    damage: 13,
    xp: 2,
    color: '#e5e7eb',
    eyeColor: '#ef4444',
    behavior: 'Infantaria Óssea',
    description: 'Guerreiro reanimado das catacumbas. Equilibrado em resistência e velocidade.',
  },
  cultist: {
    id: 'cultist',
    name: 'Cultista Sombrio',
    icon: '🧙',
    radius: 15,
    hp: 58,
    speed: 58,
    damage: 16,
    xp: 4,
    color: '#c084fc',
    eyeColor: '#f0abfc',
    behavior: 'Arcanista',
    description: 'Devoto das trevas que marcha protegido por mantos arcanos.',
  },
  zombie: {
    id: 'zombie',
    name: 'Zumbi',
    icon: '🧟',
    radius: 17,
    hp: 75,
    speed: 45,
    damage: 18,
    xp: 5,
    color: '#4ade80',
    eyeColor: '#dc2626',
    behavior: 'Tanque Lento',
    description: 'Avança lentamente, mas absorve bastante dano e causa golpes pesados.',
  },
  wraith: {
    id: 'wraith',
    name: 'Espectro',
    icon: '👻',
    radius: 16,
    hp: 95,
    speed: 78,
    damage: 22,
    xp: 8,
    color: '#38bdf8',
    eyeColor: '#ffffff',
    behavior: 'Assombração Ágil',
    description: 'Espírito vingativo rápido e letal que surge nas ondas intermediárias.',
  },
  gargoyle: {
    id: 'gargoyle',
    name: 'Gárgula de Pedra',
    icon: '🗿',
    radius: 19,
    hp: 130,
    speed: 52,
    damage: 25,
    xp: 10,
    color: '#94a3b8',
    eyeColor: '#fbbf24',
    behavior: 'Guardião Blindado',
    description: 'Estátua animada de granito antigo com altíssima resistência a golpes.',
  },
  demon: {
    id: 'demon',
    name: 'Demônio Abissal',
    icon: '👿',
    radius: 18,
    hp: 165,
    speed: 74,
    damage: 28,
    xp: 14,
    color: '#f97316',
    eyeColor: '#fde047',
    behavior: 'Fúria Infernal',
    description: 'Criatura das profundezas que combina velocidade e dano devastador.',
  },
  boss_vampire: {
    id: 'boss_vampire',
    name: 'SENHOR VAMPIRO',
    icon: '🧛‍♂️',
    radius: 30,
    hp: 950,
    speed: 68,
    damage: 30,
    xp: 40,
    color: '#be123c',
    eyeColor: '#fef08a',
    behavior: 'Chefe Sanguinário',
    description: 'Lorde das trevas. Derrotá-lo garante um Baú de Tesouro e desbloqueia Ignis.',
    isBoss: true,
  },
  boss_necromancer: {
    id: 'boss_necromancer',
    name: 'ARQUILICH',
    icon: '☠️',
    radius: 32,
    hp: 1450,
    speed: 62,
    damage: 34,
    xp: 55,
    color: '#8b5cf6',
    eyeColor: '#38bdf8',
    behavior: 'Senhor dos Mortos',
    description: 'Feiticeiro imortal que comanda legiões inteiras e guarda relíquias raras.',
    isBoss: true,
  },
  boss_golem: {
    id: 'boss_golem',
    name: 'GOLEM DE OSSOS',
    icon: '👹',
    radius: 34,
    hp: 1850,
    speed: 54,
    damage: 38,
    xp: 65,
    color: '#d97706',
    eyeColor: '#ef4444',
    behavior: 'Colosso Blindado',
    description: 'Aberração colossal feita de ossos antigos com vida imensa e impacto brutal.',
    isBoss: true,
  },
  boss_dragon: {
    id: 'boss_dragon',
    name: 'DRAGÃO DE CINZAS',
    icon: '🐉',
    radius: 38,
    hp: 2400,
    speed: 66,
    damage: 44,
    xp: 90,
    color: '#ef4444',
    eyeColor: '#fde047',
    behavior: 'Tirano Alado',
    description: 'O terror supremo da noite. Só os caçadores mais fortes sobrevivem ao seu avanço.',
    isBoss: true,
  },
  werewolf: {
    id: 'werewolf',
    name: 'Lobisomem Alfa',
    icon: '🐺',
    radius: 17,
    hp: 115,
    speed: 94,
    damage: 24,
    xp: 9,
    color: '#9ca3af',
    eyeColor: '#ef4444',
    behavior: 'Predador Veloz',
    description: 'Caçador feroz que persegue a presa em alta velocidade nas ondas intermediárias.',
  },
  hellhound: {
    id: 'hellhound',
    name: 'Cão Infernal',
    icon: '🔥',
    radius: 15,
    hp: 88,
    speed: 108,
    damage: 21,
    xp: 7,
    color: '#ef4444',
    eyeColor: '#fde047',
    behavior: 'Fera Flamejante',
    description: 'Besta ágil das profundezas capaz de cercar rapidamente caçadores lentos.',
  },
  lich_acolyte: {
    id: 'lich_acolyte',
    name: 'Acólito Sombrio',
    icon: '🔮',
    radius: 17,
    hp: 145,
    speed: 64,
    damage: 27,
    xp: 12,
    color: '#a855f7',
    eyeColor: '#38bdf8',
    behavior: 'Conjurador Negro',
    description: 'Discípulo do Arquilich protegido por energia arcana concentrada.',
  },
  boss_reaper: {
    id: 'boss_reaper',
    name: 'CEIFADOR ABISSAL',
    icon: '💀',
    radius: 34,
    hp: 2150,
    speed: 74,
    damage: 38,
    xp: 85,
    color: '#c084fc',
    eyeColor: '#fde047',
    behavior: 'Anjo da Morte',
    description: 'Entidade veloz que ceifa vidas com golpes telegrafados e rajadas sombrias.',
    isBoss: true,
  },
  boss_hydra: {
    id: 'boss_hydra',
    name: 'HIDRA DE OBSIDIANA',
    icon: '🐍',
    radius: 40,
    hp: 2600,
    speed: 66,
    damage: 42,
    xp: 105,
    color: '#22c55e',
    eyeColor: '#fde047',
    behavior: 'Monstro Ancestral',
    description: 'Serpente colossal de múltiplas cabeças com resistência absurda.',
    isBoss: true,
  },
};

export const PERM_UPGRADES: PermUpgradeDef[] = [
  {
    id: 'might',
    name: 'Força Sombria',
    icon: '⚔️',
    maxLevel: 5,
    baseCost: 30,
    costStep: 30,
    description: '+5% de dano em todas as armas por nível.',
  },
  {
    id: 'vitality',
    name: 'Vitalidade Eterna',
    icon: '❤️',
    maxLevel: 5,
    baseCost: 25,
    costStep: 25,
    description: '+15 de HP Máximo inicial por nível.',
  },
  {
    id: 'agility',
    name: 'Passo Fantasma',
    icon: '💨',
    maxLevel: 5,
    baseCost: 25,
    costStep: 25,
    description: '+5% de velocidade de movimento por nível.',
  },
  {
    id: 'haste',
    name: 'Maestria Arcana',
    icon: '⏳',
    maxLevel: 5,
    baseCost: 35,
    costStep: 35,
    description: '-4% de tempo de recarga das armas por nível.',
  },
  {
    id: 'greedMagnet',
    name: 'Atração Magnética',
    icon: '🧲',
    maxLevel: 5,
    baseCost: 20,
    costStep: 20,
    description: '+15% de raio de coleta de gemas por nível.',
  },
  {
    id: 'recovery',
    name: 'Regeneração Sanguínea',
    icon: '🩸',
    maxLevel: 5,
    baseCost: 30,
    costStep: 30,
    description: '+0.4 de regeneração de HP/s por nível.',
  },
  {
    id: 'armorPerm',
    name: 'Pele de Obsidiana',
    icon: '🛡️',
    maxLevel: 5,
    baseCost: 35,
    costStep: 35,
    description: 'Reduz todo dano sofrido em -1 por nível.',
  },
  {
    id: 'wisdom',
    name: 'Sabedoria Ancestral',
    icon: '👑',
    maxLevel: 5,
    baseCost: 30,
    costStep: 30,
    description: '+6% de ganho de experiência (XP) por nível.',
  },
  {
    id: 'fortune',
    name: 'Fortuna Dourada',
    icon: '🍀',
    maxLevel: 5,
    baseCost: 30,
    costStep: 30,
    description: '+4% de chance crítica e +6% de Ouro por nível.',
  },
];

export const DIFFICULTIES: DifficultyDef[] = [
  {
    id: 'easy',
    name: 'Fácil',
    icon: '🌱',
    color: '#4ade80',
    description: 'Inimigos mais lentos e frágeis. Ideal para explorar evoluções.',
    enemySpeedMult: 0.85,
    enemyHpMult: 0.75,
    enemyDmgMult: 0.75,
    spawnRateMult: 0.85,
    goldMult: 0.8,
  },
  {
    id: 'normal',
    name: 'Normal',
    icon: '⚔️',
    color: '#38bdf8',
    description: 'Experiência equilibrada de sobrevivência na noite.',
    enemySpeedMult: 1.0,
    enemyHpMult: 1.0,
    enemyDmgMult: 1.0,
    spawnRateMult: 1.0,
    goldMult: 1.0,
  },
  {
    id: 'hard',
    name: 'Difícil',
    icon: '🔥',
    color: '#f59e0b',
    description: 'Hordas maiores, mais rápidas e +35% de Ouro.',
    enemySpeedMult: 1.18,
    enemyHpMult: 1.35,
    enemyDmgMult: 1.3,
    spawnRateMult: 1.25,
    goldMult: 1.35,
  },
  {
    id: 'nightmare',
    name: 'Pesadelo',
    icon: '💀',
    color: '#f43f5e',
    description: 'Para caçadores lendários. +80% de Ouro ganho.',
    enemySpeedMult: 1.32,
    enemyHpMult: 1.8,
    enemyDmgMult: 1.65,
    spawnRateMult: 1.5,
    goldMult: 1.8,
  },
];

export function getWeaponStats(id: WeaponId, level: number, evolved = false): WeaponStats {
  const def = WEAPONS[id];
  const base = def.getStats(Math.min(level, def.maxLevel), evolved);
  const extra = Math.max(0, level - def.maxLevel);
  if (extra === 0) return base;

  return {
    ...base,
    damage: Math.round(base.damage * (1 + extra * 0.18)),
    cooldown: base.cooldown !== undefined ? Math.max(0.18, base.cooldown * Math.pow(0.96, extra)) : undefined,
    interval: base.interval !== undefined ? Math.max(0.15, base.interval * Math.pow(0.96, extra)) : undefined,
    count: base.count !== undefined ? base.count + Math.floor(extra / 3) : undefined,
  };
}

export interface DailyChallengeDef {
  id: string;
  title: string;
  icon: string;
  kind: 'kills' | 'survive_sec' | 'bosses' | 'gold' | 'level';
  target: number;
  rewardGold: number;
}

export const DAILY_CHALLENGES_POOL: DailyChallengeDef[] = [
  { id: 'd_kills_150', title: 'Extermínio Noturno: Abata 150 inimigos', icon: '💀', kind: 'kills', target: 150, rewardGold: 90 },
  { id: 'd_kills_400', title: 'Ceifa Implácavel: Abata 400 inimigos', icon: '⚔️', kind: 'kills', target: 400, rewardGold: 180 },
  { id: 'd_survive_180', title: 'Resistência: Sobreviva 3 minutos em uma partida', icon: '⏳', kind: 'survive_sec', target: 180, rewardGold: 110 },
  { id: 'd_survive_360', title: 'Guardião da Madrugada: Sobreviva 6 minutos', icon: '🌙', kind: 'survive_sec', target: 360, rewardGold: 200 },
  { id: 'd_boss_2', title: 'Caçador de Chefes: Derrote 2 Chefes hoje', icon: '👹', kind: 'bosses', target: 2, rewardGold: 160 },
  { id: 'd_gold_150', title: 'Saqueador: Colete 150 de Ouro nas partidas', icon: '🪙', kind: 'gold', target: 150, rewardGold: 100 },
  { id: 'd_level_10', title: 'Ascensão Arcana: Alcance o Nível 10', icon: '✨', kind: 'level', target: 10, rewardGold: 130 },
];

export function getDailyChallengesForDate(dateKey: string): DailyChallengeDef[] {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  const pool = [...DAILY_CHALLENGES_POOL];
  const picked: DailyChallengeDef[] = [];
  for (let i = 0; i < 3 && pool.length > 0; i++) {
    const idx = (hash + i * 7) % pool.length;
    picked.push(pool.splice(idx, 1)[0]);
  }
  return picked;
}

export type MapId = 'graveyard' | 'volcano' | 'glacier';

export interface MapDef {
  id: MapId;
  name: string;
  icon: string;
  subtitle: string;
  bgBase: string;
  bgAlt: string;
  gridColor: string;
  accentColor: string;
  goldMult: number;
  xpMult: number;
  enemyDmgMult: number;
  enemySpeedMult: number;
}

export const MAPS: MapDef[] = [
  {
    id: 'graveyard',
    name: 'Cemitério da Madrugada',
    icon: '🪦',
    subtitle: 'Ruínas antigas sob névoa sombria. Equilibrado.',
    bgBase: '#110e1b',
    bgAlt: '#171326',
    gridColor: 'rgba(139, 92, 246, 0.08)',
    accentColor: '#a78bfa',
    goldMult: 1,
    xpMult: 1,
    enemyDmgMult: 1,
    enemySpeedMult: 1,
  },
  {
    id: 'volcano',
    name: 'Cripta Vulcânica',
    icon: '🌋',
    subtitle: '+25% Ouro • Inimigos causam +12% dano.',
    bgBase: '#1a0b0e',
    bgAlt: '#241014',
    gridColor: 'rgba(249, 115, 22, 0.1)',
    accentColor: '#f97316',
    goldMult: 1.25,
    xpMult: 1,
    enemyDmgMult: 1.12,
    enemySpeedMult: 1,
  },
  {
    id: 'glacier',
    name: 'Picos Glaciais',
    icon: '❄️',
    subtitle: '+20% XP • Inimigos +8% mais rápidos.',
    bgBase: '#091322',
    bgAlt: '#0e1b30',
    gridColor: 'rgba(56, 189, 248, 0.1)',
    accentColor: '#38bdf8',
    goldMult: 1,
    xpMult: 1.2,
    enemyDmgMult: 1,
    enemySpeedMult: 1.08,
  },
];

export interface AchievementDef {
  id: string;
  title: string;
  icon: string;
  kind: 'totalKills' | 'totalBosses' | 'totalEvos' | 'maxElapsed' | 'totalGold';
  target: number;
  rewardGold: number;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'ach_kills_250', title: 'Primeiro Banho de Sangue: 250 abates totais', icon: '🩸', kind: 'totalKills', target: 250, rewardGold: 120 },
  { id: 'ach_kills_1500', title: 'Lenda da Madrugada: 1.500 abates totais', icon: '💀', kind: 'totalKills', target: 1500, rewardGold: 350 },
  { id: 'ach_boss_5', title: 'Caçador de Titãs: Derrote 5 Chefes', icon: '👑', kind: 'totalBosses', target: 5, rewardGold: 260 },
  { id: 'ach_evo_3', title: 'Mestre da Forja: Evolua 3 armas', icon: '⚡', kind: 'totalEvos', target: 3, rewardGold: 220 },
  { id: 'ach_time_600', title: 'Sobrevivente Supremo: Chegue a 10:00 em uma partida', icon: '⏳', kind: 'maxElapsed', target: 600, rewardGold: 300 },
  { id: 'ach_gold_1000', title: 'Cofre Real: Acumule 1.000 de Ouro na conta', icon: '🪙', kind: 'totalGold', target: 1000, rewardGold: 250 },
];


