import { WeaponDef, WeaponId, WeaponStats } from './types';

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
        return { damage: 168, cooldown: 0.62, range: 245, bothSides: true };
      }
      return {
        damage: 24 + lvl * 8 + (lvl >= 8 ? 16 : 0),
        cooldown: Math.max(0.52, 1.18 - (lvl >= 4 ? 0.18 : 0) - (lvl >= 7 ? 0.18 : 0)),
        range: 140 + (lvl >= 3 ? 25 : 0) + (lvl >= 6 ? 30 : 0),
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
        return { damage: 70, cooldown: 0.21, count: 4, speed: 640, pierce: 5 };
      }
      let count = 1;
      if (lvl >= 2) count++;
      if (lvl >= 4) count++;
      if (lvl >= 6) count++;
      if (lvl >= 8) count++;
      return {
        damage: 18 + lvl * 5,
        cooldown: Math.max(0.38, 1.0 - (lvl >= 3 ? 0.2 : 0) - (lvl >= 7 ? 0.15 : 0)),
        count,
        speed: 455 + lvl * 15,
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
        return { damage: 80, count: 8, radius: 124, rotSpeed: 5.4 };
      }
      let count = 2;
      if (lvl >= 2) count++;
      if (lvl >= 4) count++;
      if (lvl >= 6) count++;
      if (lvl >= 8) count++;
      return {
        damage: 16 + lvl * 5,
        count,
        radius: 80 + (lvl >= 7 ? 26 : 0),
        rotSpeed: 2.75 + (lvl >= 3 ? 0.8 : 0) + lvl * 0.12,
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
        return { damage: 148, cooldown: 1.0, count: 8, pierce: 99, speed: 360 };
      }
      let count = 1;
      if (lvl >= 2) count++;
      if (lvl >= 5) count++;
      if (lvl >= 8) count++;
      return {
        damage: 32 + lvl * 9,
        cooldown: Math.max(0.82, 1.62 - (lvl >= 6 ? 0.35 : 0)),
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
        return { damage: 120, cooldown: 0.95, count: 6, pierce: 8, speed: 360, aoeRadius: 165 };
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
        aoeRadius: 92 + (lvl >= 3 ? 22 : 0) + (lvl >= 6 ? 22 : 0),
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
    unlockCost: 240,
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
    unlockCost: 240,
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
    unlockCost: 300,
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
    unlockCost: 240,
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
    unlockCost: 240,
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
  thermo_orb: {
    id: 'thermo_orb',
    name: 'Orbe Termo-Arcano',
    icon: '⚛️',
    maxLevel: 8,
    fusionOnly: true,
    unlockHint: 'Fusão: Fúria do Inferno (★) + Zero Absoluto (★)',
    description: 'Fusão secreta que dispara esferas de fogo e gelo com explosão congelante.',
    evolution: {
      name: 'Orbe Termo-Arcano',
      icon: '⚛️',
      passive: 'tome',
      description: 'Esferas colossais de plasma glacial que detonam e congelam hordas.',
    },
    levelDesc: ['Fusão Suprema de Fogo e Gelo.'],
    getStats() {
      return { damage: 155, cooldown: 0.65, count: 4, speed: 470, pierce: 4, aoeRadius: 105 };
    },
  },
  crimson_reap: {
    id: 'crimson_reap',
    name: 'Ceifa Carmesim',
    icon: '🩸',
    maxLevel: 8,
    fusionOnly: true,
    unlockHint: 'Fusão: Lâmina Sanguinária (★) + Lua Sangrenta (★)',
    description: 'Fusão secreta que lança ondas crescentes carmesim em todas as direções.',
    evolution: {
      name: 'Ceifa Carmesim',
      icon: '🩸',
      passive: 'gauntlet',
      description: 'Ondas de foice vampíricas que perfuram hordas inteiras.',
    },
    levelDesc: ['Fusão Suprema de Chicote e Foice.'],
    getStats() {
      return { damage: 145, cooldown: 0.58, count: 4, speed: 490, pierce: 8 };
    },
  },
  soul_chain: {
    id: 'soul_chain',
    name: 'Corrente de Almas',
    icon: '⛓️',
    maxLevel: 8,
    description: 'Dispara correntes espectrais que saltam entre múltiplos inimigos próximos.',
    unlockCost: 240,
    unlockHint: 'Compre na Loja por 220 Ouro',
    evolution: {
      name: 'Corrente do Abismo',
      icon: '🕸️',
      passive: 'magnet',
      description: 'Cadeias abissais que saltam por até 6 alvos e causam dano crítico em massa.',
    },
    levelDesc: [
      'Salta para até 3 inimigos próximos.',
      '+25% dano.',
      '+1 salto na corrente.',
      '-15% recarga.',
      '+35% dano.',
      '+1 salto na corrente.',
      '+30% alcance de salto.',
      'Dano máximo — pronto para evoluir.',
    ],
    getStats(lvl, evolved = false) {
      if (evolved) {
        return { damage: 105, cooldown: 0.72, count: 6, range: 230 };
      }
      return {
        damage: 24 + lvl * 8,
        cooldown: Math.max(0.8, 1.45 - (lvl >= 4 ? 0.22 : 0)),
        count: 3 + (lvl >= 3 ? 1 : 0) + (lvl >= 6 ? 1 : 0),
        range: 155 + (lvl >= 7 ? 45 : 0),
      };
    },
  },
  mirror_blade: {
    id: 'mirror_blade',
    name: 'Espelho Arcano',
    icon: '🪞',
    maxLevel: 8,
    description: 'Invoca lâminas espectrais teleguiadas que caçam os monstros mais próximos.',
    unlockCost: 300,
    unlockHint: 'Compre na Loja por 250 Ouro',
    evolution: {
      name: 'Dança das Mil Lâminas',
      icon: '✨',
      passive: 'tome',
      description: 'Enxame contínuo de espadas arcanas perfurantes que perseguem toda a tela.',
    },
    levelDesc: [
      'Invoca 1 lâmina teleguiada.',
      '+1 lâmina adicional.',
      '+30% dano.',
      '-15% recarga.',
      '+1 lâmina adicional.',
      '+2 perfuração.',
      '+35% dano.',
      'Dano máximo — pronto para evoluir.',
    ],
    getStats(lvl, evolved = false) {
      if (evolved) {
        return { damage: 82, cooldown: 0.38, count: 5, speed: 560, pierce: 5 };
      }
      let count = 1;
      if (lvl >= 2) count++;
      if (lvl >= 5) count++;
      return {
        damage: 20 + lvl * 7,
        cooldown: Math.max(0.5, 1.05 - (lvl >= 4 ? 0.16 : 0)),
        count,
        speed: 450 + lvl * 12,
        pierce: 1 + (lvl >= 6 ? 2 : 0),
      };
    },
  },
  eclipse_nova: {
    id: 'eclipse_nova',
    name: 'Eclipse Astral',
    icon: '🌑',
    maxLevel: 8,
    fusionOnly: true,
    unlockHint: 'Fusão: Solstício Eterno (★) + Trovão Celestial (★)',
    description: 'Fusão secreta que cria um eclipse gravitacional que vaporiza inimigos em área.',
    evolution: {
      name: 'Eclipse Astral',
      icon: '🌑',
      passive: 'area',
      description: 'Singularidade solar-elétrica que pulveriza a horda ao redor.',
    },
    levelDesc: ['Fusão Suprema de Totem e Trovão.'],
    getStats() {
      return { damage: 175, cooldown: 0.78, count: 3, aoeRadius: 145 };
    },
  },
  chakram: {
    id: 'chakram',
    name: 'Chakram Solar',
    icon: '🛞',
    maxLevel: 8,
    description: 'Lança discos solares giratórios que ricocheteiam entre inimigos próximos.',
    evolution: {
      name: 'Disco de Hélio',
      icon: '🌞',
      passive: 'boots',
      description: 'Discos incandescentes ultra-velozes que ricocheteiam até 7 vezes.',
    },
    levelDesc: [
      'Dispara 1 Chakram com 3 ricochetes.',
      '+25% dano.',
      '+1 Chakram adicional.',
      '+2 ricochetes.',
      '-15% recarga.',
      '+30% dano.',
      '+1 Chakram adicional.',
      'Dano máximo — pronto para evoluir.',
    ],
    getStats(lvl, evolved = false) {
      if (evolved) {
        return { damage: 92, cooldown: 0.52, count: 4, speed: 540, pierce: 7 };
      }
      let count = 1;
      if (lvl >= 3) count++;
      if (lvl >= 7) count++;
      return {
        damage: 22 + lvl * 8,
        cooldown: Math.max(0.65, 1.15 - (lvl >= 5 ? 0.18 : 0)),
        count,
        speed: 440 + lvl * 12,
        pierce: 3 + (lvl >= 4 ? 2 : 0),
      };
    },
  },
  soul_vortex: {
    id: 'soul_vortex',
    name: 'Vórtice de Almas',
    icon: '🌀',
    maxLevel: 8,
    fusionOnly: true,
    unlockHint: 'Fusão: Corrente do Abismo (★) + Dança das Mil Lâminas (★)',
    description: 'Fusão secreta que conjura lâminas teleguiadas com ricochete e correntes abissais em cadeia.',
    evolution: {
      name: 'Vórtice de Almas',
      icon: '🌀',
      passive: 'tome',
      description: 'Tempestade de lâminas espectrais e correntes que saltam por toda a horda.',
    },
    levelDesc: ['Fusão Suprema de Corrente de Almas e Espelho Arcano.'],
    getStats() {
      return { damage: 150, cooldown: 0.48, count: 5, speed: 540, pierce: 6, range: 220 };
    },
  },
  nova_pulse: {
    id: 'nova_pulse',
    name: 'Pulso Estelar',
    icon: '🌟',
    maxLevel: 8,
    unlockCost: 240,
    unlockHint: 'Compre na Loja por 240 Ouro',
    description: 'Libera ondas estelares ao redor do caçador que lançam fragmentos luminosos em cruz.',
    evolution: {
      name: 'Supernova Cósmica',
      icon: '✨',
      passive: 'area',
      description: 'Onda cósmica colossal que dispara 8 fragmentos estelares perfurantes em todas as direções.',
    },
    levelDesc: [
      'Onda estelar + 4 fragmentos luminosos.',
      '+25% dano da onda e fragmentos.',
      '+20% raio do pulso estelar.',
      '-15% tempo de recarga.',
      '+2 fragmentos luminosos.',
      '+30% dano base.',
      '+25% raio de explosão.',
      'Poder máximo — pronto para evoluir.',
    ],
    getStats(lvl, evolved = false) {
      if (evolved) {
        return { damage: 112, cooldown: 0.95, count: 8, speed: 460, pierce: 5, aoeRadius: 155 };
      }
      return {
        damage: 24 + lvl * 8,
        cooldown: Math.max(1.0, 1.75 - (lvl >= 4 ? 0.25 : 0)),
        count: 4 + (lvl >= 5 ? 2 : 0),
        speed: 410,
        pierce: 2 + (lvl >= 6 ? 1 : 0),
        aoeRadius: 92 + (lvl >= 3 ? 20 : 0) + (lvl >= 7 ? 24 : 0),
      };
    },
  },
  blood_lance: {
    id: 'blood_lance',
    name: 'Lança Carmesim',
    icon: '🔱',
    maxLevel: 8,
    unlockCost: 300,
    unlockHint: 'Compre na Loja por 260 Ouro',
    description: 'Dispara lanças de sangue perfurantes mirando os inimigos mais fortes e drenando vitalidade.',
    evolution: {
      name: 'Empalador Eterno',
      icon: '🩸',
      passive: 'vampirism',
      description: 'Três lanças carmesim gigantes com alta perfuração que regeneram vida ao acertar.',
    },
    levelDesc: [
      'Dispara 1 lança perfurante no inimigo mais forte.',
      '+25% dano.',
      '+2 perfuração.',
      '-16% tempo de recarga.',
      '+1 lança adicional.',
      '+35% dano base.',
      '+2 perfuração e maior velocidade.',
      'Poder máximo — pronto para evoluir.',
    ],
    getStats(lvl, evolved = false) {
      if (evolved) {
        return { damage: 128, cooldown: 0.72, count: 3, speed: 680, pierce: 10 };
      }
      return {
        damage: 32 + lvl * 10,
        cooldown: Math.max(0.75, 1.35 - (lvl >= 4 ? 0.22 : 0)),
        count: 1 + (lvl >= 5 ? 1 : 0),
        speed: 580 + (lvl >= 7 ? 70 : 0),
        pierce: 4 + (lvl >= 3 ? 2 : 0) + (lvl >= 7 ? 2 : 0),
      };
    },
  },
  celestial_lance: {
    id: 'celestial_lance',
    name: 'Lança Supernova',
    icon: '🌠',
    maxLevel: 8,
    fusionOnly: true,
    unlockHint: 'Fusão: Supernova Cósmica (★) + Empalador Eterno (★)',
    description: 'Fusão secreta que dispara 4 lanças cósmicas explosivas mirando o inimigo mais forte e regenerando vida.',
    evolution: {
      name: 'Lança Supernova',
      icon: '🌠',
      passive: 'area',
      description: 'Lanças estelares colossais que explodem em ondas cósmicas e drenam vitalidade.',
    },
    levelDesc: ['Fusão Suprema de Pulso Estelar e Lança Carmesim.'],
    getStats() {
      return { damage: 175, cooldown: 0.62, count: 4, speed: 660, pierce: 10, aoeRadius: 115 };
    },
  },
  holy_sword: {
    id: 'holy_sword',
    name: 'Espada Sagrada',
    icon: '⚔️',
    maxLevel: 8,
    description: 'Desfere ondas cortantes douradas na direção do olhar que atravessam hordas.',
    evolution: {
      name: 'Excalibur Radiante',
      icon: '✨',
      passive: 'gauntlet',
      description: 'Ondas sagradas gigantes em ambas as direções com perfuração massiva.',
    },
    levelDesc: [
      'Dispara 1 onda cortante perfurante.',
      '+35% dano e +1 perfuração.',
      '+1 onda cortante adicional.',
      '-15% tempo de recarga.',
      'Ataca também para trás!',
      '+40% dano e projéteis maiores.',
      '+1 onda extra e +2 perfuração.',
      'Dano massivo e recarga mínima.',
    ],
    getStats(lvl, evolved = false) {
      if (evolved) {
        return { damage: 108, cooldown: 0.68, count: 4, speed: 520, pierce: 10, bothSides: true };
      }
      return {
        damage: 24 + lvl * 8,
        cooldown: Math.max(0.78, 1.35 - (lvl >= 4 ? 0.2 : 0) - (lvl >= 8 ? 0.15 : 0)),
        count: 1 + (lvl >= 3 ? 1 : 0) + (lvl >= 7 ? 1 : 0),
        speed: 440 + (lvl >= 6 ? 60 : 0),
        pierce: 3 + (lvl >= 2 ? 1 : 0) + (lvl >= 7 ? 2 : 0),
        bothSides: lvl >= 5,
      };
    },
  },
  void_orb: {
    id: 'void_orb',
    name: 'Orbe do Vazio',
    icon: '🟣',
    maxLevel: 8,
    unlockCost: 180,
    unlockHint: 'Disponível na Loja por 180 Ouro',
    description: 'Lança esferas gravitacionais lentas que detonam em explosões sombrias de área.',
    evolution: {
      name: 'Singularidade Abissal',
      icon: '🕳️',
      passive: 'area',
      description: 'Esferas colossais do vazio que atravessam inimigos e detonam em área massiva.',
    },
    levelDesc: [
      'Lança 1 orbe explosivo do vazio.',
      '+30% área de explosão.',
      '+1 orbe adicional.',
      '+35% dano.',
      '-15% recarga.',
      '+1 orbe extra.',
      '+40% dano e +25% área.',
      'Explosões devastadoras e recarga rápida.',
    ],
    getStats(lvl, evolved = false) {
      if (evolved) {
        return { damage: 132, cooldown: 0.95, count: 4, speed: 260, pierce: 4, aoeRadius: 120 };
      }
      return {
        damage: 28 + lvl * 9,
        cooldown: Math.max(1.05, 1.85 - (lvl >= 5 ? 0.25 : 0) - (lvl >= 8 ? 0.2 : 0)),
        count: 1 + (lvl >= 3 ? 1 : 0) + (lvl >= 6 ? 1 : 0),
        speed: 220,
        pierce: 1,
        aoeRadius: 68 + (lvl >= 2 ? 18 : 0) + (lvl >= 7 ? 20 : 0),
      };
    },
  },
  ember_fan: {
    id: 'ember_fan',
    name: 'Leque de Brasas',
    icon: '🔥',
    maxLevel: 8,
    description: 'Dispara um leque de centelhas flamejantes na direção do movimento.',
    evolution: {
      name: 'Tempestade Solar',
      icon: '☀️',
      passive: 'tome',
      description: 'Dispara 10 lanças solares em leque amplo com recarga ultrarrápida.',
    },
    levelDesc: [
      'Dispara 3 centelhas em leque.',
      '+1 centelha adicional.',
      '+30% dano.',
      '+1 perfuração.',
      '-15% recarga.',
      '+2 centelhas adicionais.',
      '+35% dano e velocidade.',
      'Rajada flamejante contínua.',
    ],
    getStats(lvl, evolved = false) {
      if (evolved) {
        return { damage: 52, cooldown: 0.45, count: 10, speed: 560, pierce: 4 };
      }
      return {
        damage: 13 + lvl * 4,
        cooldown: Math.max(0.6, 1.05 - (lvl >= 5 ? 0.16 : 0) - (lvl >= 8 ? 0.14 : 0)),
        count: 3 + (lvl >= 2 ? 1 : 0) + (lvl >= 6 ? 2 : 0),
        speed: 440 + (lvl >= 7 ? 70 : 0),
        pierce: 1 + (lvl >= 4 ? 1 : 0),
      };
    },
  },
  rune_turret: {
    id: 'rune_turret',
    name: 'Runa Sentinela',
    icon: '💠',
    maxLevel: 8,
    unlockCost: 240,
    unlockHint: 'Disponível na Loja por 200 Ouro',
    description: 'Dispara rajadas rápidas de dardos rúnicos teleguiados nos inimigos mais próximos.',
    evolution: {
      name: 'Obelisco Astral',
      icon: '🔷',
      passive: 'crown',
      description: 'Dispara rajadas contínuas de raios astrais perfurantes de alta velocidade.',
    },
    levelDesc: [
      'Dispara 2 dardos rúnicos.',
      '-15% recarga.',
      '+1 dardo adicional.',
      '+35% dano.',
      '+1 perfuração.',
      '+1 dardo adicional.',
      '+40% dano e velocidade.',
      'Saraivada rúnica implacável.',
    ],
    getStats(lvl, evolved = false) {
      if (evolved) {
        return { damage: 64, cooldown: 0.38, count: 6, speed: 620, pierce: 4 };
      }
      return {
        damage: 15 + lvl * 5,
        cooldown: Math.max(0.48, 0.95 - (lvl >= 2 ? 0.14 : 0) - (lvl >= 8 ? 0.15 : 0)),
        count: 2 + (lvl >= 3 ? 1 : 0) + (lvl >= 6 ? 1 : 0),
        speed: 490 + (lvl >= 7 ? 80 : 0),
        pierce: 1 + (lvl >= 5 ? 1 : 0),
      };
    },
  },
  phantom_claw: {
    id: 'phantom_claw',
    name: 'Garras Fantasmas',
    icon: '🐾',
    maxLevel: 8,
    unlockCost: 180,
    unlockHint: 'Disponível na Loja por 170 Ouro',
    description: 'Rasga inimigos próximos com garras espectrais rápidas ao redor do caçador.',
    evolution: {
      name: 'Dilaceração Espectral',
      icon: '🩸',
      passive: 'vampirism',
      description: 'Garras espectrais em 360° com alto dano e drenagem de vida.',
    },
    levelDesc: [
      'Golpeia em arco próximo.',
      '+35% dano.',
      '-15% recarga.',
      '+25% alcance das garras.',
      '+1 golpe extra.',
      '+40% dano.',
      '-15% recarga.',
      'Fúria espectral devastadora.',
    ],
    getStats(lvl, evolved = false) {
      if (evolved) {
        return { damage: 92, cooldown: 0.48, count: 4, range: 145 };
      }
      return {
        damage: 22 + lvl * 7,
        cooldown: Math.max(0.55, 1.0 - (lvl >= 3 ? 0.14 : 0) - (lvl >= 7 ? 0.14 : 0)),
        count: 1 + (lvl >= 5 ? 1 : 0) + (lvl >= 8 ? 1 : 0),
        range: 95 + (lvl >= 4 ? 25 : 0),
      };
    },
  },
  storm_javelin: {
    id: 'storm_javelin',
    name: 'Dardo Tempestuoso',
    icon: '⚡',
    maxLevel: 8,
    unlockCost: 240,
    unlockHint: 'Disponível na Loja por 220 Ouro',
    description: 'Arremessa dardos elétricos supersônicos que perfuram linhas inteiras de inimigos.',
    evolution: {
      name: 'Lança do Trovão',
      icon: '🌩️',
      passive: 'projectile_speed',
      description: 'Lanças de trovão ultravelozes que atravessam 12 inimigos e causam ondas de choque.',
    },
    levelDesc: [
      'Arremessa 1 dardo elétrico.',
      '+2 perfuração.',
      '+30% dano e velocidade.',
      '+1 dardo adicional.',
      '-15% recarga.',
      '+2 perfuração.',
      '+35% dano.',
      '+1 dardo e velocidade máxima.',
    ],
    getStats(lvl, evolved = false) {
      if (evolved) {
        return { damage: 118, cooldown: 0.62, count: 4, speed: 820, pierce: 12, aoeRadius: 56 };
      }
      return {
        damage: 26 + lvl * 8,
        cooldown: Math.max(0.7, 1.25 - (lvl >= 5 ? 0.18 : 0)),
        count: 1 + (lvl >= 4 ? 1 : 0) + (lvl >= 8 ? 1 : 0),
        speed: 620 + (lvl >= 3 ? 80 : 0) + (lvl >= 8 ? 80 : 0),
        pierce: 4 + (lvl >= 2 ? 2 : 0) + (lvl >= 6 ? 2 : 0),
      };
    },
  },
  lunar_disc: {
    id: 'lunar_disc',
    name: 'Disco Lunar',
    icon: '🌙',
    maxLevel: 8,
    unlockCost: 240,
    unlockHint: 'Disponível na Loja por 210 Ouro',
    description: 'Lança discos lunares giratórios que fazem curvas amplas atravessando inimigos.',
    evolution: {
      name: 'Eclipse Perpétuo',
      icon: '🌑',
      passive: 'duration',
      description: 'Discos lunares gigantes em espiral contínua com perfuração quase infinita.',
    },
    levelDesc: [
      'Lança 1 disco lunar.',
      '+2 perfuração.',
      '+1 disco adicional.',
      '+35% dano.',
      '-15% recarga.',
      '+1 disco adicional.',
      '+35% dano e área.',
      'Tempestade lunar implacável.',
    ],
    getStats(lvl, evolved = false) {
      if (evolved) {
        return { damage: 96, cooldown: 0.72, count: 5, speed: 420, pierce: 99 };
      }
      return {
        damage: 22 + lvl * 7,
        cooldown: Math.max(0.85, 1.45 - (lvl >= 5 ? 0.22 : 0)),
        count: 1 + (lvl >= 3 ? 1 : 0) + (lvl >= 6 ? 1 : 0),
        speed: 340 + (lvl >= 7 ? 50 : 0),
        pierce: 5 + (lvl >= 2 ? 2 : 0),
      };
    },
  },
  plague_flask: {
    id: 'plague_flask',
    name: 'Frasco da Praga',
    icon: '🧪',
    maxLevel: 8,
    unlockCost: 180,
    unlockHint: 'Disponível na Loja por 190 Ouro',
    description: 'Arremessa frascos alquímicos que estilhaçam em explosões corrosivas.',
    evolution: {
      name: 'Peste Carmesim',
      icon: '☣️',
      passive: 'crit_dmg',
      description: 'Frascos alquímicos letais com explosões amplas e alto potencial crítico.',
    },
    levelDesc: [
      'Arremessa 1 frasco corrosivo.',
      '+25% área de explosão.',
      '+1 frasco adicional.',
      '+35% dano.',
      '-15% recarga.',
      '+1 frasco adicional.',
      '+40% dano e +25% área.',
      'Bombardeio alquímico contínuo.',
    ],
    getStats(lvl, evolved = false) {
      if (evolved) {
        return { damage: 112, cooldown: 0.72, count: 5, speed: 380, pierce: 1, aoeRadius: 108 };
      }
      return {
        damage: 25 + lvl * 8,
        cooldown: Math.max(0.82, 1.45 - (lvl >= 5 ? 0.22 : 0)),
        count: 1 + (lvl >= 3 ? 1 : 0) + (lvl >= 6 ? 1 : 0),
        speed: 320,
        pierce: 1,
        aoeRadius: 62 + (lvl >= 2 ? 16 : 0) + (lvl >= 7 ? 18 : 0),
      };
    },
  },
  solar_eclipse: {
    id: 'solar_eclipse',
    name: 'Eclipse Solar',
    icon: '☀️',
    maxLevel: 8,
    fusionOnly: true,
    unlockHint: 'Fusão: Excalibur Radiante (★) + Tempestade Solar (★)',
    description: 'Fusão secreta que dispara ondas solares douradas em todas as direções.',
    evolution: {
      name: 'Eclipse Solar',
      icon: '☀️',
      passive: 'gauntlet',
      description: 'Rajadas solares colossais em 360° que incineram tudo no caminho.',
    },
    levelDesc: ['Fusão Suprema de Espada Sagrada e Leque de Brasas.'],
    getStats() {
      return { damage: 138, cooldown: 0.52, count: 8, speed: 560, pierce: 10 };
    },
  },
  abyssal_storm: {
    id: 'abyssal_storm',
    name: 'Tempestade Abissal',
    icon: '🌀',
    maxLevel: 8,
    fusionOnly: true,
    unlockHint: 'Fusão: Singularidade Abissal (★) + Lança do Trovão (★)',
    description: 'Fusão secreta que dispara lanças do vazio carregadas com raios explosivos.',
    evolution: {
      name: 'Tempestade Abissal',
      icon: '🌀',
      passive: 'area',
      description: 'Lanças abissais velozes que perfuram inimigos e detonam em tempestades gravitacionais.',
    },
    levelDesc: ['Fusão Suprema de Orbe do Vazio e Dardo Tempestuoso.'],
    getStats() {
      return { damage: 155, cooldown: 0.58, count: 5, speed: 680, pierce: 8, aoeRadius: 105 };
    },
  },
  grimoire_beam: {
    id: 'grimoire_beam',
    name: 'Tomo Carmesim',
    icon: '📕',
    maxLevel: 8,
    description: 'Dispara um feixe laser arcano instantâneo que atravessa toda a tela incinerando fileiras.',
    evolution: {
      name: 'Olho da Perdição',
      icon: '👁️',
      passive: 'echo_crystal',
      description: 'Projeta 4 feixes carmesins-dourados em cruz giratória que varrem hordas inteiras.',
    },
    levelDesc: [
      'Dispara 1 feixe perfurante contínuo.',
      '+30% dano do feixe.',
      '+25% largura do feixe.',
      '-16% tempo de recarga.',
      'Dispara também um feixe oposto!',
      '+35% dano do feixe.',
      '-15% recarga e +20% largura.',
      'Feixe supremo pronto para evoluir.',
    ],
    getStats(lvl, evolved = false) {
      if (evolved) {
        return { damage: 128, cooldown: 0.85, count: 4, range: 520, aoeRadius: 34 };
      }
      return {
        damage: 28 + lvl * 10,
        cooldown: Math.max(0.95, 1.85 - (lvl >= 4 ? 0.3 : 0) - (lvl >= 7 ? 0.25 : 0)),
        count: lvl >= 5 ? 2 : 1,
        range: 460 + lvl * 12,
        aoeRadius: 20 + (lvl >= 3 ? 6 : 0) + (lvl >= 7 ? 5 : 0),
      };
    },
  },
  sawblade: {
    id: 'sawblade',
    name: 'Serra do Carrasco',
    icon: '⚙️',
    maxLevel: 8,
    description: 'Lança serras pesadas que ricocheteiam pelas bordas da tela dilacerando tudo no caminho.',
    evolution: {
      name: 'Moedor Sanguinário',
      icon: '🩸',
      passive: 'berserk_totem',
      description: '5 serras gigantes ensanguentadas que ricocheteiam em alta velocidade e drenam vitalidade.',
    },
    levelDesc: [
      'Lança 1 serra que ricocheteia na tela.',
      '+1 serra adicional.',
      '+30% dano e maior velocidade.',
      '+1.2s de duração dos ricochetes.',
      '+1 serra adicional.',
      '-16% tempo de recarga.',
      '+40% dano das lâminas.',
      'Chuva de 4 serras implacáveis.',
    ],
    getStats(lvl, evolved = false) {
      if (evolved) {
        return { damage: 98, cooldown: 1.05, count: 5, speed: 520, pierce: 99 };
      }
      return {
        damage: 22 + lvl * 8,
        cooldown: Math.max(1.15, 1.95 - (lvl >= 6 ? 0.32 : 0)),
        count: 1 + (lvl >= 2 ? 1 : 0) + (lvl >= 5 ? 1 : 0) + (lvl >= 8 ? 1 : 0),
        speed: 370 + (lvl >= 3 ? 55 : 0),
        pierce: 99,
      };
    },
  },
  gravity_bell: {
    id: 'gravity_bell',
    name: 'Sino das Almas',
    icon: '🔔',
    maxLevel: 8,
    unlockCost: 240,
    unlockHint: 'Disponível na Loja por 210 Ouro',
    description: 'Badala um sino espectral que atrai inimigos ao centro e detona em ondas sônicas.',
    evolution: {
      name: 'Réquiem Abissal',
      icon: '🔮',
      passive: 'soul_lantern',
      description: 'Vórtices sônicos duplos que puxam multidões inteiras e detonam com energia abissal.',
    },
    levelDesc: [
      'Invoca 1 badalada gravitacional.',
      '+25% raio de atração e explosão.',
      '+35% dano sônico.',
      '-15% recarga.',
      '+1 sino invocado simultaneamente.',
      '+35% dano e maior puxão.',
      '-15% recarga e +25% área.',
      'Ressonância máxima pronta para evoluir.',
    ],
    getStats(lvl, evolved = false) {
      if (evolved) {
        return { damage: 135, cooldown: 1.05, count: 3, aoeRadius: 155 };
      }
      return {
        damage: 30 + lvl * 10,
        cooldown: Math.max(1.1, 2.0 - (lvl >= 4 ? 0.3 : 0) - (lvl >= 7 ? 0.25 : 0)),
        count: 1 + (lvl >= 5 ? 1 : 0),
        aoeRadius: 88 + (lvl >= 2 ? 22 : 0) + (lvl >= 7 ? 24 : 0),
      };
    },
  },
  prism_turret: {
    id: 'prism_turret',
    name: 'Prisma Astral',
    icon: '💠',
    maxLevel: 8,
    unlockCost: 240,
    unlockHint: 'Disponível na Loja por 230 Ouro',
    description: 'Dispara cristais prismáticos que se estilhaçam em 4 feixes estelares ao atingir um alvo.',
    evolution: {
      name: 'Caleidoscópio Estelar',
      icon: '🌈',
      passive: 'echo_crystal',
      description: 'Rajada de prismas cósmicos que explodem em 6 fragmentos arco-íris perfurantes.',
    },
    levelDesc: [
      'Dispara 1 prisma que estilhaça em 4 feixes.',
      '+30% dano dos fragmentos.',
      '+1 prisma adicional.',
      '-16% tempo de recarga.',
      '+2 perfuração nos fragmentos.',
      '+1 prisma adicional.',
      '+35% dano e velocidade.',
      'Chuva prismática pronta para evoluir.',
    ],
    getStats(lvl, evolved = false) {
      if (evolved) {
        return { damage: 94, cooldown: 0.65, count: 4, speed: 560, pierce: 5 };
      }
      return {
        damage: 21 + lvl * 7,
        cooldown: Math.max(0.75, 1.4 - (lvl >= 4 ? 0.24 : 0)),
        count: 1 + (lvl >= 3 ? 1 : 0) + (lvl >= 6 ? 1 : 0),
        speed: 440 + (lvl >= 7 ? 65 : 0),
        pierce: 2 + (lvl >= 5 ? 2 : 0),
      };
    },
  },
  apocalypse_beam: {
    id: 'apocalypse_beam',
    name: 'Aniquilação do Eclipse',
    icon: '🌌',
    maxLevel: 8,
    fusionOnly: true,
    unlockHint: 'Fusão: Olho da Perdição (★) + Caleidoscópio Estelar (★)',
    description: 'Fusão secreta que varre a tela com 6 feixes prismáticos e estilhaços estelares.',
    evolution: {
      name: 'Aniquilação do Eclipse',
      icon: '🌌',
      passive: 'echo_crystal',
      description: 'Estrela de 6 feixes apocalípticos que liberam fragmentos prismáticos nos alvos.',
    },
    levelDesc: ['Fusão Suprema de Tomo Carmesim e Prisma Astral.'],
    getStats() {
      return { damage: 182, cooldown: 0.78, count: 6, range: 560, aoeRadius: 40, pierce: 8 };
    },
  },
  blood_saw: {
    id: 'blood_saw',
    name: 'Maelstrom do Carrasco',
    icon: '🩸',
    maxLevel: 8,
    fusionOnly: true,
    unlockHint: 'Fusão: Moedor Sanguinário (★) + Réquiem Abissal (★)',
    description: 'Fusão secreta: serras gravitacionais gigantes que puxam hordas enquanto ricocheteiam na tela.',
    evolution: {
      name: 'Maelstrom do Carrasco',
      icon: '🩸',
      passive: 'berserk_totem',
      description: 'Serras abissais que sugam inimigos para as lâminas e drenam vida continuamente.',
    },
    levelDesc: ['Fusão Suprema de Serra do Carrasco e Sino das Almas.'],
    getStats() {
      return { damage: 148, cooldown: 0.88, count: 6, speed: 500, pierce: 99, aoeRadius: 110 };
    },
  },
  chrono_eclipse: {
    id: 'chrono_eclipse',
    name: 'Relógio da Eternidade',
    icon: '⌛',
    maxLevel: 8,
    fusionOnly: true,
    unlockHint: 'Fusão: Eclipse Perpétuo (★) + Peste Carmesim (★)',
    description: 'Fusão secreta: espirais temporais corrosivas que congelam, envenenam e detonam em cadeia.',
    evolution: {
      name: 'Relógio da Eternidade',
      icon: '⌛',
      passive: 'duration',
      description: 'Discos crono-tóxicos em espiral que aplicam gelo, veneno e explosões em área.',
    },
    levelDesc: ['Fusão Suprema de Disco Lunar e Frasco da Praga.'],
    getStats() {
      return { damage: 152, cooldown: 0.65, count: 6, speed: 430, pierce: 99, aoeRadius: 105 };
    },
  },
  starfall: {
    id: 'starfall',
    name: 'Chuva Estelar',
    icon: '🌠',
    maxLevel: 8,
    unlockCost: 240,
    unlockHint: 'Disponível na Loja por 240 Ouro',
    description: 'Invoca estrelas cadentes que detonam sobre inimigos próximos em explosões astrais.',
    evolution: {
      name: 'Supernova Estelar',
      icon: '🌌',
      passive: 'tome',
      description: 'Constelação contínua de meteoros astrais de enorme área e dano massivo.',
    },
    levelDesc: [
      'Invoca 2 estrelas cadentes explosivas em inimigos próximos.',
      '+1 estrela e +25% de dano astral.',
      '+20% área de impacto e menor recarga.',
      '+1 estrela adicional e explosão mais forte.',
      '+30% dano e recarga reduzida.',
      '+1 estrela adicional e +15% área.',
      'Chuva densa de 6 estrelas com dano elevado.',
      'Poder estelar máximo com impactos devastadores.',
    ],
    getStats(lvl, evolved) {
      if (evolved) return { damage: 118, cooldown: 0.92, count: 7, aoeRadius: 108 };
      return {
        damage: 32 + lvl * 11,
        cooldown: Math.max(1.25, 2.3 - lvl * 0.14),
        count: 2 + Math.floor(lvl / 2),
        aoeRadius: 62 + lvl * 5,
      };
    },
  },
  frost_scythe: {
    id: 'frost_scythe',
    name: 'Foice Glacial',
    icon: '❄️',
    maxLevel: 8,
    unlockCost: 240,
    unlockHint: 'Disponível na Loja por 240 Ouro',
    description: 'Lança foices giratórias de gelo perfurantes que congelam e dilaceram hordas.',
    evolution: {
      name: 'Ceifadora do Inverno',
      icon: '🧊',
      passive: 'crit_dmg',
      description: 'Tormenta de foices glaciais gigantes que perfuram infinitamente com críticos letais.',
    },
    levelDesc: [
      'Arremessa 1 foice glacial perfurante que aplica lentidão.',
      '+1 foice glacial e +22% dano.',
      '+2 perfurações e maior velocidade.',
      '+1 foice adicional e recarga reduzida.',
      '+30% dano glacial e +2 perfurações.',
      '+1 foice adicional.',
      'Salva veloz de 5 foices perfurantes.',
      'Fúria ártica máxima com perfuração extrema.',
    ],
    getStats(lvl, evolved) {
      if (evolved) return { damage: 112, cooldown: 0.72, count: 6, speed: 520, pierce: 99, aoeRadius: 48 };
      return {
        damage: 28 + lvl * 10,
        cooldown: Math.max(0.98, 1.85 - lvl * 0.11),
        count: 1 + Math.floor((lvl + 1) / 2),
        speed: 410 + lvl * 16,
        pierce: 3 + lvl,
      };
    },
  },
  thunder_bell: {
    id: 'thunder_bell',
    name: 'Sino do Trovão',
    icon: '🔔',
    maxLevel: 8,
    unlockCost: 300,
    unlockHint: 'Disponível na Loja por 300 Ouro',
    description: 'Ressoa ondas elétricas que encadeiam relâmpagos entre múltiplos inimigos.',
    evolution: {
      name: 'Campana da Tempestade',
      icon: '⛈️',
      passive: 'duration',
      description: 'Badaladas contínuas de trovão que fulminam hordas inteiras com arcos em cadeia.',
    },
    levelDesc: [
      'Dispara 3 relâmpagos encadeados em inimigos próximos.',
      '+1 salto elétrico e +24% dano.',
      'Menor recarga e alcance ampliado.',
      '+2 saltos elétricos adicionais.',
      '+30% dano voltaico e área de choque.',
      '+1 salto elétrico e recarga reduzida.',
      'Tempestade constante atingindo 8 alvos.',
      'Descarga máxima de 10 relâmpagos encadeados.',
    ],
    getStats(lvl, evolved) {
      if (evolved) return { damage: 108, cooldown: 0.68, count: 12, range: 360, aoeRadius: 72 };
      return {
        damage: 26 + lvl * 9,
        cooldown: Math.max(0.95, 1.9 - lvl * 0.12),
        count: 3 + lvl,
        range: 240 + lvl * 14,
        aoeRadius: 46 + lvl * 3,
      };
    },
  },
  astral_tempest: {
    id: 'astral_tempest',
    name: 'Tempestade Astral',
    icon: '🌩️',
    maxLevel: 8,
    fusionOnly: true,
    description: 'FUSÃO SECRETA: Chuva Estelar + Sino do Trovão. Meteoros estelares elétricos que encadeiam relâmpagos.',
    evolution: {
      name: 'Tempestade Astral',
      icon: '🌩️',
      passive: 'area',
      description: 'Constelação de impactos cósmicos que disparam relâmpagos em cadeia por toda a arena.',
    },
    levelDesc: ['Fusão Mítica Estelar + Relâmpago.'],
    getStats() {
      return { damage: 162, cooldown: 0.72, count: 7, range: 380, aoeRadius: 118 };
    },
  },
  glacial_reaper: {
    id: 'glacial_reaper',
    name: 'Ceifa do Zero Absoluto',
    icon: '❄️',
    maxLevel: 8,
    fusionOnly: true,
    description: 'FUSÃO SECRETA: Foice Glacial + Cruz Sagrada. Foices bumerangue congelantes com perfuração infinita.',
    evolution: {
      name: 'Ceifa do Zero Absoluto',
      icon: '❄️',
      passive: 'crit_dmg',
      description: 'Anel de foices árticas que vão e voltam perfurando infinitamente e congelando hordas.',
    },
    levelDesc: ['Fusão Mítica Glacial + Bumerangue.'],
    getStats() {
      return { damage: 148, cooldown: 0.68, count: 7, speed: 540, pierce: 99, aoeRadius: 56 };
    },
  },
  phantom_cards: {
    id: 'phantom_cards',
    name: 'Baralho Espectral',
    icon: '🃏',
    maxLevel: 8,
    unlockCost: 340,
    unlockHint: 'Disponível na Loja por 340 Ouro',
    description: 'Arremessa um leque de cartas cortantes velozes que ricocheteiam entre inimigos com alta chance crítica.',
    evolution: {
      name: 'Arcano do Destino',
      icon: '🎴',
      passive: 'clover',
      description: 'Salva fatal de 7 cartas douradas do destino que ricocheteiam em alta velocidade com críticos devastadores.',
    },
    levelDesc: [
      'Arremessa 3 cartas espectrais velozes em leque.',
      '+1 carta adicional e +25% dano.',
      '+2 ricochetes e velocidade ampliada.',
      '-15% tempo de recarga.',
      '+1 carta adicional no leque.',
      '+35% dano e +2 ricochetes.',
      '-15% recarga e maior alcance.',
      'Leque supremo de 6 cartas pronto para evoluir.',
    ],
    getStats(lvl, evolved = false) {
      if (evolved) {
        return { damage: 96, cooldown: 0.48, count: 7, speed: 650, pierce: 7 };
      }
      const count = 3 + (lvl >= 2 ? 1 : 0) + (lvl >= 5 ? 1 : 0) + (lvl >= 8 ? 1 : 0);
      return {
        damage: 19 + lvl * 6,
        cooldown: Math.max(0.55, 1.12 - (lvl >= 4 ? 0.16 : 0) - (lvl >= 7 ? 0.16 : 0)),
        count,
        speed: 510 + (lvl >= 3 ? 65 : 0) + lvl * 10,
        pierce: 3 + (lvl >= 3 ? 2 : 0) + (lvl >= 6 ? 2 : 0),
      };
    },
  },
  inferno_mortar: {
    id: 'inferno_mortar',
    name: 'Morteiro Abissal',
    icon: '🌋',
    maxLevel: 8,
    unlockCost: 380,
    unlockHint: 'Disponível na Loja por 380 Ouro',
    description: 'Dispara obuses vulcânicos pesados em arco sobre grupos de inimigos, causando explosões massivas e queimadura.',
    evolution: {
      name: 'Chuva do Apocalipse',
      icon: '☄️',
      passive: 'area',
      description: 'Bombardeio apocalíptico de 5 ogivas vulcânicas colossais que estilhaçam em brasas explosivas e incineram a arena.',
    },
    levelDesc: [
      'Dispara 1 obus vulcânico explosivo em arco.',
      '+25% raio de explosão vulcânica.',
      '+1 obus adicional por salva.',
      '+35% de dano incendiário.',
      '-16% tempo de recarga.',
      '+1 obus adicional e explosão maior.',
      '+40% de dano e recarga reduzida.',
      'Salva de 4 obuses vulcânicos pronta para evoluir.',
    ],
    getStats(lvl, evolved = false) {
      if (evolved) {
        return { damage: 168, cooldown: 1.05, count: 5, speed: 340, aoeRadius: 138 };
      }
      const count = 1 + (lvl >= 3 ? 1 : 0) + (lvl >= 6 ? 1 : 0) + (lvl >= 8 ? 1 : 0);
      return {
        damage: 38 + lvl * 12,
        cooldown: Math.max(1.15, 2.05 - (lvl >= 5 ? 0.3 : 0) - (lvl >= 7 ? 0.22 : 0)),
        count,
        speed: 290 + lvl * 10,
        aoeRadius: 76 + (lvl >= 2 ? 20 : 0) + (lvl >= 6 ? 22 : 0),
      };
    },
  },
};

