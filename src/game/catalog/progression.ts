import { AchievementDef, ArcanaDef, AuraSkinDef, CharacterDef, CurseDef, DailyChallengeDef, DifficultyDef, MapDef, PassiveDef, PassiveId, PermUpgradeDef, WeaponId } from './types';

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
  'chakram',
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
    ultimate: {
      name: 'Tempestade Carmesim',
      icon: '🩸',
      description: 'Onda sanguínea em 360° que drena +25% HP e ativa Fúria por 4s.',
    },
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
    ultimate: {
      name: 'Chuva de Cometas',
      icon: '🔮',
      description: 'Dispara 14 cometas arcanos teleguiados perfurantes e magnetiza todas as gemas.',
    },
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
    ultimate: {
      name: 'Bastião da Aurora',
      icon: '🛡️',
      description: 'Cura +35% HP, concede 3.5s de invencibilidade + Parry Perfeito e repele hordas.',
    },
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
    ultimate: {
      name: 'Mil Adagas',
      icon: '🗡️',
      description: 'Tempestade radial de 20 adagas sombrias perfurantes + zera recarga do Dash e 5s de Fúria.',
    },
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
    ultimate: {
      name: 'Cataclismo Vulcânico',
      icon: '☄️',
      description: 'Invoca 7 meteoros explosivos nos inimigos visíveis causando queimadura em massa.',
    },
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
    ultimate: {
      name: 'Julgamento Solar',
      icon: '⚡',
      description: 'Impacto sagrado gigante + 5 raios divinos nos alvos mais fortes e cura +30% HP.',
    },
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
    ultimate: {
      name: 'Zero Temporal',
      icon: '❄️',
      description: 'Congela todos os inimigos por 5.5s, dispara 12 estilhaços glaciais e puxa todo XP/Ouro.',
    },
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
    ultimate: {
      name: 'Ceifa do Eclipse',
      icon: '🌙',
      description: 'Lança 10 foices gigantes perfurantes e executa inimigos comuns abaixo de 45% HP.',
    },
    unlockCost: 340,
    unlockHint: 'Disponível na Loja por 340 Ouro',
    stats: { maxHp: 105, speed: 215, damageMult: 1.18, cooldownMult: 0.94, pickupRadius: 90 },
  },
  {
    id: 'kaelen',
    name: 'Kaelen',
    title: 'Carcereiro de Almas',
    icon: '⛓️',
    color: '#0ea5e9',
    startWeapon: 'soul_chain',
    bonusText: '+20% Dano & +15% Raio de Coleta',
    ultimate: {
      name: 'Prisão do Abismo',
      icon: '⛓️',
      description: 'Acorrenta até 12 inimigos com relâmpagos espectrais, paralisa por 3s e drena +20 HP.',
    },
    unlockCost: 300,
    unlockHint: 'Disponível na Loja por 300 Ouro',
    stats: { maxHp: 120, speed: 190, damageMult: 1.2, cooldownMult: 0.96, pickupRadius: 95 },
  },
  {
    id: 'seraphina',
    name: 'Seraphina',
    title: 'Espadachim Astral',
    icon: '🪞',
    color: '#e879f9',
    startWeapon: 'mirror_blade',
    bonusText: '-18% Recarga & +10% Velocidade',
    ultimate: {
      name: 'Espelho Infinito',
      icon: '🪞',
      description: 'Conjura 16 lâminas astrais teleguiadas com ricochete + Fúria (4s) e invencibilidade.',
    },
    unlockCost: 320,
    unlockHint: 'Disponível na Loja por 320 Ouro',
    stats: { maxHp: 100, speed: 208, damageMult: 1.08, cooldownMult: 0.82, pickupRadius: 85 },
  },
];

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
  vampirism: {
    id: 'vampirism',
    name: 'Sinete Vampírico',
    icon: '🩸',
    maxLevel: 5,
    description: 'Chance de drenar +1 HP ao abater inimigos (+6% por nível).',
  },
  rage_charm: {
    id: 'rage_charm',
    name: 'Amuleto de Fúria',
    icon: '🔥',
    maxLevel: 5,
    description: 'Aumenta a velocidade de ataque conforme o combo de abates sobe.',
  },
  thorns: {
    id: 'thorns',
    name: 'Espinhos de Sangue',
    icon: '🌵',
    maxLevel: 5,
    description: 'Ao sofrer dano, libera uma onda de espinhos em área que fere e repele atacantes.',
  },
  familiar: {
    id: 'familiar',
    name: 'Corvo Arcano',
    icon: '🐦‍⬛',
    maxLevel: 5,
    description: 'Familiar espectral que orbita o caçador, coleta gemas e dispara contra inimigos.',
  },
  parry_shield: {
    id: 'parry_shield',
    name: 'Égide de Aparar',
    icon: '⚔️',
    maxLevel: 5,
    description: '+7% de chance por nível de aparar ataques (Parry), anulando o dano e contra-atacando em área.',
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
  {
    id: 'parryPerm',
    name: 'Reflexo de Aparar',
    icon: '⚔️',
    maxLevel: 5,
    baseCost: 40,
    costStep: 35,
    description: '+4% de chance permanente de Aparar (Parry) golpes e contra-atacar por nível.',
  },
  {
    id: 'blastPerm',
    name: 'Amplitude Astral',
    icon: '🔮',
    maxLevel: 5,
    baseCost: 35,
    costStep: 35,
    description: '+6% de área de efeito base em todas as armas por nível.',
  },
  {
    id: 'ultPerm',
    name: 'Sintonia Suprema',
    icon: '⚡',
    maxLevel: 5,
    baseCost: 40,
    costStep: 40,
    description: 'Inicia a partida com +15% de carga do Especial por nível.',
  },
  {
    id: 'rerollPerm',
    name: 'Dados do Destino',
    icon: '🎲',
    maxLevel: 3,
    baseCost: 55,
    costStep: 55,
    description: '+1 Reroll gratuito por nível ao subir de nível.',
  },
  {
    id: 'banishPerm',
    name: 'Selo de Expurgo',
    icon: '🚫',
    maxLevel: 3,
    baseCost: 50,
    costStep: 50,
    description: '+1 Banimento gratuito por nível em cada partida.',
  },
  {
    id: 'dashPerm',
    name: 'Passo Relâmpago',
    icon: '💨',
    maxLevel: 5,
    baseCost: 35,
    costStep: 35,
    description: '-8% no tempo de recarga da Esquiva (Dash) por nível.',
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
  {
    id: 'swamp',
    name: 'Pântano Maldito',
    icon: '🧪',
    subtitle: '+30% XP • +15% Ouro • Névoa tóxica.',
    bgBase: '#0a1912',
    bgAlt: '#10241a',
    gridColor: 'rgba(74, 222, 128, 0.1)',
    accentColor: '#4ade80',
    goldMult: 1.15,
    xpMult: 1.3,
    enemyDmgMult: 1.08,
    enemySpeedMult: 1.04,
  },
];

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'ach_kills_250', title: 'Primeiro Banho de Sangue: 250 abates totais', icon: '🩸', kind: 'totalKills', target: 250, rewardGold: 120 },
  { id: 'ach_kills_1500', title: 'Lenda da Madrugada: 1.500 abates totais', icon: '💀', kind: 'totalKills', target: 1500, rewardGold: 350 },
  { id: 'ach_boss_5', title: 'Caçador de Titãs: Derrote 5 Chefes', icon: '👑', kind: 'totalBosses', target: 5, rewardGold: 260 },
  { id: 'ach_evo_3', title: 'Mestre da Forja: Evolua 3 armas', icon: '⚡', kind: 'totalEvos', target: 3, rewardGold: 220 },
  { id: 'ach_time_600', title: 'Sobrevivente Supremo: Chegue a 10:00 em uma partida', icon: '⏳', kind: 'maxElapsed', target: 600, rewardGold: 300 },
  { id: 'ach_gold_1000', title: 'Cofre Real: Acumule 1.000 de Ouro na conta', icon: '🪙', kind: 'totalGold', target: 1000, rewardGold: 250 },
  { id: 'ach_combo_200', title: 'Combo Lendário: Atingir 200x de combo', icon: '🔥', kind: 'maxCombo', target: 200, rewardGold: 280 },
  { id: 'ach_curse_300', title: 'Sem Medo da Morte: Sobreviva 5:00 com Maldição', icon: '☠️', kind: 'curseSurvived', target: 300, rewardGold: 320 },
  { id: 'ach_weapons_10', title: 'Colecionador: Desbloqueie 10 armas', icon: '🗡️', kind: 'unlockedWeapons', target: 10, rewardGold: 300 },
  { id: 'ach_level_25', title: 'Ascensão Arcana: Alcance o Nível 25', icon: '🌟', kind: 'maxLevel', target: 25, rewardGold: 260 },
];

