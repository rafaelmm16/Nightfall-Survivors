import { AchievementDef, ArcanaDef, AuraSkinDef, CharacterDef, CurseDef, DailyChallengeDef, DifficultyDef, HunterRankDef, MapDef, PassiveDef, PassiveId, PermUpgradeDef, WeaponId } from './types';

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
  'holy_sword',
  'ember_fan',
  'grimoire_beam',
  'sawblade',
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
    unlockCost: 320,
    unlockHint: 'Disponível na Loja por 320 Ouro',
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
    unlockCost: 420,
    unlockHint: 'Disponível na Loja por 420 Ouro',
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
    unlockCost: 560,
    unlockHint: 'Disponível na Loja por 560 Ouro',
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
    unlockCost: 460,
    unlockHint: 'Disponível na Loja por 460 Ouro',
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
    unlockCost: 500,
    unlockHint: 'Disponível na Loja por 500 Ouro',
    stats: { maxHp: 100, speed: 208, damageMult: 1.08, cooldownMult: 0.82, pickupRadius: 85 },
  },
  {
    id: 'valerius',
    name: 'Valerius',
    title: 'Paladino Solar',
    icon: '🛡️',
    color: '#fbbf24',
    startWeapon: 'holy_sword',
    bonusText: '+25 HP Máx • +10% Dano Sagrado',
    ultimate: {
      name: 'Aurora Purificadora',
      icon: '☀️',
      description: 'Desfere 12 ondas sagradas em 360° e restaura +25% HP com escudo.',
    },
    unlockCost: 360,
    unlockHint: 'Disponível na Loja por 360 Ouro',
    stats: { maxHp: 135, speed: 184, damageMult: 1.1, cooldownMult: 0.96, pickupRadius: 78, regen: 0.4 },
  },
  {
    id: 'pyra',
    name: 'Pyra',
    title: 'Piromante Cinzenta',
    icon: '🔥',
    color: '#f97316',
    startWeapon: 'ember_fan',
    bonusText: '+14% Velocidade • -12% Recarga',
    ultimate: {
      name: 'Erupção Solar',
      icon: '🌋',
      description: 'Incendeia a tela com explosões solares em cadeia e ativa Fúria por 5s.',
    },
    unlockCost: 400,
    unlockHint: 'Disponível na Loja por 400 Ouro',
    stats: { maxHp: 96, speed: 210, damageMult: 1.12, cooldownMult: 0.88, pickupRadius: 84 },
  },
  {
    id: 'orion',
    name: 'Orion',
    title: 'Astrônomo do Eclipse',
    icon: '🌠',
    color: '#a855f7',
    startWeapon: 'starfall',
    bonusText: '+16% Dano • +20% Raio de Coleta',
    ultimate: {
      name: 'Alinhamento Estelar',
      icon: '🌌',
      description: 'Invoca 10 impactos estelares explosivos sobre a tela e magnetiza todas as gemas.',
    },
    unlockCost: 440,
    unlockHint: 'Disponível na Loja por 440 Ouro',
    stats: { maxHp: 108, speed: 194, damageMult: 1.16, cooldownMult: 0.92, pickupRadius: 96 },
  },
  {
    id: 'freya',
    name: 'Freya',
    title: 'Valquíria Glacial',
    icon: '❄️',
    color: '#7dd3fc',
    startWeapon: 'frost_scythe',
    bonusText: '+20 HP Máx • +12% Velocidade',
    ultimate: {
      name: 'Tempestade Nórdica',
      icon: '🧊',
      description: 'Dispara 14 foices glaciais em 360°, congela inimigos próximos por 4s e gera escudo.',
    },
    unlockCost: 480,
    unlockHint: 'Disponível na Loja por 480 Ouro',
    stats: { maxHp: 130, speed: 204, damageMult: 1.12, cooldownMult: 0.94, pickupRadius: 86 },
  },
  {
    id: 'nyx',
    name: 'Nyx',
    title: 'Oráculo da Tempestade',
    icon: '⛈️',
    color: '#38bdf8',
    startWeapon: 'thunder_bell',
    bonusText: '-16% Recarga • +14% Dano',
    ultimate: {
      name: 'Fúria do Relâmpago',
      icon: '⚡',
      description: 'Fulmina até 12 inimigos com relâmpagos encadeados e ativa Fúria por 5s.',
    },
    unlockCost: 520,
    unlockHint: 'Disponível na Loja por 520 Ouro',
    stats: { maxHp: 102, speed: 200, damageMult: 1.14, cooldownMult: 0.84, pickupRadius: 90 },
  },
  {
    id: 'draven',
    name: 'Draven',
    title: 'Tecelão do Vazio',
    icon: '🕳️',
    color: '#9333ea',
    startWeapon: 'void_orb',
    bonusText: '+18% Dano Arcano • -14% Recarga',
    ultimate: {
      name: 'Colapso Gravitacional',
      icon: '🕳️',
      description: 'Atrai inimigos ao centro, detona pulso arcano massivo, lança 6 Orbes do Vazio e concede invencibilidade.',
    },
    unlockCost: 540,
    unlockHint: 'Disponível na Loja por 540 Ouro',
    stats: { maxHp: 104, speed: 192, damageMult: 1.18, cooldownMult: 0.86, pickupRadius: 102 },
  },
  {
    id: 'isolde',
    name: 'Isolde',
    title: 'Caçadora Carmesim',
    icon: '🩸',
    color: '#f43f5e',
    startWeapon: 'sawblade',
    bonusText: '+16% Dano • +14% Velocidade • +0.5 HP/s',
    ultimate: {
      name: 'Tempestade de Lâminas',
      icon: '⚙️',
      description: 'Lança 12 serras carmesins ricocheteantes, ativa Fúria por 5s e restaura +18% HP com escudo.',
    },
    unlockCost: 490,
    unlockHint: 'Disponível na Loja por 490 Ouro',
    stats: { maxHp: 124, speed: 214, damageMult: 1.16, cooldownMult: 0.92, pickupRadius: 88, regen: 0.5 },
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
  crit_dmg: {
    id: 'crit_dmg',
    name: 'Lâmina do Carrasco',
    icon: '🗡️',
    maxLevel: 5,
    description: '+18% de multiplicador de dano crítico por nível.',
  },
  projectile_speed: {
    id: 'projectile_speed',
    name: 'Pena de Mercúrio',
    icon: '🪶',
    maxLevel: 5,
    description: '+15% de velocidade dos projéteis por nível.',
  },
  greed_coin: {
    id: 'greed_coin',
    name: 'Cálice da Avareza',
    icon: '🏆',
    maxLevel: 5,
    description: '+18% de ganho de Ouro por nível em moedas e baús.',
  },
  duration: {
    id: 'duration',
    name: 'Ampulheta Eterna',
    icon: '⌛',
    maxLevel: 5,
    description: '+15% de duração dos projéteis e zonas de efeito por nível.',
  },
  echo_crystal: {
    id: 'echo_crystal',
    name: 'Cristal de Eco',
    icon: '💎',
    maxLevel: 5,
    description: '+10% de chance por nível de suas armas dispararem um Eco Bônus (+8% velocidade de projétil).',
  },
  berserk_totem: {
    id: 'berserk_totem',
    name: 'Totem Berserker',
    icon: '🪓',
    maxLevel: 5,
    description: '+6% dano base e até +16% dano extra por nível conforme sua vida diminui.',
  },
  soul_lantern: {
    id: 'soul_lantern',
    name: 'Lanterna de Almas',
    icon: '🏮',
    maxLevel: 5,
    description: '+15% de recarga do Especial por abate e +10% raio de coleta por nível.',
  },
};

