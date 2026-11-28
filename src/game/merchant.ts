import { gameAudio } from './audio';
import { FloatingText } from './entities';
import { spawnParticles } from './spawner';
import { EngineState, MerchantOffer, MerchantOfferId } from './types';

function buildMerchantOffers(eng: EngineState): MerchantOffer[] {
  const relics = eng.relics ?? [];
  const noHeal = (eng.curses ?? []).includes('no_heal');
  const offers: MerchantOffer[] = [
    {
      id: 'explosive_crits',
      name: 'Relíquia: Crítico Explosivo',
      icon: '💥',
      cost: 65,
      description: 'Seus golpes críticos detonam em área (65px) durante toda esta partida.',
      bought: relics.includes('explosive_crits'),
    },
    {
      id: 'cosmic_magnet',
      name: 'Relíquia: Ímã Cósmico',
      icon: '🧲',
      cost: 55,
      description: '+100% Raio de Coleta e atrai todas as gemas/ouro do mapa agora.',
    },
    {
      id: 'blood_pact',
      name: 'Pacto de Sangue',
      icon: '🩸',
      cost: 40,
      description: 'Sacrifica 15% do HP Máximo em troca de +35% de Dano Global permanente na partida.',
    },
    {
      id: 'guaranteed_chest',
      name: 'Baú do Contrabandista',
      icon: '🧰',
      cost: 85,
      description: 'Abre imediatamente um Baú de Tesouro com evolução/melhoria garantida!',
    },
    {
      id: 'supreme_elixir',
      name: 'Elixir Supremo',
      icon: '🧪',
      cost: 35,
      description: noHeal
        ? 'Maldição Sem Misericórdia ativa: concede apenas Escudo Temporário completo.'
        : 'Restaura 100% da Vida e concede Escudo Temporário completo.',
    },
  ];
  return offers;
}

export function updateWanderingMerchant(
  eng: EngineState,
  dt: number,
  onOpenMerchant: () => void,
): boolean {
  const p = eng.player;
  if (!p || eng.eclipseArena) return false;

  if (!eng.merchant) {
    if (eng.elapsed >= (eng.nextMerchantTime ?? 95)) {
      eng.nextMerchantTime = eng.elapsed + 105;
      const ang = Math.random() * Math.PI * 2;
      const dist = 280 + Math.random() * 140;
      eng.merchant = {
        x: p.x + Math.cos(ang) * dist,
        y: p.y + Math.sin(ang) * dist,
        radius: 34,
        life: 48,
        maxLife: 48,
        offers: buildMerchantOffers(eng),
      };
      eng.bannerText = 'MERCADOR ERRANTE APARECEU NO MAPA';
      eng.bannerTimer = 3.0;
      gameAudio.playMerchantAppear();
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
    eng.floatingTexts.push(new FloatingText(p.x, p.y - 30, '💥 CRÍTICO EXPLOSIVO!', '#f97316', 16));
  } else if (offerId === 'cosmic_magnet') {
    if (!eng.relics.includes('cosmic_magnet')) eng.relics.push('cosmic_magnet');
    p.basePickupRadius *= 2;
    for (const pk of eng.pickups) {
      if (pk.kind.startsWith('xp_') || pk.kind === 'gold') pk.magnetized = true;
    }
    eng.floatingTexts.push(new FloatingText(p.x, p.y - 30, '🧲 ÍMÃ CÓSMICO!', '#38bdf8', 16));
  } else if (offerId === 'blood_pact') {
    p.baseMaxHp = Math.max(40, Math.round(p.baseMaxHp * 0.85));
    p.maxHp = Math.max(40, Math.round(p.maxHp * 0.85));
    p.hp = Math.min(p.hp, p.maxHp);
    p.baseDamageMult *= 1.35;
    eng.floatingTexts.push(new FloatingText(p.x, p.y - 30, '🩸 PACTO: +35% DANO!', '#f43f5e', 16));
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
        (eng.curses ?? []).includes('no_heal') ? '🛡️ ESCUDO CHEIO!' : '🧪 VIDA & ESCUDO CHEIOS!',
        '#4ade80',
        16,
      ),
    );
  } else if (offerId === 'guaranteed_chest') {
    return { bought: true, triggerChest: true };
  }

  return { bought: true };
}
