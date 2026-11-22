import { Player } from './entities';
import { TalentId } from './types';

export type TalentBranchId = 'carnage' | 'bastion' | 'arcane' | 'shadow';

export interface TalentBranchDef {
  id: TalentBranchId;
  name: string;
  color: string;
  subtitle: string;
  masteryLabel: string;
}

export interface TalentNodeDef {
  id: TalentId;
  branch: TalentBranchId;
  tier: 1 | 2 | 3;
  slot: 'center' | 'left' | 'right';
  name: string;
  shortBonus: string;
  cost: number;
  requires?: TalentId[];
  isKeystone?: boolean;
  description: string;
}

export const TALENT_BRANCHES: TalentBranchDef[] = [
  {
    id: 'carnage',
    name: 'Carnificina',
    color: '#c44652',
    subtitle: 'Dano, Crítico & Execução',
    masteryLabel: 'Domínio da Carnificina',
  },
  {
    id: 'bastion',
    name: 'Bastião',
    color: '#6e99ab',
    subtitle: 'Armadura, Escudo & Parry',
    masteryLabel: 'Domínio do Bastião',
  },
  {
    id: 'arcane',
    name: 'Arcano',
    color: '#9c78b8',
    subtitle: 'Recarga, Área & Suprema',
    masteryLabel: 'Domínio Arcano',
  },
  {
    id: 'shadow',
    name: 'Sombra',
    color: '#c29b48',
    subtitle: 'Agilidade, Fortuna & Colheita',
    masteryLabel: 'Domínio das Sombras',
  },
];

export const TALENT_NODES: TalentNodeDef[] = [
  // Carnage branch
  {
    id: 'carnage_1',
    branch: 'carnage',
    tier: 1,
    slot: 'center',
    name: 'Fio da Lâmina',
    shortBonus: '+8% Dano',
    cost: 120,
    description: '+8% de Dano Global permanente em todas as armas.',
  },
  {
    id: 'carnage_2',
    branch: 'carnage',
    tier: 2,
    slot: 'left',
    name: 'Sede Crítica',
    shortBonus: '+8% Crítico',
    cost: 220,
    requires: ['carnage_1'],
    description: '+8% de Chance de Golpe Crítico permanente em todos os ataques.',
  },
  {
    id: 'carnage_2b',
    branch: 'carnage',
    tier: 2,
    slot: 'right',
    name: 'Carrasco',
    shortBonus: '+20% Execução/Chefes',
    cost: 220,
    requires: ['carnage_1'],
    description: '+20% de dano contra Chefes, Minichefes e inimigos abaixo de 40% de vida.',
  },
  {
    id: 'carnage_key',
    branch: 'carnage',
    tier: 3,
    slot: 'center',
    name: 'Super-Crítico',
    shortBonus: 'Crítico 2.35× + Explosão',
    cost: 420,
    requires: ['carnage_2', 'carnage_2b'],
    isKeystone: true,
    description:
      'PEDRA ANGULAR: Golpes críticos causam 2.35× de dano (em vez de 1.85×) e detonam em área (55px).',
  },

  // Bastion branch
  {
    id: 'bastion_1',
    branch: 'bastion',
    tier: 1,
    slot: 'center',
    name: 'Casca Rúnica',
    shortBonus: '+2 Armadura · +20 HP',
    cost: 120,
    description: '+2 de Armadura e +20 de Vida Máxima permanentes.',
  },
  {
    id: 'bastion_2',
    branch: 'bastion',
    tier: 2,
    slot: 'left',
    name: 'Barreira Eterna',
    shortBonus: '+35 Escudo Inicial',
    cost: 220,
    requires: ['bastion_1'],
    description: 'Inicie toda expedição com +35 de Escudo Temporário já ativo.',
  },
  {
    id: 'bastion_2b',
    branch: 'bastion',
    tier: 2,
    slot: 'right',
    name: 'Vontade de Ferro',
    shortBonus: '+1.2 Regen/s · +10% Parry',
    cost: 220,
    requires: ['bastion_1'],
    description: '+1.2 de Regeneração de HP/s e +10% de chance natural de Aparar (Parry).',
  },
  {
    id: 'bastion_key',
    branch: 'bastion',
    tier: 3,
    slot: 'center',
    name: 'Reflexo Sombrio',
    shortBonus: 'Parry cura +15 · -30% CD',
    cost: 420,
    requires: ['bastion_2', 'bastion_2b'],
    isKeystone: true,
    description:
      'PEDRA ANGULAR: Cada Parry restaura +15 HP/Escudo e reduz a recarga das armas em -30% por 4s.',
  },

  // Arcane branch
  {
    id: 'arcane_1',
    branch: 'arcane',
    tier: 1,
    slot: 'center',
    name: 'Fluxo Astral',
    shortBonus: '-6% Recarga',
    cost: 120,
    description: '-6% no tempo de recarga de todas as armas permanentemente.',
  },
  {
    id: 'arcane_2',
    branch: 'arcane',
    tier: 2,
    slot: 'left',
    name: 'Sifão de Almas',
    shortBonus: '+25% Carga Ult',
    cost: 220,
    requires: ['arcane_1'],
    description: '+25% de ganho de carga no Especial ao abater inimigos.',
  },
  {
    id: 'arcane_2b',
    branch: 'arcane',
    tier: 2,
    slot: 'right',
    name: 'Expansão Rúnica',
    shortBonus: '+15% Área',
    cost: 220,
    requires: ['arcane_1'],
    description: '+15% de Área de Efeito em todas as armas, auras e explosões.',
  },
  {
    id: 'arcane_key',
    branch: 'arcane',
    tier: 3,
    slot: 'center',
    name: 'Eco Supremo',
    shortBonus: 'Ult dá -40% CD por 7s',
    cost: 420,
    requires: ['arcane_2', 'arcane_2b'],
    isKeystone: true,
    description:
      'PEDRA ANGULAR: Usar seu Especial reduz a recarga de todas as armas em -40% por 7s.',
  },

  // Shadow branch
  {
    id: 'shadow_1',
    branch: 'shadow',
    tier: 1,
    slot: 'center',
    name: 'Passos Fantasmas',
    shortBonus: '+10% Vel · -15% Dash',
    cost: 120,
    description: '+10% de Velocidade de Movimento e -15% no tempo de recarga do Dash.',
  },
  {
    id: 'shadow_2',
    branch: 'shadow',
    tier: 2,
    slot: 'left',
    name: 'Olho de Midas',
    shortBonus: '+20% Ouro · +12% XP',
    cost: 220,
    requires: ['shadow_1'],
    description: '+20% de Ouro e +12% de XP recebidos em todas as partidas.',
  },
  {
    id: 'shadow_2b',
    branch: 'shadow',
    tier: 2,
    slot: 'right',
    name: 'Ímã do Crepúsculo',
    shortBonus: '+35% Coleta · +1 Reroll',
    cost: 220,
    requires: ['shadow_1'],
    description: '+35% de Raio de Coleta e +1 Reroll gratuito no início de cada expedição.',
  },
  {
    id: 'shadow_key',
    branch: 'shadow',
    tier: 3,
    slot: 'center',
    name: 'Colheita Sombria',
    shortBonus: '25 Combo: Ímã + Dash',
    cost: 420,
    requires: ['shadow_2', 'shadow_2b'],
    isKeystone: true,
    description:
      'PEDRA ANGULAR: A cada 25 abates em sequência, atrai gemas e ouro próximos e zera a recarga do Dash.',
  },
];