export const PERM_UPGRADES: PermUpgradeDef[] = [
  {
    id: 'might',
    name: 'Força Sombria',
    icon: '⚔️',
    maxLevel: 5,
    baseCost: 45,
    costStep: 45,
    description: '+5% de dano em todas as armas por nível.',
  },
  {
    id: 'vitality',
    name: 'Vitalidade Eterna',
    icon: '❤️',
    maxLevel: 5,
    baseCost: 35,
    costStep: 35,
    description: '+15 de HP Máximo inicial por nível.',
  },
  {
    id: 'agility',
    name: 'Passo Fantasma',
    icon: '💨',
    maxLevel: 5,
    baseCost: 35,
    costStep: 35,
    description: '+5% de velocidade de movimento por nível.',
  },
  {
    id: 'haste',
    name: 'Maestria Arcana',
    icon: '⏳',
    maxLevel: 5,
    baseCost: 55,
    costStep: 50,
    description: '-4% de tempo de recarga das armas por nível.',
  },
  {
    id: 'greedMagnet',
    name: 'Atração Magnética',
    icon: '🧲',
    maxLevel: 5,
    baseCost: 35,
    costStep: 35,
    description: '+15% de raio de coleta de gemas por nível.',
  },
  {
    id: 'recovery',
    name: 'Regeneração Sanguínea',
    icon: '🩸',
    maxLevel: 5,
    baseCost: 45,
    costStep: 45,
    description: '+0.4 de regeneração de HP/s por nível.',
  },
  {
    id: 'armorPerm',
    name: 'Pele de Obsidiana',
    icon: '🛡️',
    maxLevel: 5,
    baseCost: 55,
    costStep: 50,
    description: 'Reduz todo dano sofrido em -1 por nível.',
  },
  {
    id: 'wisdom',
    name: 'Sabedoria Ancestral',
    icon: '👑',
    maxLevel: 5,
    baseCost: 45,
    costStep: 45,
    description: '+6% de ganho de experiência (XP) por nível.',
  },
  {
    id: 'fortune',
    name: 'Fortuna Dourada',
    icon: '🍀',
    maxLevel: 5,
    baseCost: 45,
    costStep: 45,
    description: '+4% de chance crítica e +6% de Ouro por nível.',
  },
  {
    id: 'parryPerm',
    name: 'Reflexo de Aparar',
    icon: '⚔️',
    maxLevel: 5,
    baseCost: 55,
    costStep: 50,
    description: '+4% de chance permanente de Aparar (Parry) golpes e contra-atacar por nível.',
  },
  {
    id: 'blastPerm',
    name: 'Amplitude Astral',
    icon: '🔮',
    maxLevel: 5,
    baseCost: 55,
    costStep: 50,
    description: '+6% de área de efeito base em todas as armas por nível.',
  },
  {
    id: 'ultPerm',
    name: 'Sintonia Suprema',
    icon: '⚡',
    maxLevel: 5,
    baseCost: 55,
    costStep: 50,
    description: 'Inicia a partida com +15% de carga do Especial por nível.',
  },
  {
    id: 'rerollPerm',
    name: 'Dados do Destino',
    icon: '🎲',
    maxLevel: 3,
    baseCost: 75,
    costStep: 75,
    description: '+1 Reroll gratuito por nível ao subir de nível.',
  },
  {
    id: 'banishPerm',
    name: 'Selo de Expurgo',
    icon: '🚫',
    maxLevel: 3,
    baseCost: 75,
    costStep: 75,
    description: '+1 Banimento gratuito por nível em cada partida.',
  },
  {
    id: 'dashPerm',
    name: 'Passo Relâmpago',
    icon: '💨',
    maxLevel: 5,
    baseCost: 55,
    costStep: 50,
    description: '-8% no tempo de recarga da Esquiva (Dash) por nível.',
  },
  {
    id: 'critDmgPerm',
    name: 'Fúria do Carrasco',
    icon: '🗡️',
    maxLevel: 5,
    baseCost: 55,
    costStep: 50,
    description: '+10% de dano crítico adicional por nível.',
  },
  {
    id: 'projSpeedPerm',
    name: 'Vento Cortante',
    icon: '🪶',
    maxLevel: 5,
    baseCost: 35,
    costStep: 35,
    description: '+8% de velocidade dos projéteis por nível.',
  },
  {
    id: 'lifestealPerm',
    name: 'Sede Ancestral',
    icon: '🩸',
    maxLevel: 5,
    baseCost: 65,
    costStep: 60,
    description: '+2% de chance por nível de drenar +1 HP ao abater inimigos.',
  },
  {
    id: 'thornsPerm',
    name: 'Armadura Espinhosa',
    icon: '🌵',
    maxLevel: 5,
    baseCost: 45,
    costStep: 45,
    description: 'Contra-ataca com espinhos (+15 de dano base por nível) ao sofrer dano.',
  },
  {
    id: 'curseGreedPerm',
    name: 'Pacto de Abundância',
    icon: '💰',
    maxLevel: 5,
    baseCost: 55,
    costStep: 50,
    description: '+8% de Ouro e +4% de XP permanente por nível.',
  },
];

