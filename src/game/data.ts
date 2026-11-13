export type WeaponId = 'whip' | 'wand' | 'orbs' | 'axe' | 'aura' | 'lightning' | 'dagger' | 'fireball';
export type PassiveId = 'boots' | 'heart' | 'tome' | 'magnet' | 'gauntlet';
export type EnemyId =
  | 'bat'
  | 'spider'
  | 'skeleton'
  | 'cultist'
  | 'zombie'
  | 'wraith'
  | 'gargoyle'
  | 'demon'
  | 'boss_vampire'
  | 'boss_necromancer'
  | 'boss_golem'
  | 'boss_dragon';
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

export type PermUpgradeId = 'might' | 'vitality' | 'agility' | 'haste' | 'greedMagnet' | 'recovery';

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
export const DEFAULT_UNLOCKED_WEAPONS: WeaponId[] = ['whip', 'wand', 'orbs', 'axe', 'aura', 'lightning'];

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