export function isTalentReqMet(node: TalentNodeDef, unlocked: TalentId[]): boolean {
  if (!node.requires || node.requires.length === 0) return true;
  return node.requires.some((reqId) => unlocked.includes(reqId));
}

export function canUnlockTalent(id: TalentId, unlocked: TalentId[]): boolean {
  if (unlocked.includes(id)) return false;
  const node = TALENT_NODES.find((t) => t.id === id);
  if (!node) return false;
  return isTalentReqMet(node, unlocked);
}

export function canRefundTalent(id: TalentId, unlocked: TalentId[]): boolean {
  if (!unlocked.includes(id)) return false;
  const remaining = unlocked.filter((x) => x !== id);
  for (const otherId of remaining) {
    const other = TALENT_NODES.find((t) => t.id === otherId);
    if (other && !isTalentReqMet(other, remaining)) {
      return false;
    }
  }
  return true;
}

export function applyConstellationTalents(
  player: Player,
  talents: TalentId[]
): { bonusRerolls: number } {
  let bonusRerolls = 0;
  if (talents.includes('carnage_1')) player.baseDamageMult *= 1.08;
  if (talents.includes('carnage_2')) player.baseCritChance += 0.08;
  if (talents.includes('bastion_1')) {
    player.baseArmor += 2;
    player.baseMaxHp += 20;
    player.maxHp += 20;
    player.hp += 20;
  }
  if (talents.includes('bastion_2')) player.shield = Math.max(player.shield, 35);
  if (talents.includes('bastion_2b')) {
    player.baseRegen += 1.2;
    player.baseParryChance += 0.1;
  }
  if (talents.includes('arcane_1')) player.baseCooldownMult *= 0.94;
  if (talents.includes('arcane_2b')) player.baseAreaMult *= 1.15;
  if (talents.includes('shadow_1')) {
    player.baseSpeed *= 1.1;
    player.baseDashCdMult *= 0.85;
  }
  if (talents.includes('shadow_2')) {
    player.baseGoldMult *= 1.2;
    player.baseXpMult *= 1.12;
  }
  if (talents.includes('shadow_2b')) {
    player.basePickupRadius *= 1.35;
    bonusRerolls += 1;
  }
  return { bonusRerolls };
}