export const DIFFICULTIES: DifficultyDef[] = [
  {
    id: 'easy',
    name: 'Fácil',
    icon: '🌱',
    color: '#4ade80',
    description: 'Adaptativa suave: começa acessível e alivia a pressão quando sua vida cai.',
    enemySpeedMult: 0.92,
    enemyHpMult: 0.85,
    enemyDmgMult: 0.8,
    spawnRateMult: 0.92,
    goldMult: 0.85,
  },
  {
    id: 'normal',
    name: 'Normal',
    icon: '⚔️',
    color: '#38bdf8',
    description: 'Adaptativa equilibrada: escala dinamicamente conforme sua build e desempenho.',
    enemySpeedMult: 1.0,
    enemyHpMult: 1.0,
    enemyDmgMult: 1.0,
    spawnRateMult: 1.05,
    goldMult: 1.0,
  },
  {
    id: 'hard',
    name: 'Difícil',
    icon: '🔥',
    color: '#f59e0b',
    description: 'Adaptativa intensa: acompanha builds fortes com hordas agressivas. +45% Ouro.',
    enemySpeedMult: 1.1,
    enemyHpMult: 1.35,
    enemyDmgMult: 1.28,
    spawnRateMult: 1.25,
    goldMult: 1.45,
  },
  {
    id: 'nightmare',
    name: 'Pesadelo',
    icon: '💀',
    color: '#f43f5e',
    description: 'Adaptativa implacável: pressão máxima para builds evoluídas. +100% Ouro.',
    enemySpeedMult: 1.22,
    enemyHpMult: 1.75,
    enemyDmgMult: 1.55,
    spawnRateMult: 1.48,
    goldMult: 2.0,
  },
];

export const DAILY_CHALLENGES_POOL: DailyChallengeDef[] = [
  { id: 'd_kills_150', title: 'Extermínio Noturno: Abata 150 inimigos', icon: '💀', kind: 'kills', target: 150, rewardGold: 135, tier: 'common' },
  { id: 'd_kills_400', title: 'Ceifa Implacável: Abata 400 inimigos', icon: '⚔️', kind: 'kills', target: 400, rewardGold: 240, tier: 'rare' },
  { id: 'd_kills_800', title: 'Purgatório da Horda: Abata 800 inimigos', icon: '🔥', kind: 'kills', target: 800, rewardGold: 380, tier: 'epic' },
  { id: 'd_survive_180', title: 'Resistência: Sobreviva 03:00 em uma partida', icon: '⏳', kind: 'survive_sec', target: 180, rewardGold: 150, tier: 'common' },
  { id: 'd_survive_360', title: 'Guardião da Madrugada: Sobreviva 06:00', icon: '🌙', kind: 'survive_sec', target: 360, rewardGold: 270, tier: 'rare' },
  { id: 'd_boss_1', title: 'Sangue de Titã: Derrote 1 Chefe hoje', icon: '👹', kind: 'bosses', target: 1, rewardGold: 160, tier: 'common' },
  { id: 'd_boss_2', title: 'Caçador de Chefes: Derrote 2 Chefes hoje', icon: '👑', kind: 'bosses', target: 2, rewardGold: 265, tier: 'rare' },
  { id: 'd_boss_4', title: 'Flagelo Diário: Derrote 4 Chefes hoje', icon: '👑', kind: 'bosses', target: 4, rewardGold: 410, tier: 'epic' },
  { id: 'd_gold_150', title: 'Saqueador: Colete 150 de Ouro nas partidas', icon: '🪙', kind: 'gold', target: 150, rewardGold: 145, tier: 'common' },
  { id: 'd_gold_350', title: 'Tesouro Amaldiçoado: Colete 350 de Ouro', icon: '💰', kind: 'gold', target: 350, rewardGold: 260, tier: 'rare' },
  { id: 'd_level_10', title: 'Ascensão Arcana: Alcance o Nível 10', icon: '✨', kind: 'level', target: 10, rewardGold: 160, tier: 'common' },
  { id: 'd_level_18', title: 'Poder Desperto: Alcance o Nível 18', icon: '🌟', kind: 'level', target: 18, rewardGold: 340, tier: 'epic' },
  { id: 'd_evo_1', title: 'Alquimia Bélica: Evolua 1 arma hoje', icon: '⚡', kind: 'evos', target: 1, rewardGold: 230, tier: 'rare' },
  { id: 'd_evo_2', title: 'Forja Suprema: Evolua 2 armas hoje', icon: '⚡', kind: 'evos', target: 2, rewardGold: 390, tier: 'epic' },
  { id: 'd_combo_75', title: 'Ritmo Sombrio: Atinja combo 75x', icon: '🔥', kind: 'combo', target: 75, rewardGold: 155, tier: 'common' },
  { id: 'd_combo_180', title: 'Frenesi Carmesim: Atinja combo 180x', icon: '🔥', kind: 'combo', target: 180, rewardGold: 350, tier: 'epic' },
  { id: 'd_runs_2', title: 'Vigília Noturna: Conclua 2 caçadas hoje', icon: '🧭', kind: 'runs', target: 2, rewardGold: 175, tier: 'common' },
  { id: 'd_shrines_2', title: 'Devoto dos Altares: Ative 2 Altares em campo', icon: '🔥', kind: 'shrines', target: 2, rewardGold: 245, tier: 'rare' },
];

export const WEEKLY_BONUS_GOLD = 850;

export const WEEKLY_CHALLENGES_POOL: DailyChallengeDef[] = [
  { id: 'w_kills_2200', title: 'Cruzada Semanal: Abata 2.200 inimigos', icon: '💀', kind: 'kills', target: 2200, rewardGold: 520, tier: 'rare' },
  { id: 'w_boss_6', title: 'Caça aos Soberanos: Derrote 6 Chefes', icon: '👑', kind: 'bosses', target: 6, rewardGold: 560, tier: 'epic' },
  { id: 'w_gold_1400', title: 'Tesouro da Semana: Colete 1.400 Ouro', icon: '💰', kind: 'gold', target: 1400, rewardGold: 480, tier: 'rare' },
  { id: 'w_evo_4', title: 'Mestre Alquimista: Evolua 4 armas', icon: '⚡', kind: 'evos', target: 4, rewardGold: 580, tier: 'epic' },
  { id: 'w_runs_5', title: 'Expedição Contínua: Conclua 5 partidas', icon: '🧭', kind: 'runs', target: 5, rewardGold: 460, tier: 'common' },
  { id: 'w_combo_220', title: 'Tempestade da Semana: Atinja combo 220x', icon: '🔥', kind: 'combo', target: 220, rewardGold: 540, tier: 'epic' },
  { id: 'w_shrines_6', title: 'Guardião dos Altares: Ative 6 Altares', icon: '🔥', kind: 'shrines', target: 6, rewardGold: 500, tier: 'rare' },
  { id: 'w_level_24', title: 'Ascensão Semanal: Alcance o Nível 24', icon: '🌟', kind: 'level', target: 24, rewardGold: 520, tier: 'rare' },
];

