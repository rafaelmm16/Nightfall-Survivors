import { Player } from './entities';
import { TalentId } from './types';

export type TalentBranchId =
  | 'carnage'
  | 'bastion'
  | 'arcane'
  | 'shadow'
  | 'blood'
  | 'tempest'
  | 'eclipse'
  | 'vanguard';

export interface TalentBranchDef {
  id: TalentBranchId;
  name: string;
  color: string;
  subtitle: string;
  masteryLabel: string;
  masteryBonus: string;
}

export interface TalentNodeDef {
  id: TalentId;
  branch: TalentBranchId;
  tier: 1 | 2 | 3 | 4;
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
    subtitle: 'Dano, Críticos & Execução',
    masteryLabel: 'Domínio da Carnificina',
    masteryBonus: '+10% Dano Global e +15% raio nas explosões críticas',
  },
  {
    id: 'bastion',
    name: 'Bastião',
    color: '#6e99ab',
    subtitle: 'Armadura, Escudo, Espinhos & Parry',
    masteryLabel: 'Domínio do Bastião',
    masteryBonus: '+30 HP Máximo e +25 Escudo Inicial extras',
  },
  {
    id: 'arcane',
    name: 'Arcano',
    color: '#9c78b8',
    subtitle: 'Recarga, Área & Suprema',
    masteryLabel: 'Domínio Arcano',
    masteryBonus: '+1 Projétil/Ataque extra em todas as armas',
  },
  {
    id: 'shadow',
    name: 'Sombra',
    color: '#c29b48',
    subtitle: 'Agilidade, Dash, Fortuna & Colheita',
    masteryLabel: 'Domínio das Sombras',
    masteryBonus: '+15% Ouro, +15% XP e +1 Reroll extra',
  },
  {
    id: 'blood',
    name: 'Sanguinário',
    color: '#b8324a',
    subtitle: 'Vampirismo, Fúria & Ressurreição',
    masteryLabel: 'Domínio Sanguinário',
    masteryBonus: '+4% Roubo de Vida e +12% Dano Global',
  },
  {
    id: 'tempest',
    name: 'Tempestade',
    color: '#4da3b8',
    subtitle: 'Projéteis, Elementos & Raios',
    masteryLabel: 'Domínio da Tempestade',
    masteryBonus: '+15% Vel. Projéteis e +1 Perfuração extra',
  },
  {
    id: 'eclipse',
    name: 'Eclipse',
    color: '#e07a32',
    subtitle: 'Chefes, Poder Bruto & Ruína',
    masteryLabel: 'Domínio do Eclipse',
    masteryBonus: '+12% Dano Global e +15% Ouro em todas as partidas',
  },
  {
    id: 'vanguard',
    name: 'Vanguarda',
    color: '#4ea874',
    subtitle: 'Mobilidade, Escudo & Preparo Tático',
    masteryLabel: 'Domínio da Vanguarda',
    masteryBonus: '+20% Raio de Coleta, +10% Velocidade e +15% XP',
  },
];