export const AURA_SKINS: AuraSkinDef[] = [
  { id: 'default', name: 'Padrão do Herói', color: '#a855f7', cost: 0, description: 'Visual clássico sem anel elemental extra.' },
  { id: 'crimson', name: 'Aura Carmesim', color: '#f43f5e', cost: 150, description: 'Anel sanguíneo pulsante dos caçadores de vampiros.' },
  { id: 'gold', name: 'Aura Solar', color: '#fbbf24', cost: 220, description: 'Resplendor dourado da Ordem da Aurora.' },
  { id: 'spectral', name: 'Aura Espectral', color: '#22d3ee', cost: 220, description: 'Chama ectoplásmica azul-ciano das almas.' },
  { id: 'emerald', name: 'Aura Esmeralda', color: '#10b981', cost: 260, description: 'Energia ancestral viva das profundezas.' },
  { id: 'void', name: 'Aura do Vazio', color: '#c084fc', cost: 300, description: 'Vórtice púrpura dimensional do abismo.' },
  { id: 'celestial', name: 'Aura Celestial', color: '#e0f2fe', cost: 380, description: 'Halo astral radiante com estrelas orbitais.' },
];

export const TRAIL_SKINS: Array<{
  id: 'none' | 'embers' | 'frost' | 'void_mist' | 'golden_sparks' | 'blood_steps';
  name: string;
  color: string;
  cost: number;
  description: string;
}> = [
  { id: 'none', name: 'Sem Rastro', color: '#94a3b8', cost: 0, description: 'Passos discretos sem partículas extras.' },
  { id: 'embers', name: 'Brasas Infernais', color: '#f97316', cost: 140, description: 'Fagulhas incandescentes a cada passo do caçador.' },
  { id: 'frost', name: 'Geada Cristalina', color: '#38bdf8', cost: 160, description: 'Cristais de gelo cintilantes pelo caminho.' },
  { id: 'void_mist', name: 'Névoa do Vazio', color: '#a855f7', cost: 200, description: 'Fumaça arcana púrpura que se dissipa no ar.' },
  { id: 'golden_sparks', name: 'Poeira Dourada', color: '#fbbf24', cost: 240, description: 'Centelhas reais de ouro puro sob seus pés.' },
  { id: 'blood_steps', name: 'Passos Carmesim', color: '#f43f5e', cost: 220, description: 'Rastro rubi sombrio dos senhores da noite.' },
];