export function getDailyChallengesForDate(dateKey: string, customIds?: string[]): DailyChallengeDef[] {
  if (customIds && customIds.length > 0) {
    const resolved = customIds
      .map((id) => DAILY_CHALLENGES_POOL.find((c) => c.id === id))
      .filter((c): c is DailyChallengeDef => Boolean(c));
    if (resolved.length === 3) return resolved;
  }

  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  const pool = [...DAILY_CHALLENGES_POOL];
  const picked: DailyChallengeDef[] = [];
  const usedKinds = new Set<string>();
  const desiredTiers: Array<'common' | 'rare' | 'epic'> = ['common', 'rare', 'epic'];

  for (let i = 0; i < 3 && pool.length > 0; i++) {
    const tier = desiredTiers[i];
    const tierAndKind = pool.filter((c) => c.tier === tier && !usedKinds.has(c.kind));
    const distinctCandidates = pool.filter((c) => !usedKinds.has(c.kind));
    const source = tierAndKind.length > 0 ? tierAndKind : distinctCandidates.length > 0 ? distinctCandidates : pool;
    const idx = (hash + i * 7) % source.length;
    const chosen = source[idx];
    picked.push(chosen);
    usedKinds.add(chosen.kind);
    const poolIdx = pool.findIndex((c) => c.id === chosen.id);
    if (poolIdx >= 0) pool.splice(poolIdx, 1);
  }
  return picked;
}

export function getWeeklyChallengesForWeek(weekKey: string): DailyChallengeDef[] {
  let hash = 0;
  for (let i = 0; i < weekKey.length; i++) {
    hash = (hash * 37 + weekKey.charCodeAt(i)) >>> 0;
  }
  const pool = [...WEEKLY_CHALLENGES_POOL];
  const picked: DailyChallengeDef[] = [];
  const usedKinds = new Set<string>();

  for (let i = 0; i < 3 && pool.length > 0; i++) {
    const distinct = pool.filter((c) => !usedKinds.has(c.kind));
    const source = distinct.length > 0 ? distinct : pool;
    const idx = (hash + i * 5) % source.length;
    const chosen = source[idx];
    picked.push(chosen);
    usedKinds.add(chosen.kind);
    const poolIdx = pool.findIndex((c) => c.id === chosen.id);
    if (poolIdx >= 0) pool.splice(poolIdx, 1);
  }
  return picked;
}

export const MAPS: MapDef[] = [
  {
    id: 'graveyard',
    name: 'Cemitério da Madrugada',
    icon: '🪦',
    subtitle: 'Ruínas antigas sob névoa sombria. Equilibrado.',
    atmosphere: 'Névoa prateada · Lanternas de ferro',
    hazardLabel: 'Santuário Espiritual (Fúria & +Especial)',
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
    atmosphere: 'Brasas ascendentes · Basalto incandescente',
    hazardLabel: 'Fissuras de Magma (Queimadura & Fúria)',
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
    atmosphere: 'Nevasca em camadas · Cristais de geada',
    hazardLabel: 'Zonas de Geada (Congela & Acelera Dash)',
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
    atmosphere: 'Esporos bioluminescentes · Passarelas podres',
    hazardLabel: 'Poças de Miasma (Veneno)',
    bgBase: '#0a1912',
    bgAlt: '#10241a',
    gridColor: 'rgba(74, 222, 128, 0.1)',
    accentColor: '#4ade80',
    goldMult: 1.15,
    xpMult: 1.3,
    enemyDmgMult: 1.08,
    enemySpeedMult: 1.04,
  },
  {
    id: 'cathedral',
    name: 'Catedral Carmesim',
    icon: '⛪',
    subtitle: '+25% XP • +20% Ouro • Vitrais e altares sagrados.',
    atmosphere: 'Feixes de vitral · Candelabros dourados',
    hazardLabel: 'Círculo Sagrado (Escudo & Dano)',
    bgBase: '#190c12',
    bgAlt: '#24111a',
    gridColor: 'rgba(225, 29, 72, 0.1)',
    accentColor: '#f43f5e',
    goldMult: 1.2,
    xpMult: 1.25,
    enemyDmgMult: 1.1,
    enemySpeedMult: 1.05,
  },
  {
    id: 'abyss',
    name: 'Abismo Astral',
    icon: '🌌',
    subtitle: '+35% XP • +30% Ouro • Desafio estelar extremo.',
    atmosphere: 'Nebulosa violeta · Estrelas à deriva',
    hazardLabel: 'Poço Gravitacional (Puxa Inimigos & XP)',
    bgBase: '#0b0818',
    bgAlt: '#150f2b',
    gridColor: 'rgba(192, 132, 252, 0.11)',
    accentColor: '#c084fc',
    goldMult: 1.3,
    xpMult: 1.35,
    enemyDmgMult: 1.15,
    enemySpeedMult: 1.1,
  },
  {
    id: 'desert',
    name: 'Dunas do Crepúsculo',
    icon: '🏜️',
    subtitle: '+30% Ouro • +15% XP • Redemoinhos que aceleram o Dash.',
    atmosphere: 'Areias douradas · Obeliscos antigos · Vento solar',
    hazardLabel: 'Redemoinho de Areia (Espiral & Dash Veloz)',
    bgBase: '#1b130a',
    bgAlt: '#261a0e',
    gridColor: 'rgba(245, 158, 11, 0.1)',
    accentColor: '#f59e0b',
    goldMult: 1.3,
    xpMult: 1.15,
    enemyDmgMult: 1.1,
    enemySpeedMult: 1.08,
  },
  {
    id: 'citadel',
    name: 'Cidadela do Relâmpago',
    icon: '⛈️',
    subtitle: '+40% XP • +35% Ouro • Pilares voltaicos carregam o Especial.',
    atmosphere: 'Aço tempestuoso · Bobinas arcanas · Chuva elétrica',
    hazardLabel: 'Espiral Voltaica (Choque & +Especial)',
    bgBase: '#0a1220',
    bgAlt: '#111e33',
    gridColor: 'rgba(56, 189, 248, 0.11)',
    accentColor: '#38bdf8',
    goldMult: 1.35,
    xpMult: 1.4,
    enemyDmgMult: 1.18,
    enemySpeedMult: 1.12,
  },
  {
    id: 'blood_forest',
    name: 'Floresta de Sangue',
    icon: '🩸',
    subtitle: '+30% Ouro • +25% XP • Altares florais drenam hordas e concedem Fúria.',
    atmosphere: 'Árvores carmesins · Pétalas rubi · Totens de osso',
    hazardLabel: 'Altar Floral Sanguíneo (Fúria, Cura & Dreno)',
    bgBase: '#19080e',
    bgAlt: '#260d16',
    gridColor: 'rgba(225, 29, 72, 0.11)',
    accentColor: '#e11d48',
    goldMult: 1.3,
    xpMult: 1.25,
    enemyDmgMult: 1.12,
    enemySpeedMult: 1.06,
  },
  {
    id: 'sunken_ruins',
    name: 'Ruínas Submersas',
    icon: '🔱',
    subtitle: '+40% XP • +20% Ouro • Correntes abissais lentificam hordas e aceleram Dash/Especial.',
    atmosphere: 'Corais fosforescentes · Lanternas submersas · Bolhas abissais',
    hazardLabel: 'Corrente Abissal (Lentidão, Dash & +Especial)',
    bgBase: '#07181c',
    bgAlt: '#0c252b',
    gridColor: 'rgba(20, 184, 166, 0.11)',
    accentColor: '#14b8a6',
    goldMult: 1.2,
    xpMult: 1.4,
    enemyDmgMult: 1.08,
    enemySpeedMult: 1.1,
  },
];