export const TALENT_NODES: TalentNodeDef[] = [
  // ===================== CARNAGE =====================
  {
    id: 'carnage_1',
    branch: 'carnage',
    tier: 1,
    slot: 'center',
    name: 'Fio da Lâmina',
    shortBonus: '+8% Dano',
    cost: 100,
    description: '+8% de Dano Global permanente em todas as armas.',
  },
  {
    id: 'carnage_2',
    branch: 'carnage',
    tier: 2,
    slot: 'left',
    name: 'Sede Crítica',
    shortBonus: '+8% Crítico',
    cost: 180,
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
    cost: 180,
    requires: ['carnage_1'],
    description: '+20% de dano contra Chefes, Minichefes e inimigos abaixo de 40% de vida.',
  },
  {
    id: 'carnage_3',
    branch: 'carnage',
    tier: 3,
    slot: 'left',
    name: 'Golpe Brutal',
    shortBonus: '+30% Dano Crítico',
    cost: 280,
    requires: ['carnage_2'],
    description: 'Aumenta o multiplicador de Dano Crítico em +30% permanentemente.',
  },
  {
    id: 'carnage_3b',
    branch: 'carnage',
    tier: 3,
    slot: 'right',
    name: 'Frenesi de Abate',
    shortBonus: 'Chefe abate: Fúria 6s',
    cost: 280,
    requires: ['carnage_2b'],
    description: 'Abater um Chefe ou Minichefe desperta Fúria (+40% Dano) por 6s.',
  },
  {
    id: 'carnage_key',
    branch: 'carnage',
    tier: 4,
    slot: 'center',
    name: 'Super-Crítico',
    shortBonus: '+50% Crit + Explosão',
    cost: 440,
    requires: ['carnage_3', 'carnage_3b'],
    isKeystone: true,
    description:
      'PEDRA ANGULAR: Críticos ganham +50% de multiplicador extra e detonam em explosão de área (55px × Área).',
  },

  // ===================== BASTION =====================
  {
    id: 'bastion_1',
    branch: 'bastion',
    tier: 1,
    slot: 'center',
    name: 'Casca Rúnica',
    shortBonus: '+2 Armadura · +20 HP',
    cost: 100,
    description: '+2 de Armadura e +20 de Vida Máxima permanentes.',
  },
  {
    id: 'bastion_2',
    branch: 'bastion',
    tier: 2,
    slot: 'left',
    name: 'Barreira Eterna',
    shortBonus: '+35 Escudo Inicial',
    cost: 180,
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
    cost: 180,
    requires: ['bastion_1'],
    description: '+1.2 de Regeneração de HP/s e +10% de chance natural de Aparar (Parry).',
  },
  {
    id: 'bastion_3',
    branch: 'bastion',
    tier: 3,
    slot: 'left',
    name: 'Muralha de Espinhos',
    shortBonus: '+45 Espinhos · +3 Armadura',
    cost: 280,
    requires: ['bastion_2'],
    description: '+3 de Armadura e libera onda de Espinhos (+45 dano base) ao sofrer golpes.',
  },
  {
    id: 'bastion_3b',
    branch: 'bastion',
    tier: 3,
    slot: 'right',
    name: 'Égide Regenerativa',
    shortBonus: 'Nível: +20 Escudo',
    cost: 280,
    requires: ['bastion_2b'],
    description: 'Sempre que subir de nível na partida, gera +20 de Escudo Temporário automaticamente.',
  },
  {
    id: 'bastion_key',
    branch: 'bastion',
    tier: 4,
    slot: 'center',
    name: 'Reflexo Sombrio',
    shortBonus: 'Parry +15 HP · -30% CD',
    cost: 440,
    requires: ['bastion_3', 'bastion_3b'],
    isKeystone: true,
    description:
      'PEDRA ANGULAR: Cada Parry restaura +15 HP/Escudo e reduz a recarga das armas em -30% por 4s.',
  },

  // ===================== ARCANE =====================
  {
    id: 'arcane_1',
    branch: 'arcane',
    tier: 1,
    slot: 'center',
    name: 'Fluxo Astral',
    shortBonus: '-6% Recarga',
    cost: 100,
    description: '-6% no tempo de recarga de todas as armas permanentemente.',
  },
  {
    id: 'arcane_2',
    branch: 'arcane',
    tier: 2,
    slot: 'left',
    name: 'Sifão de Almas',
    shortBonus: '+25% Carga Ult',
    cost: 180,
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
    cost: 180,
    requires: ['arcane_1'],
    description: '+15% de Área de Efeito em todas as armas, auras e explosões.',
  },
  {
    id: 'arcane_3',
    branch: 'arcane',
    tier: 3,
    slot: 'left',
    name: 'Reserva Celestial',
    shortBonus: '+30% Ult Inicial',
    cost: 280,
    requires: ['arcane_2'],
    description: 'Comece toda expedição com +30% de carga já acumulada no Especial.',
  },
  {
    id: 'arcane_3b',
    branch: 'arcane',
    tier: 3,
    slot: 'right',
    name: 'Convergência Arcana',
    shortBonus: '-6% Recarga · +10% Área',
    cost: 280,
    requires: ['arcane_2b'],
    description: '-6% de recarga adicional e +10% de Área de Efeito extra em todas as habilidades.',
  },
  {
    id: 'arcane_key',
    branch: 'arcane',
    tier: 4,
    slot: 'center',
    name: 'Eco Supremo',
    shortBonus: 'Ult dá -40% CD por 7s',
    cost: 440,
    requires: ['arcane_3', 'arcane_3b'],
    isKeystone: true,
    description:
      'PEDRA ANGULAR: Usar seu Especial reduz a recarga de todas as armas em -40% por 7s.',
  },

  // ===================== SHADOW =====================
  {
    id: 'shadow_1',
    branch: 'shadow',
    tier: 1,
    slot: 'center',
    name: 'Passos Fantasmas',
    shortBonus: '+10% Vel · -15% Dash',
    cost: 100,
    description: '+10% de Velocidade de Movimento e -15% no tempo de recarga do Dash.',
  },
  {
    id: 'shadow_2',
    branch: 'shadow',
    tier: 2,
    slot: 'left',
    name: 'Olho de Midas',
    shortBonus: '+20% Ouro · +12% XP',
    cost: 180,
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
    cost: 180,
    requires: ['shadow_1'],
    description: '+35% de Raio de Coleta e +1 Reroll gratuito no início de cada expedição.',
  },
  {
    id: 'shadow_3',
    branch: 'shadow',
    tier: 3,
    slot: 'left',
    name: 'Bolsa Contrabandista',
    shortBonus: '+80 Ouro · +1 Banir',
    cost: 280,
    requires: ['shadow_2'],
    description: 'Inicie toda expedição com +80 de Ouro (ativa Poder de Midas cedo) e +1 Banimento.',
  },
  {
    id: 'shadow_3b',
    branch: 'shadow',
    tier: 3,
    slot: 'right',
    name: 'Passo Espectral',
    shortBonus: '-12% Dash + 3 Adagas',
    cost: 280,
    requires: ['shadow_2b'],
    description: '-12% de recarga extra no Dash e cada Dash dispara 3 adagas sombrias teleguiadas.',
  },
  {
    id: 'shadow_key',
    branch: 'shadow',
    tier: 4,
    slot: 'center',
    name: 'Colheita Sombria',
    shortBonus: '25 Combo: Ímã + Dash',
    cost: 440,
    requires: ['shadow_3', 'shadow_3b'],
    isKeystone: true,
    description:
      'PEDRA ANGULAR: A cada 25 abates em sequência, atrai gemas e ouro próximos e zera a recarga do Dash.',
  },

  // ===================== BLOOD (NEW) =====================
  {
    id: 'blood_1',
    branch: 'blood',
    tier: 1,
    slot: 'center',
    name: 'Sede Carmesim',
    shortBonus: '+4% Roubo de Vida',
    cost: 100,
    description: '+4% de chance permanente de drenar vida ao abater inimigos.',
  },
  {
    id: 'blood_2',
    branch: 'blood',
    tier: 2,
    slot: 'left',
    name: 'Pacto de Sangue',
    shortBonus: '+22% Dano (<65% HP)',
    cost: 180,
    requires: ['blood_1'],
    description: 'Concede +22% de Dano Global enquanto estiver abaixo de 65% de Vida.',
  },
  {
    id: 'blood_2b',
    branch: 'blood',
    tier: 2,
    slot: 'right',
    name: 'Cálice Transbordante',
    shortBonus: '+25 HP · Dreno → Escudo',
    cost: 180,
    requires: ['blood_1'],
    description: '+25 HP Máximo e o Roubo de Vida excedente com HP cheio converte em Escudo.',
  },
  {
    id: 'blood_3',
    branch: 'blood',
    tier: 3,
    slot: 'left',
    name: 'Fúria Sanguinária',
    shortBonus: 'Dano ativa Fúria 3.5s',
    cost: 280,
    requires: ['blood_2'],
    description: 'Sempre que sofrer dano, ativa Fúria (+40% Dano Global) automaticamente por 3.5s.',
  },
  {
    id: 'blood_3b',
    branch: 'blood',
    tier: 3,
    slot: 'right',
    name: 'Fênix Carmesim',
    shortBonus: '+1 Ressurreição',
    cost: 280,
    requires: ['blood_2b'],
    description: 'Concede +1 Ressurreição permanente em toda partida sem ocupar slot de passivo.',
  },
  {
    id: 'blood_key',
    branch: 'blood',
    tier: 4,
    slot: 'center',
    name: 'Senhor da Noite',
    shortBonus: '15 Abates: Pulso +6 HP',
    cost: 440,
    requires: ['blood_3', 'blood_3b'],
    isKeystone: true,
    description:
      'PEDRA ANGULAR: A cada 15 abates, libera um pulso carmesim (110px) que causa dano em área e drena +6 HP/Escudo.',
  },

  // ===================== TEMPEST (NEW) =====================
  {
    id: 'tempest_1',
    branch: 'tempest',
    tier: 1,
    slot: 'center',
    name: 'Vento Cortante',
    shortBonus: '+18% Vel. Projéteis',
    cost: 100,
    description: '+18% de Velocidade de Projéteis em todas as armas disparadas.',
  },
  {
    id: 'tempest_2',
    branch: 'tempest',
    tier: 2,
    slot: 'left',
    name: 'Estilhaço Perfurante',
    shortBonus: '+1 Perfuração',
    cost: 180,
    requires: ['tempest_1'],
    description: 'Todos os projéteis de armas ganham +1 de Perfuração (Pierce) permanente.',
  },
  {
    id: 'tempest_2b',
    branch: 'tempest',
    tier: 2,
    slot: 'right',
    name: 'Toque Elemental',
    shortBonus: '22% Fogo ou Gelo',
    cost: 180,
    requires: ['tempest_1'],
    description: 'Seus golpes têm 22% de chance de aplicar Queimadura (2.5s) ou Lentidão Glacial (2s).',
  },
  {
    id: 'tempest_3',
    branch: 'tempest',
    tier: 3,
    slot: 'left',
    name: 'Rajada Veloz',
    shortBonus: '+15% Vel · +10% Elemental',
    cost: 280,
    requires: ['tempest_2'],
    description: '+15% Velocidade de Projéteis e +10% de dano contra inimigos queimando, lentos ou envenenados.',
  },
  {
    id: 'tempest_3b',
    branch: 'tempest',
    tier: 3,
    slot: 'right',
    name: 'Sobrecarga Elemental',
    shortBonus: '+60% Estilhaço/Ignite',
    cost: 280,
    requires: ['tempest_2b'],
    description: 'Explosões de Queimadura e Estilhaços de Gelo ao matar inimigos causam +60% de dano e área ampliada.',
  },
  {
    id: 'tempest_key',
    branch: 'tempest',
    tier: 4,
    slot: 'center',
    name: 'Cadeia de Raios',
    shortBonus: '30% Raio em Crít/Elem',
    cost: 440,
    requires: ['tempest_3', 'tempest_3b'],
    isKeystone: true,
    description:
      'PEDRA ANGULAR: Críticos e abates de inimigos sob efeito elemental têm 30% de chance de invocar um Raio Celestial no alvo próximo.',
  },

  // ===================== ECLIPSE =====================
  {
    id: 'eclipse_1',
    branch: 'eclipse',
    tier: 1,
    slot: 'center',
    name: 'Olho do Eclipse',
    shortBonus: '+10% Dano Global',
    cost: 100,
    description: '+10% de Dano Global permanente em todos os ataques e habilidades.',
  },
  {
    id: 'eclipse_2',
    branch: 'eclipse',
    tier: 2,
    slot: 'left',
    name: 'Selo da Ruína',
    shortBonus: '+20% Dano Crítico · +5% Crít',
    cost: 180,
    requires: ['eclipse_1'],
    description: '+20% de Dano Crítico e +5% de Chance Crítica permanentes.',
  },
  {
    id: 'eclipse_2b',
    branch: 'eclipse',
    tier: 2,
    slot: 'right',
    name: 'Vontade Sombria',
    shortBonus: '+18% Ouro · +12% XP',
    cost: 180,
    requires: ['eclipse_1'],
    description: '+18% de Ouro e +12% de XP permanentes em todas as expedições.',
  },
  {
    id: 'eclipse_3',
    branch: 'eclipse',
    tier: 3,
    slot: 'left',
    name: 'Colapso Astral',
    shortBonus: '+14% Área · -5% Recarga',
    cost: 280,
    requires: ['eclipse_2'],
    description: '+14% de Área de Efeito e -5% no tempo de recarga de todas as armas.',
  },
  {
    id: 'eclipse_3b',
    branch: 'eclipse',
    tier: 3,
    slot: 'right',
    name: 'Coroa Profana',
    shortBonus: '+12% Dano · +2 Armadura',
    cost: 280,
    requires: ['eclipse_2b'],
    description: '+12% de Dano Global e +2 de Armadura permanentes.',
  },
  {
    id: 'eclipse_key',
    branch: 'eclipse',
    tier: 4,
    slot: 'center',
    name: 'Soberano do Eclipse',
    shortBonus: 'Chefe abate: +25% HP & +35% Ult',
    cost: 440,
    requires: ['eclipse_3', 'eclipse_3b'],
    isKeystone: true,
    description:
      'PEDRA ANGULAR: Abater um Chefe ou Minichefe restaura +25% HP Máx e carrega +35% do Especial.',
  },

  // ===================== VANGUARD =====================
  {
    id: 'vanguard_1',
    branch: 'vanguard',
    tier: 1,
    slot: 'center',
    name: 'Marcha Implacável',
    shortBonus: '+8% Velocidade · +15 HP',
    cost: 100,
    description: '+8% de Velocidade de Movimento e +15 de HP Máximo permanentes.',
  },
  {
    id: 'vanguard_2',
    branch: 'vanguard',
    tier: 2,
    slot: 'left',
    name: 'Escudo de Batalha',
    shortBonus: '+30 Escudo · +2 Armadura',
    cost: 180,
    requires: ['vanguard_1'],
    description: 'Inicie toda partida com +30 de Escudo Temporário e +2 de Armadura.',
  },
  {
    id: 'vanguard_2b',
    branch: 'vanguard',
    tier: 2,
    slot: 'right',
    name: 'Instinto Tático',
    shortBonus: '-7% Recarga · +12% Vel. Proj',
    cost: 180,
    requires: ['vanguard_1'],
    description: '-7% no tempo de recarga das armas e +12% de Velocidade de Projéteis.',
  },
  {
    id: 'vanguard_3',
    branch: 'vanguard',
    tier: 3,
    slot: 'left',
    name: 'Bastião Móvel',
    shortBonus: '+10% Vel · +1.2 Regen/s',
    cost: 280,
    requires: ['vanguard_2'],
    description: '+10% de Velocidade de Movimento e +1.2 de Regeneração de HP/s permanentes.',
  },
  {
    id: 'vanguard_3b',
    branch: 'vanguard',
    tier: 3,
    slot: 'right',
    name: 'Arsenal Preparado',
    shortBonus: '+1 Reroll · +1 Banir · +60g',
    cost: 280,
    requires: ['vanguard_2b'],
    description: '+1 Reroll gratuito, +1 Banimento e +60 de Ouro inicial em cada expedição.',
  },
  {
    id: 'vanguard_key',
    branch: 'vanguard',
    tier: 4,
    slot: 'center',
    name: 'Comandante Imortal',
    shortBonus: '+60 Escudo · Arma Inicial +1 Nv',
    cost: 440,
    requires: ['vanguard_3', 'vanguard_3b'],
    isKeystone: true,
    description:
      'PEDRA ANGULAR: Comece a partida com +60 de Escudo extra e sua Arma Inicial já no Nível 2.',
  },
];

