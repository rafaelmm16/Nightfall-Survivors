import { gameAudio } from './audio';
import { WEAPONS, WeaponId } from './data';
import { FloatingText } from './entities';
import { spawnParticles } from './spawner';
import { EngineState, MerchantOffer, MerchantOfferId, WanderingMerchant } from './types';

const UNIQUE_RELIC_IDS: MerchantOfferId[] = [
  'explosive_crits',
  'cosmic_magnet',
  'vampiric_edge',
  'haste_hourglass',
];

function createFullOfferCatalog(eng: EngineState): MerchantOffer[] {
  const relics = eng.relics ?? [];
  const noHeal = (eng.curses ?? []).includes('no_heal');
  const p = eng.player;
  const xpGrant = p ? Math.max(24, Math.round(p.xpToNext * 1.15)) : 35;

  return [
    {
      id: 'explosive_crits',
      name: 'Relíquia: Crítico Explosivo',
      icon: '💥',
      cost: 65,
      rarity: 'mythic',
      category: 'RELÍQUIA',
      description: 'Seus golpes críticos detonam em área (65px) durante toda esta partida.',
      bought: relics.includes('explosive_crits'),
    },
    {
      id: 'vampiric_edge',
      name: 'Relíquia: Sinete Carmesim',
      icon: '🩸',
      cost: 70,
      rarity: 'mythic',
      category: 'RELÍQUIA',
      description: '+8% Chance de Roubo de Vida e +12% Dano Global permanente nesta partida.',
      bought: relics.includes('vampiric_edge'),
    },
    {
      id: 'haste_hourglass',
      name: 'Relíquia: Ampulheta Arcana',
      icon: '⏳',
      cost: 60,
      rarity: 'rare',
      category: 'RELÍQUIA',
      description: '-12% Recarga das Armas e +14% Velocidade de Movimento durante toda a partida.',
      bought: relics.includes('haste_hourglass'),
    },
    {
      id: 'cosmic_magnet',
      name: 'Relíquia: Ímã Cósmico',
      icon: '🧲',
      cost: 55,
      rarity: 'rare',
      category: 'RELÍQUIA',
      description: '+100% Raio de Coleta e atrai todas as gemas e ouro do mapa imediatamente.',
      bought: relics.includes('cosmic_magnet'),
    },
    {
      id: 'blood_pact',
      name: 'Pacto de Sangue',
      icon: '🩸',
      cost: 40,
      rarity: 'pact',
      category: 'PACTO',
      description: 'Sacrifica 15% do HP Máximo em troca de +35% de Dano Global permanente na partida.',
    },
    {
      id: 'guaranteed_chest',
      name: 'Baú do Contrabandista',
      icon: '🧰',
      cost: 85,
      rarity: 'mythic',
      category: 'TESOURO',
      description: 'Abre imediatamente um Baú de Tesouro com evolução ou melhoria garantida!',
    },
    {
      id: 'weapon_forge',
      name: 'Forja Portátil',
      icon: '⚒️',
      cost: 50,
      rarity: 'rare',
      category: 'FORJA',
      description: 'Aprimora imediatamente +1 nível em uma arma equipada aleatória (até evoluídas!).',
    },
    {
      id: 'xp_tome',
      name: 'Tomo de Sabedoria',
      icon: '📖',
      cost: 45,
      rarity: 'rare',
      category: 'CONSUMÍVEL',
      description: `Concede +${xpGrant} XP instantâneo (sobe de nível) e +12% ganho de XP na partida.`,
    },
    {
      id: 'ult_overcharge',
      name: 'Cristal de Supernova',
      icon: '⚡',
      cost: 30,
      rarity: 'common',
      category: 'CONSUMÍVEL',
      description: 'Carrega 100% do Especial, zera o Dash e concede 8s de Frenesi (+35% cadência).',
    },
    {
      id: 'supreme_elixir',
      name: 'Elixir Supremo',
      icon: '🧪',
      cost: 35,
      rarity: 'common',
      category: 'CONSUMÍVEL',
      description: noHeal
        ? 'Maldição Sem Misericórdia ativa: concede apenas Escudo Temporário completo.'
        : 'Restaura 100% da Vida e concede Escudo Temporário completo.',
    },
  ];
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function buildMerchantOffers(
  eng: EngineState,
  avoidIds: MerchantOfferId[] = [],
): MerchantOffer[] {
  const relics = eng.relics ?? [];
  const catalog = createFullOfferCatalog(eng).filter(
    (offer) => !(UNIQUE_RELIC_IDS.includes(offer.id) && relics.includes(offer.id)),
  );

  const byId = new Map<MerchantOfferId, MerchantOffer>();
  for (const offer of catalog) byId.set(offer.id, offer);

  const selected: MerchantOffer[] = [];
  const pickOne = (ids: MerchantOfferId[]) => {
    const candidates = ids
      .map((id) => byId.get(id))
      .filter((o): o is MerchantOffer => Boolean(o))
      .filter((o) => !selected.some((s) => s.id === o.id));
    if (candidates.length === 0) return;
    const fresh = candidates.filter((c) => !avoidIds.includes(c.id));
    const pool = fresh.length > 0 ? fresh : candidates;
    selected.push({ ...pool[Math.floor(Math.random() * pool.length)] });
  };

  // Curated 6-slot rotating stock:
  // 1) Survival / combat utility
  pickOne(['supreme_elixir', 'ult_overcharge']);
  // 2) Progression / treasure
  pickOne(['weapon_forge', 'guaranteed_chest', 'xp_tome']);
  // 3) Fill remaining slots up to 6 from relics, pacts, and rest of catalog
  const remaining = catalog.filter((o) => !selected.some((s) => s.id === o.id));
  const preferredRemaining = shuffleArray(remaining.filter((o) => !avoidIds.includes(o.id)));
  const fallbackRemaining = shuffleArray(remaining.filter((o) => avoidIds.includes(o.id)));
  const orderedRest = [...preferredRemaining, ...fallbackRemaining];

  for (const offer of orderedRest) {
    if (selected.length >= 6) break;
    selected.push({ ...offer });
  }

  // Apply daily camp discount (-30%) to one random offer in stock
  if (selected.length > 0) {
    const discountIdx = Math.floor(Math.random() * selected.length);
    const target = selected[discountIdx];
    const baseCost = target.cost;
    target.originalCost = baseCost;
    target.discountPercent = 30;
    target.cost = Math.max(15, Math.round(baseCost * 0.7));
  }

  return selected;
}

export function getMerchantRerollCost(merchant: WanderingMerchant | null | undefined): number {
  const used = merchant?.rerollsUsed ?? 0;
  return 15 + used * 10;
}

export function rerollMerchantOffers(eng: EngineState): boolean {
  const p = eng.player;
  const m = eng.merchant;
  if (!p || !m) return false;
  const cost = getMerchantRerollCost(m);
  if (p.gold < cost) return false;

  p.gold -= cost;
  m.rerollsUsed = (m.rerollsUsed ?? 0) + 1;
  const prevIds = m.offers.map((o) => o.id);
  m.offers = buildMerchantOffers(eng, prevIds);
  gameAudio.playReroll();
  return true;
}

export function spawnWanderingMerchantNow(eng: EngineState, nearDist = 260): WanderingMerchant | null {
  const p = eng.player;
  if (!p || eng.eclipseArena) return null;
  const ang = Math.random() * Math.PI * 2;
  const dist = nearDist + Math.random() * 110;
  const merchant: WanderingMerchant = {
    x: p.x + Math.cos(ang) * dist,
    y: p.y + Math.sin(ang) * dist,
    radius: 36,
    life: 55,
    maxLife: 55,
    offers: buildMerchantOffers(eng),
    rerollsUsed: 0,
  };
  eng.merchant = merchant;
  eng.bannerText = 'MERCADOR ERRANTE MONTANDO ACAMPAMENTO';
  eng.bannerTimer = 3.2;
  gameAudio.playMerchantAppear();
  return merchant;
}

export function updateWanderingMerchant(
  eng: EngineState,
  dt: number,
  onOpenMerchant: () => void,
): boolean {
  const p = eng.player;
  if (!p || eng.eclipseArena) return false;

  if (!eng.merchant) {
    if (eng.elapsed >= (eng.nextMerchantTime ?? 80)) {
      eng.nextMerchantTime = eng.elapsed + 95;
      spawnWanderingMerchantNow(eng, 270);
    }
    return false;
  }

  const m = eng.merchant;
  m.life -= dt;
  if (m.life <= 0) {
    eng.merchant = null;
    return false;
  }

  const d = Math.hypot(p.x - m.x, p.y - m.y);
  if (d <= m.radius + p.radius + 8) {
    eng.state = 'merchant';
    onOpenMerchant();
    return true;
  }
  return false;
}

export function purchaseMerchantOffer(
  eng: EngineState,
  offerId: MerchantOfferId,
): { bought: boolean; triggerChest?: boolean } {
  const p = eng.player;
  const m = eng.merchant;
  if (!p || !m) return { bought: false };
  const offer = m.offers.find((o) => o.id === offerId);
  if (!offer || offer.bought || p.gold < offer.cost) return { bought: false };

  p.gold -= offer.cost;
  offer.bought = true;
  eng.relics = eng.relics ?? [];
  gameAudio.playBuy();
  spawnParticles(eng, p.x, p.y, '#fbbf24', 18, 200);

  if (offerId === 'explosive_crits') {
    if (!eng.relics.includes('explosive_crits')) eng.relics.push('explosive_crits');
    eng.floatingTexts.push(new FloatingText(p.x, p.y - 30, 'CRÍTICO EXPLOSIVO!', '#f97316', 16));
  } else if (offerId === 'vampiric_edge') {
    if (!eng.relics.includes('vampiric_edge')) eng.relics.push('vampiric_edge');
    p.baseLifestealChance += 0.08;
    p.baseDamageMult *= 1.12;
    eng.floatingTexts.push(new FloatingText(p.x, p.y - 30, 'SINETE CARMESIM (+8% VAMP / +12% DANO)!', '#f43f5e', 16));
  } else if (offerId === 'haste_hourglass') {
    if (!eng.relics.includes('haste_hourglass')) eng.relics.push('haste_hourglass');
    p.baseCooldownMult *= 0.88;
    p.baseSpeed *= 1.14;
    eng.floatingTexts.push(new FloatingText(p.x, p.y - 30, 'AMPULHETA ARCANA (-12% CD / +14% VEL)!', '#38bdf8', 16));
  } else if (offerId === 'cosmic_magnet') {
    if (!eng.relics.includes('cosmic_magnet')) eng.relics.push('cosmic_magnet');
    p.basePickupRadius *= 2;
    for (const pk of eng.pickups) {
      if (pk.kind.startsWith('xp_') || pk.kind === 'gold') pk.magnetized = true;
    }
    eng.floatingTexts.push(new FloatingText(p.x, p.y - 30, 'ÍMÃ CÓSMICO!', '#38bdf8', 16));
  } else if (offerId === 'blood_pact') {
    p.baseMaxHp = Math.max(40, Math.round(p.baseMaxHp * 0.85));
    p.maxHp = Math.max(40, Math.round(p.maxHp * 0.85));
    p.hp = Math.min(p.hp, p.maxHp);
    p.baseDamageMult *= 1.35;
    eng.floatingTexts.push(new FloatingText(p.x, p.y - 30, 'PACTO: +35% DANO!', '#f43f5e', 16));
  } else if (offerId === 'weapon_forge') {
    const ownedIds = Object.keys(p.weapons) as WeaponId[];
    if (ownedIds.length > 0) {
      const chosenId = ownedIds[Math.floor(Math.random() * ownedIds.length)];
      p.addWeapon(chosenId, true);
      const wName = WEAPONS[chosenId]?.name ?? chosenId;
      const newLvl = p.weapons[chosenId]?.level ?? 1;
      eng.floatingTexts.push(new FloatingText(p.x, p.y - 30, `FORJA: ${wName.toUpperCase()} NV.${newLvl}!`, '#fbbf24', 16));
    } else {
      p.baseDamageMult *= 1.15;
      eng.floatingTexts.push(new FloatingText(p.x, p.y - 30, 'FORJA: +15% DANO!', '#fbbf24', 16));
    }
  } else if (offerId === 'xp_tome') {
    const xpGain = Math.max(24, Math.round(p.xpToNext * 1.15));
    p.baseXpMult *= 1.12;
    const lvls = p.gainXpLevels(xpGain);
    if (lvls > 0) {
      eng.pendingLevelUps = (eng.pendingLevelUps ?? 0) + lvls;
    }
    eng.floatingTexts.push(new FloatingText(p.x, p.y - 30, `TOMO: +${xpGain} XP & +12% EXP!`, '#a855f7', 16));
  } else if (offerId === 'ult_overcharge') {
    eng.ultCharge = 100;
    p.dashCooldown = 0;
    p.furyBuffTimer = Math.max(p.furyBuffTimer, 8.0);
    spawnParticles(eng, p.x, p.y, '#e879f9', 22, 230);
    eng.floatingTexts.push(new FloatingText(p.x, p.y - 30, 'SUPERNOVA: ULT 100% + FRENESI 8s!', '#e879f9', 16));
  } else if (offerId === 'supreme_elixir') {
    const maxShield = Math.round(p.maxHp * 0.4);
    if (!(eng.curses ?? []).includes('no_heal')) {
      p.hp = p.maxHp;
    }
    p.shield = Math.max(p.shield, maxShield);
    eng.floatingTexts.push(
      new FloatingText(
        p.x,
        p.y - 30,
        (eng.curses ?? []).includes('no_heal') ? 'ESCUDO CHEIO!' : 'VIDA & ESCUDO CHEIOS!',
        '#4ade80',
        16,
      ),
    );
  } else if (offerId === 'guaranteed_chest') {
    return { bought: true, triggerChest: true };
  }

  return { bought: true };
}