export const ACHIEVEMENTS: AchievementDef[] = [
  // Combat
  { id: 'ach_kills_100', title: 'Batismo de Sangue', description: 'Abata seus primeiros 100 inimigos.', icon: '🩸', category: 'combat', tier: 'bronze', kind: 'totalKills', target: 100, rewardGold: 120 },
  { id: 'ach_kills_250', title: 'Primeiro Banho de Sangue', description: 'Abata 250 inimigos no total.', icon: '🩸', category: 'combat', tier: 'bronze', kind: 'totalKills', target: 250, rewardGold: 180 },
  { id: 'ach_kills_1500', title: 'Lenda da Madrugada', description: 'Abata 1.500 inimigos acumulados.', icon: '💀', category: 'combat', tier: 'silver', kind: 'totalKills', target: 1500, rewardGold: 380 },
  { id: 'ach_kills_5000', title: 'Anjo do Extermínio', description: 'Abata 5.000 inimigos ao longo das caçadas.', icon: '⚔️', category: 'combat', tier: 'gold', kind: 'totalKills', target: 5000, rewardGold: 650 },
  { id: 'ach_kills_10000', title: 'Ceifador do Eclipse', description: 'Abata 10.000 inimigos acumulados.', icon: '💀', category: 'combat', tier: 'mythic', kind: 'totalKills', target: 10000, rewardGold: 1100 },
  { id: 'ach_boss_1', title: 'Primeiro Soberano', description: 'Derrote seu primeiro Chefe.', icon: '👹', category: 'combat', tier: 'bronze', kind: 'totalBosses', target: 1, rewardGold: 150 },
  { id: 'ach_boss_5', title: 'Caçador de Titãs', description: 'Derrote 5 Chefes nas expedições.', icon: '👑', category: 'combat', tier: 'silver', kind: 'totalBosses', target: 5, rewardGold: 340 },
  { id: 'ach_boss_15', title: 'Flagelo dos Soberanos', description: 'Derrote 15 Chefes no total.', icon: '👹', category: 'combat', tier: 'gold', kind: 'totalBosses', target: 15, rewardGold: 600 },
  { id: 'ach_boss_30', title: 'Carrasco Imortal', description: 'Derrote 30 Chefes no total.', icon: '👑', category: 'combat', tier: 'mythic', kind: 'totalBosses', target: 30, rewardGold: 1050 },
  { id: 'ach_combo_75', title: 'Ritmo Mortal', description: 'Atinja 75 abates em sequência.', icon: '🔥', category: 'combat', tier: 'bronze', kind: 'maxCombo', target: 75, rewardGold: 160 },
  { id: 'ach_combo_200', title: 'Combo Lendário', description: 'Atinja 200 abates em sequência.', icon: '🔥', category: 'combat', tier: 'silver', kind: 'maxCombo', target: 200, rewardGold: 340 },
  { id: 'ach_combo_400', title: 'Tempestade Incessante', description: 'Atinja 400 abates em sequência.', icon: '⚡', category: 'combat', tier: 'mythic', kind: 'maxCombo', target: 400, rewardGold: 780 },

  // Survival
  { id: 'ach_runs_5', title: 'Caçador Persistente', description: 'Conclua 5 expedições completas.', icon: '🧭', category: 'survival', tier: 'bronze', kind: 'totalRuns', target: 5, rewardGold: 180 },
  { id: 'ach_runs_20', title: 'Veterano do Crepúsculo', description: 'Conclua 20 expedições completas.', icon: '🛡️', category: 'survival', tier: 'gold', kind: 'totalRuns', target: 20, rewardGold: 520 },
  { id: 'ach_time_300', title: 'Guardião da Meia-Noite', description: 'Sobreviva por 05:00 em uma partida.', icon: '⏳', category: 'survival', tier: 'bronze', kind: 'maxElapsed', target: 300, rewardGold: 200 },
  { id: 'ach_time_600', title: 'Sobrevivente Supremo', description: 'Chegue a 10:00 em uma partida.', icon: '⏳', category: 'survival', tier: 'gold', kind: 'maxElapsed', target: 600, rewardGold: 500 },
  { id: 'ach_curse_300', title: 'Sem Medo da Morte', description: 'Sobreviva 05:00 sob efeito de Maldição.', icon: '☠️', category: 'survival', tier: 'gold', kind: 'curseSurvived', target: 300, rewardGold: 520 },
  { id: 'ach_level_25', title: 'Ascensão Arcana', description: 'Alcance o Nível 25 em uma caçada.', icon: '🌟', category: 'survival', tier: 'silver', kind: 'maxLevel', target: 25, rewardGold: 340 },
  { id: 'ach_level_40', title: 'Apoteose do Eclipse', description: 'Alcance o Nível 40 em uma caçada.', icon: '✨', category: 'survival', tier: 'mythic', kind: 'maxLevel', target: 40, rewardGold: 750 },

  // Arsenal
  { id: 'ach_evo_1', title: 'Primeira Evolução', description: 'Desperte sua primeira arma evoluída.', icon: '⚡', category: 'arsenal', tier: 'bronze', kind: 'totalEvos', target: 1, rewardGold: 150 },
  { id: 'ach_evo_3', title: 'Mestre da Forja', description: 'Evolua 3 armas no total.', icon: '⚡', category: 'arsenal', tier: 'bronze', kind: 'totalEvos', target: 3, rewardGold: 220 },
  { id: 'ach_evo_8', title: 'Arquimago da Forja', description: 'Evolua 8 armas no total.', icon: '✨', category: 'arsenal', tier: 'silver', kind: 'totalEvos', target: 8, rewardGold: 420 },
  { id: 'ach_evo_20', title: 'Ferreiro Imortal', description: 'Evolua 20 armas ao longo das partidas.', icon: '🔥', category: 'arsenal', tier: 'mythic', kind: 'totalEvos', target: 20, rewardGold: 850 },
  { id: 'ach_weapons_10', title: 'Colecionador de Relíquias', description: 'Desbloqueie 10 armas no arsenal.', icon: '🗡️', category: 'arsenal', tier: 'bronze', kind: 'unlockedWeapons', target: 10, rewardGold: 240 },
  { id: 'ach_weapons_20', title: 'Arsenal Lendário', description: 'Desbloqueie 20 armas no arsenal.', icon: '⚔️', category: 'arsenal', tier: 'gold', kind: 'unlockedWeapons', target: 20, rewardGold: 580 },
  { id: 'ach_chars_6', title: 'Irmandade da Noite', description: 'Recrute ou desbloqueie 6 caçadores.', icon: '🧙', category: 'arsenal', tier: 'silver', kind: 'unlockedChars', target: 6, rewardGold: 400 },
  { id: 'ach_chars_10', title: 'Legião do Crepúsculo', description: 'Recrute ou desbloqueie 10 caçadores.', icon: '🛡️', category: 'arsenal', tier: 'gold', kind: 'unlockedChars', target: 10, rewardGold: 720 },

  // Mastery
  { id: 'ach_gold_1000', title: 'Cofre Real', description: 'Acumule 1.000 de Ouro obtidos.', icon: '🪙', category: 'mastery', tier: 'bronze', kind: 'totalGold', target: 1000, rewardGold: 240 },
  { id: 'ach_gold_5000', title: 'Fortuna do Eclipse', description: 'Acumule 5.000 de Ouro obtidos.', icon: '💰', category: 'mastery', tier: 'gold', kind: 'totalGold', target: 5000, rewardGold: 620 },
  { id: 'ach_talents_6', title: 'Despertar Astral', description: 'Desbloqueie 6 nós na Árvore de Talentos.', icon: '✨', category: 'mastery', tier: 'silver', kind: 'unlockedTalents', target: 6, rewardGold: 360 },
  { id: 'ach_talents_18', title: 'Arquiteto das Constelações', description: 'Desbloqueie 18 nós na Árvore de Talentos.', icon: '🌌', category: 'mastery', tier: 'mythic', kind: 'unlockedTalents', target: 18, rewardGold: 900 },
  { id: 'ach_talents_25', title: 'Soberano Estelar', description: 'Desbloqueie 25 nós na Árvore de Talentos.', icon: '🌌', category: 'mastery', tier: 'mythic', kind: 'unlockedTalents', target: 25, rewardGold: 1300 },
];