export interface AscensionTierDef {
  requiredMasteries: 2 | 4 | 6 | 8;
  name: string;
  bonus: string;
}

export const ASCENSION_TIERS: AscensionTierDef[] = [
  {
    requiredMasteries: 2,
    name: 'Despertar Duplo',
    bonus: '+8% Dano Global · +20 HP Máx',
  },
  {
    requiredMasteries: 4,
    name: 'Convergência Astral',
    bonus: '-8% Recarga · +10% Área · +8% Crítico',
  },
  {
    requiredMasteries: 6,
    name: 'Constelação Suprema',
    bonus: '+1 Projétil Extra · +15% Dano · +1 Reroll',
  },
  {
    requiredMasteries: 8,
    name: 'Apoteose Eterna',
    bonus: '+1 Ressurreição · +20% Dano · +25% Ouro',
  },
];

export function countMasteredBranches(unlocked: TalentId[]): number {
  return TALENT_BRANCHES.filter((b) => isBranchMastered(b.id, unlocked)).length;
}

export function isBranchMastered(branchId: TalentBranchId, unlocked: TalentId[]): boolean {
  const branchNodes = TALENT_NODES.filter((n) => n.branch === branchId);
  return branchNodes.length > 0 && branchNodes.every((n) => unlocked.includes(n.id));
}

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
): { bonusRerolls: number; bonusBanishes: number; bonusStartGold: number } {
  let bonusRerolls = 0;
  let bonusBanishes = 0;
  let bonusStartGold = 0;

  // Carnage
  if (talents.includes('carnage_1')) player.baseDamageMult *= 1.08;
  if (talents.includes('carnage_2')) player.baseCritChance += 0.08;
  if (talents.includes('carnage_3')) player.baseCritDmgBonus += 0.3;
  if (isBranchMastered('carnage', talents)) {
    player.baseDamageMult *= 1.1;
  }

  // Bastion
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
  if (talents.includes('bastion_3')) {
    player.baseArmor += 3;
    player.baseThornsDmg += 45;
  }
  if (isBranchMastered('bastion', talents)) {
    player.baseMaxHp += 30;
    player.maxHp += 30;
    player.hp += 30;
    player.shield += 25;
  }

  // Arcane
  if (talents.includes('arcane_1')) player.baseCooldownMult *= 0.94;
  if (talents.includes('arcane_2b')) player.baseAreaMult *= 1.15;
  if (talents.includes('arcane_3')) player.initialUltCharge = Math.min(100, player.initialUltCharge + 30);
  if (talents.includes('arcane_3b')) {
    player.baseCooldownMult *= 0.94;
    player.baseAreaMult *= 1.1;
  }
  if (isBranchMastered('arcane', talents)) {
    player.bonusProjCount += 1;
  }

  // Shadow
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
  if (talents.includes('shadow_3')) {
    bonusStartGold += 80;
    bonusBanishes += 1;
  }
  if (talents.includes('shadow_3b')) {
    player.baseDashCdMult *= 0.88;
  }
  if (isBranchMastered('shadow', talents)) {
    player.baseGoldMult *= 1.15;
    player.baseXpMult *= 1.15;
    bonusRerolls += 1;
  }

  // Blood
  if (talents.includes('blood_1')) player.baseLifestealChance += 0.04;
  if (talents.includes('blood_2')) player.bloodPactEnabled = true;
  if (talents.includes('blood_2b')) {
    player.baseMaxHp += 25;
    player.maxHp += 25;
    player.hp += 25;
  }
  if (talents.includes('blood_3b')) player.bonusRevivals += 1;
  if (isBranchMastered('blood', talents)) {
    player.baseLifestealChance += 0.04;
    player.baseDamageMult *= 1.12;
  }

  // Tempest
  if (talents.includes('tempest_1')) player.baseProjSpeedMult += 0.18;
  if (talents.includes('tempest_2')) player.bonusPierce += 1;
  if (talents.includes('tempest_3')) player.baseProjSpeedMult += 0.15;
  if (isBranchMastered('tempest', talents)) {
    player.baseProjSpeedMult += 0.15;
    player.bonusPierce += 1;
  }

  // Eclipse
  if (talents.includes('eclipse_1')) player.baseDamageMult *= 1.1;
  if (talents.includes('eclipse_2')) {
    player.baseCritDmgBonus += 0.2;
    player.baseCritChance += 0.05;
  }
  if (talents.includes('eclipse_2b')) {
    player.baseGoldMult *= 1.18;
    player.baseXpMult *= 1.12;
  }
  if (talents.includes('eclipse_3')) {
    player.baseAreaMult *= 1.14;
    player.baseCooldownMult *= 0.95;
  }
  if (talents.includes('eclipse_3b')) {
    player.baseDamageMult *= 1.12;
    player.baseArmor += 2;
  }
  if (isBranchMastered('eclipse', talents)) {
    player.baseDamageMult *= 1.12;
    player.baseGoldMult *= 1.15;
  }

  // Vanguard
  if (talents.includes('vanguard_1')) {
    player.baseSpeed *= 1.08;
    player.baseMaxHp += 15;
    player.maxHp += 15;
    player.hp += 15;
  }
  if (talents.includes('vanguard_2')) {
    player.shield += 30;
    player.baseArmor += 2;
  }
  if (talents.includes('vanguard_2b')) {
    player.baseCooldownMult *= 0.93;
    player.baseProjSpeedMult += 0.12;
  }
  if (talents.includes('vanguard_3')) {
    player.baseSpeed *= 1.1;
    player.baseRegen += 1.2;
  }
  if (talents.includes('vanguard_3b')) {
    bonusRerolls += 1;
    bonusBanishes += 1;
    bonusStartGold += 60;
  }
  if (talents.includes('vanguard_key')) {
    player.shield += 60;
    player.addWeapon(player.charDef.startWeapon);
  }
  if (isBranchMastered('vanguard', talents)) {
    player.basePickupRadius *= 1.2;
    player.baseSpeed *= 1.1;
    player.baseXpMult *= 1.15;
  }

  // Astral Ascension global milestone bonuses (2 / 4 / 6 / 8 mastered constellations)
  const masteredCount = countMasteredBranches(talents);
  if (masteredCount >= 2) {
    player.baseDamageMult *= 1.08;
    player.baseMaxHp += 20;
    player.maxHp += 20;
    player.hp += 20;
  }
  if (masteredCount >= 4) {
    player.baseCooldownMult *= 0.92;
    player.baseAreaMult *= 1.1;
    player.baseCritChance += 0.08;
  }
  if (masteredCount >= 6) {
    player.bonusProjCount += 1;
    player.baseDamageMult *= 1.15;
    bonusRerolls += 1;
  }
  if (masteredCount >= 8) {
    player.bonusRevivals += 1;
    player.baseDamageMult *= 1.2;
    player.baseGoldMult *= 1.25;
  }

  return { bonusRerolls, bonusBanishes, bonusStartGold };
}