export const DAMAGE_STYLES: Array<{
  id: 'classic' | 'neon' | 'gold_royal' | 'crimson_crit';
  name: string;
  normalColor: string;
  heavyColor: string;
  critColor: string;
  cost: number;
  description: string;
}> = [
  { id: 'classic', name: 'Clássico da Noite', normalColor: '#ffffff', heavyColor: '#fbbf24', critColor: '#fde047', cost: 0, description: 'Números brancos com críticos dourados tradicionais.' },
  { id: 'neon', name: 'Neon Arcano', normalColor: '#67e8f9', heavyColor: '#c084fc', critColor: '#f0abfc', cost: 150, description: 'Brilho ciano elétrico e críticos magenta.' },
  { id: 'gold_royal', name: 'Ouro Real', normalColor: '#fef08a', heavyColor: '#f59e0b', critColor: '#ffffff', cost: 180, description: 'Tipografia dourada reluzente com críticos brancos.' },
  { id: 'crimson_crit', name: 'Fúria Sanguínea', normalColor: '#fda4af', heavyColor: '#fb7185', critColor: '#ef4444', cost: 180, description: 'Tons rubi agressivos com críticos escarlates.' },
];

export const CURSES: CurseDef[] = [
  { id: 'frenzy', name: 'Horda Frenética', icon: '🔥', description: '+40% inimigos • +30% Ouro' },
  { id: 'glass', name: 'Canhão de Vidro', icon: '💎', description: '+45% Dano • -35% HP Máx' },
  { id: 'no_heal', name: 'Sem Misericórdia', icon: '🩸', description: 'Sem cura • +25% XP' },
];

export const ARCANAS: ArcanaDef[] = [
  { id: 'multishot', name: 'Arcano da Multidão', icon: '🃏', description: '+1 projétil extra em armas de disparo' },
  { id: 'cataclysm', name: 'Arcano do Cataclismo', icon: '💥', description: '+28% Área & Dano de Explosão' },
  { id: 'harvest', name: 'Arcano da Colheita', icon: '🩸', description: 'A cada 30 abates: +8 HP e +10 Ouro' },
  { id: 'wind_fury', name: 'Arcano do Vento', icon: '⚡', description: 'Converte velocidade extra em +25% Dano' },
];