export const HUNTER_RANKS: HunterRankDef[] = [
  { level: 1, title: 'Aprendiz da Madrugada', minAchievements: 0, goldBonusPct: 0, xpBonusPct: 0, damageBonusPct: 0, maxHpBonus: 0 },
  { level: 2, title: 'Sentinela do Crepúsculo', minAchievements: 3, goldBonusPct: 4, xpBonusPct: 0, damageBonusPct: 0, maxHpBonus: 0 },
  { level: 3, title: 'Caçador Juramentado', minAchievements: 7, goldBonusPct: 6, xpBonusPct: 4, damageBonusPct: 0, maxHpBonus: 0 },
  { level: 4, title: 'Veterano Sombrio', minAchievements: 12, goldBonusPct: 8, xpBonusPct: 6, damageBonusPct: 4, maxHpBonus: 0 },
  { level: 5, title: 'Inquisidor da Noite', minAchievements: 18, goldBonusPct: 10, xpBonusPct: 8, damageBonusPct: 6, maxHpBonus: 10 },
  { level: 6, title: 'Soberano do Crepúsculo', minAchievements: 24, goldBonusPct: 14, xpBonusPct: 10, damageBonusPct: 8, maxHpBonus: 20 },
  { level: 7, title: 'Lenda do Eclipse', minAchievements: 30, goldBonusPct: 18, xpBonusPct: 14, damageBonusPct: 12, maxHpBonus: 30 },
];

export function getHunterRankProgress(claimedCount: number): {
  current: HunterRankDef;
  next: HunterRankDef | null;
  pct: number;
} {
  let current = HUNTER_RANKS[0];
  let next: HunterRankDef | null = HUNTER_RANKS[1] ?? null;
  for (let i = 0; i < HUNTER_RANKS.length; i++) {
    if (claimedCount >= HUNTER_RANKS[i].minAchievements) {
      current = HUNTER_RANKS[i];
      next = HUNTER_RANKS[i + 1] ?? null;
    }
  }
  if (!next) return { current, next: null, pct: 100 };
  const span = Math.max(1, next.minAchievements - current.minAchievements);
  const done = Math.max(0, claimedCount - current.minAchievements);
  return { current, next, pct: Math.min(100, Math.round((done / span) * 100)) };
}

export const AURA_SKINS: AuraSkinDef[] = [
  { id: 'default', name: 'Padrão do Herói', color: '#a855f7', cost: 0, description: 'Visual clássico sem anel elemental extra.' },
  { id: 'crimson', name: 'Aura Carmesim', color: '#f43f5e', secondaryColor: '#fda4af', cost: 160, description: 'Anel sanguíneo pulsante dos caçadores de vampiros.' },
  { id: 'gold', name: 'Aura Solar', color: '#fbbf24', secondaryColor: '#fef08a', cost: 220, description: 'Resplendor dourado da Ordem da Aurora.' },
  { id: 'spectral', name: 'Aura Espectral', color: '#22d3ee', secondaryColor: '#bae6fd', cost: 220, description: 'Chama ectoplásmica azul-ciano das almas.' },
  { id: 'emerald', name: 'Aura Esmeralda', color: '#10b981', secondaryColor: '#86efac', cost: 260, description: 'Energia ancestral viva das profundezas.' },
  { id: 'void', name: 'Aura do Vazio', color: '#c084fc', secondaryColor: '#e879f9', cost: 320, description: 'Vórtice púrpura dimensional do abismo.' },
  { id: 'frost_crown', name: 'Coroa Glacial', color: '#7dd3fc', secondaryColor: '#ffffff', cost: 340, description: 'Hexágono cristalino giratório com 6 vértices de gelo.' },
  { id: 'phantom_rose', name: 'Rosa Espectral', color: '#f472b6', secondaryColor: '#e11d48', cost: 360, description: 'Pétalas rubi-magenta orbitando em dupla espiral.' },
  { id: 'celestial', name: 'Aura Celestial', color: '#e0f2fe', secondaryColor: '#fde047', cost: 420, description: 'Halo astral radiante com estrelas de 4 pontas orbitais.' },
  { id: 'eclipse', name: 'Eclipse Solar', color: '#f97316', secondaryColor: '#fde047', cost: 480, description: 'Anel de obsidiana envolvido por uma corona solar flamejante.' },
];