export const EVOLVED_WEAPON_MAX_EXTRA_LEVELS = 6;

export function getEvolvedWeaponMaxLevel(id: WeaponId): number {
  return WEAPONS[id].maxLevel + EVOLVED_WEAPON_MAX_EXTRA_LEVELS;
}

export function getWeaponStats(id: WeaponId, level: number, evolved = false): WeaponStats {
  const def = WEAPONS[id];
  const base = def.getStats(Math.min(level, def.maxLevel), evolved);
  const rawExtra = Math.max(0, level - def.maxLevel);
  const extra = evolved ? Math.min(EVOLVED_WEAPON_MAX_EXTRA_LEVELS, rawExtra) : rawExtra;
  if (extra === 0) return base;

  const apexAreaMult = extra >= 6 ? 1.15 : 1;

  return {
    ...base,
    damage: Math.round(base.damage * (1 + extra * 0.18)),
    cooldown:
      base.cooldown !== undefined
        ? Math.max(Math.min(0.18, base.cooldown), base.cooldown * Math.pow(0.96, extra))
        : undefined,
    interval:
      base.interval !== undefined
        ? Math.max(Math.min(0.15, base.interval), base.interval * Math.pow(0.96, extra))
        : undefined,
    count: base.count !== undefined ? base.count + Math.floor(extra / 3) : undefined,
    aoeRadius: base.aoeRadius !== undefined ? Math.round(base.aoeRadius * apexAreaMult) : undefined,
    range: base.range !== undefined ? Math.round(base.range * apexAreaMult) : undefined,
    radius: base.radius !== undefined ? Math.round(base.radius * apexAreaMult) : undefined,
  };
}