export const TRAIL_SKINS: Array<{
  id:
    | 'none'
    | 'embers'
    | 'frost'
    | 'void_mist'
    | 'golden_sparks'
    | 'blood_steps'
    | 'lightning_arc'
    | 'shadow_smoke'
    | 'sakura_petals';
  name: string;
  color: string;
  secondaryColor?: string;
  cost: number;
  description: string;
}> = [
  { id: 'none', name: 'Sem Rastro', color: '#94a3b8', cost: 0, description: 'Passos discretos sem partículas extras.' },
  { id: 'embers', name: 'Brasas Infernais', color: '#f97316', secondaryColor: '#fde047', cost: 140, description: 'Fagulhas incandescentes a cada passo do caçador.' },
  { id: 'frost', name: 'Geada Cristalina', color: '#38bdf8', secondaryColor: '#e0f2fe', cost: 160, description: 'Cristais de gelo cintilantes pelo caminho.' },
  { id: 'void_mist', name: 'Névoa do Vazio', color: '#a855f7', secondaryColor: '#e879f9', cost: 200, description: 'Fumaça arcana púrpura que se dissipa no ar.' },
  { id: 'shadow_smoke', name: 'Fumaça Sombria', color: '#64748b', secondaryColor: '#a855f7', cost: 210, description: 'Fumaça noturna densa com centelhas espectrais.' },
  { id: 'blood_steps', name: 'Passos Carmesim', color: '#f43f5e', secondaryColor: '#9f1239', cost: 220, description: 'Rastro rubi sombrio dos senhores da noite.' },
  { id: 'golden_sparks', name: 'Poeira Dourada', color: '#fbbf24', secondaryColor: '#fef9c3', cost: 240, description: 'Centelhas reais de ouro puro sob seus pés.' },
  { id: 'lightning_arc', name: 'Centelhas de Raio', color: '#38bdf8', secondaryColor: '#fde047', cost: 260, description: 'Faíscas elétricas azul-douradas estalando ao correr.' },
  { id: 'sakura_petals', name: 'Pétalas Carmesim', color: '#fb7185', secondaryColor: '#fbcfe8', cost: 280, description: 'Pétalas rosadas e rubis flutuando atrás do herói.' },
];

export const DAMAGE_STYLES: Array<{
  id: 'classic' | 'neon' | 'gold_royal' | 'crimson_crit' | 'frostbite' | 'emerald_venom' | 'eclipse_flame';
  name: string;
  normalColor: string;
  heavyColor: string;
  critColor: string;
  cost: number;
  description: string;
}> = [
  { id: 'classic', name: 'Clássico da Noite', normalColor: '#ffffff', heavyColor: '#fbbf24', critColor: '#fde047', cost: 0, description: 'Números brancos com críticos dourados tradicionais.' },
  { id: 'neon', name: 'Neon Arcano', normalColor: '#67e8f9', heavyColor: '#c084fc', critColor: '#f0abfc', cost: 150, description: 'Brilho ciano elétrico e críticos magenta.' },
  { id: 'frostbite', name: 'Geada Glacial', normalColor: '#e0f2fe', heavyColor: '#38bdf8', critColor: '#ffffff', cost: 160, description: 'Tons árticos cristalinos com críticos branco-gelo.' },
  { id: 'emerald_venom', name: 'Veneno Alquímico', normalColor: '#dcfce7', heavyColor: '#4ade80', critColor: '#bef264', cost: 170, description: 'Tipografia alquímica esmeralda com críticos ácido-lima.' },
  { id: 'gold_royal', name: 'Ouro Real', normalColor: '#fef08a', heavyColor: '#f59e0b', critColor: '#ffffff', cost: 180, description: 'Tipografia dourada reluzente com críticos brancos.' },
  { id: 'crimson_crit', name: 'Fúria Sanguínea', normalColor: '#fda4af', heavyColor: '#fb7185', critColor: '#ef4444', cost: 180, description: 'Tons rubi agressivos com críticos escarlates.' },
  { id: 'eclipse_flame', name: 'Chama do Eclipse', normalColor: '#fed7aa', heavyColor: '#f97316', critColor: '#fde047', cost: 220, description: 'Gradiente solar-vulcânico com críticos incandescentes.' },
];

export const DASH_STYLES: Array<{
  id: 'classic' | 'crimson_blink' | 'thunder_step' | 'shadow_clone' | 'solar_flare' | 'glacial_slide';
  name: string;
  color: string;
  secondaryColor: string;
  cost: number;
  description: string;
}> = [
  { id: 'classic', name: 'Brisa Espectral', color: '#38bdf8', secondaryColor: '#bae6fd', cost: 0, description: 'Rastro azul-celeste clássico durante o Dash.' },
  { id: 'crimson_blink', name: 'Passo Vampírico', color: '#f43f5e', secondaryColor: '#9f1239', cost: 180, description: 'Esquiva em névoa carmesim com explosão rubi.' },
  { id: 'glacial_slide', name: 'Deslize Glacial', color: '#7dd3fc', secondaryColor: '#ffffff', cost: 200, description: 'Impulso congelante com cristais brancos no rastro.' },
  { id: 'shadow_clone', name: 'Sombra do Abismo', color: '#a855f7', secondaryColor: '#e879f9', cost: 220, description: 'Fenda púrpura dimensional com partículas arcanas.' },
  { id: 'thunder_step', name: 'Salto do Trovão', color: '#fde047', secondaryColor: '#38bdf8', cost: 240, description: 'Invoca um estalo elétrico dourado ao acionar o Dash.' },
  { id: 'solar_flare', name: 'Clarão Solar', color: '#f97316', secondaryColor: '#fef08a', cost: 240, description: 'Impulso flamejante com onda solar e brasas.' },
];

export const KILL_EFFECTS: Array<{
  id: 'classic' | 'soul_burst' | 'crimson_mist' | 'golden_shatter' | 'void_implosion' | 'solar_ash';
  name: string;
  color: string;
  secondaryColor: string;
  cost: number;
  description: string;
}> = [
  { id: 'classic', name: 'Impacto Clássico', color: '#94a3b8', secondaryColor: '#e2e8f0', cost: 0, description: 'Efeito padrão ao derrotar inimigos.' },
  { id: 'soul_burst', name: 'Almas Ascendentes', color: '#38bdf8', secondaryColor: '#e0f2fe', cost: 200, description: 'Libera centelhas espectrais azuladas em cada abate.' },
  { id: 'crimson_mist', name: 'Névoa Carmesim', color: '#e11d48', secondaryColor: '#fda4af', cost: 220, description: 'Estouro de névoa rubi intensa ao abater hordas.' },
  { id: 'solar_ash', name: 'Cinzas Solares', color: '#f97316', secondaryColor: '#fde047', cost: 250, description: 'Brasas flamejantes sobem dos inimigos abatidos.' },
  { id: 'golden_shatter', name: 'Estilhaço de Ouro', color: '#fbbf24', secondaryColor: '#fef9c3', cost: 260, description: 'Fragmentos dourados cintilam em cada vitória.' },
  { id: 'void_implosion', name: 'Implosão do Vazio', color: '#c084fc', secondaryColor: '#e879f9', cost: 280, description: 'Fagulhas púrpuras dimensionais nos abates.' },
];

export const HERO_ACCESSORIES: Array<{
  id: 'none' | 'royal_crown' | 'angel_halo' | 'demon_horns' | 'frost_tiara' | 'eclipse_wings' | 'void_mantle';
  name: string;
  color: string;
  secondaryColor: string;
  cost: number;
  slot: 'head' | 'back';
  description: string;
}> = [
  { id: 'none', name: 'Sem Adorno', color: '#94a3b8', secondaryColor: '#cbd5e1', cost: 0, slot: 'head', description: 'Silhueta original do caçador sem adornos extras.' },
  { id: 'royal_crown', name: 'Coroa da Aurora', color: '#fbbf24', secondaryColor: '#ef4444', cost: 220, slot: 'head', description: 'Coroa dourada real com gema rubi flutuando sobre o elmo.' },
  { id: 'angel_halo', name: 'Auréola Astral', color: '#fde047', secondaryColor: '#e0f2fe', cost: 260, slot: 'head', description: 'Anel celeste luminoso levitando acima do herói.' },
  { id: 'demon_horns', name: 'Chifres Carmesim', color: '#f43f5e', secondaryColor: '#4c0519', cost: 280, slot: 'head', description: 'Chifres rubis curvados com brilho sombrio noturno.' },
  { id: 'frost_tiara', name: 'Diadema Glacial', color: '#7dd3fc', secondaryColor: '#ffffff', cost: 300, slot: 'head', description: 'Cristais de gelo cintilantes coroando o caçador.' },
  { id: 'eclipse_wings', name: 'Asas do Eclipse', color: '#f97316', secondaryColor: '#fde047', cost: 380, slot: 'back', description: 'Asas flamejantes de obsidiana batendo atrás do herói.' },
  { id: 'void_mantle', name: 'Manto do Vazio', color: '#a855f7', secondaryColor: '#e879f9', cost: 400, slot: 'back', description: 'Manto dimensional com orbes arcanos atrás dos ombros.' },
];

export const CURSES: CurseDef[] = [
  { id: 'frenzy', name: 'Horda Frenética', icon: '🔥', description: '+40% inimigos • +30% Ouro' },
  { id: 'glass', name: 'Canhão de Vidro', icon: '💎', description: '+45% Dano • -35% HP Máx' },
  { id: 'no_heal', name: 'Sem Misericórdia', icon: '🩸', description: 'Sem cura • +25% XP' },
  { id: 'titan_foes', name: 'Inimigos Titânicos', icon: '🗿', description: 'Inimigos +35% HP • +35% Ouro' },
  { id: 'swift_night', name: 'Noite Veloz', icon: '🌪️', description: 'Inimigos +22% Velocidade • +30% XP' },
  { id: 'blood_tithe', name: 'Dízimo Sombrio', icon: '☠️', description: 'Inimigos +30% Dano • +40% Ouro e +20% XP' },
];

export const ARCANAS: ArcanaDef[] = [
  { id: 'multishot', name: 'Arcano da Multidão', icon: '🃏', description: '+1 projétil extra em armas de disparo' },
  { id: 'cataclysm', name: 'Arcano do Cataclismo', icon: '💥', description: '+28% Área & Dano de Explosão' },
  { id: 'harvest', name: 'Arcano da Colheita', icon: '🩸', description: 'A cada 30 abates: +8 HP e +10 Ouro' },
  { id: 'wind_fury', name: 'Arcano do Vento', icon: '⚡', description: 'Converte velocidade extra em +25% Dano' },
  { id: 'vampiric_frenzy', name: 'Arcano do Sangue', icon: '🦇', description: '+6% Roubo de Vida e +20% Dano Crítico' },
  { id: 'chrono_echo', name: 'Arcano do Tempo', icon: '⏳', description: '-14% Recarga das armas e +20% Duração' },
  { id: 'midas_touch', name: 'Arcano de Midas', icon: '👑', description: '+35% Ouro, +20% XP e começa com +100 Ouro' },
  { id: 'titan_aegis', name: 'Arcano do Titã', icon: '🛡️', description: '+45 HP Máx, +3 Armadura e +35 Escudo Inicial' },
];

export const HERO_MASTERY_MAX_LEVEL = 15;

export function getHeroMasteryLevel(xp: number): number {
  let lvl = 1;
  let remaining = Math.max(0, Math.floor(xp));
  while (lvl < HERO_MASTERY_MAX_LEVEL) {
    const req = 180 + (lvl - 1) * 140;
    if (remaining < req) break;
    remaining -= req;
    lvl++;
  }
  return lvl;
}

export function getHeroMasteryProgress(xp: number): {
  level: number;
  currentXp: number;
  nextXp: number;
  pct: number;
  damageBonusPct: number;
  maxHpBonus: number;
  goldXpBonusPct: number;
  cooldownReductionPct: number;
  critBonusPct: number;
} {
  let level = 1;
  let remaining = Math.max(0, Math.floor(xp));
  let req = 180;
  while (level < HERO_MASTERY_MAX_LEVEL) {
    req = 180 + (level - 1) * 140;
    if (remaining < req) break;
    remaining -= req;
    level++;
  }
  const isMax = level >= HERO_MASTERY_MAX_LEVEL;
  const ranks = level - 1;
  return {
    level,
    currentXp: isMax ? req : remaining,
    nextXp: req,
    pct: isMax ? 100 : Math.min(100, Math.round((remaining / req) * 100)),
    damageBonusPct: ranks * 2 + (level >= 15 ? 4 : 0),
    maxHpBonus: ranks * 4 + (level >= 15 ? 10 : 0),
    goldXpBonusPct: ranks * 2 + (level >= 15 ? 5 : 0),
    cooldownReductionPct: level >= 15 ? 8 : level >= 5 ? 4 : 0,
    critBonusPct: level >= 15 ? 8 : level >= 10 ? 4 : 0,
  };
}


