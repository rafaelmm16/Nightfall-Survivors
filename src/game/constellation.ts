import { TalentId } from './types';

export interface TalentNodeDef {
  id: TalentId;
  branch: 'carnage' | 'bastion' | 'arcane';
  tier: 1 | 2 | 3;
  name: string;
  icon: string;
  cost: number;
  requires?: TalentId;
  isKeystone?: boolean;
  description: string;
}

export const TALENT_BRANCHES = [
  { id: 'carnage' as const, name: '⚔️ Carnificina', color: '#f43f5e', subtitle: 'Dano, Críticos e Explosões' },
  { id: 'bastion' as const, name: '🛡️ Bastião', color: '#38bdf8', subtitle: 'Escudo, Armadura e Parry' },
  { id: 'arcane' as const, name: '🔮 Arcano', color: '#c084fc', subtitle: 'Recarga, Especial e Ecos' },
];

export const TALENT_NODES: TalentNodeDef[] = [
  // Carnage branch
  {
    id: 'carnage_1',
    branch: 'carnage',
    tier: 1,
    name: 'Fio da Lâmina',
    icon: '🗡️',
    cost: 120,
    description: '+8% de Dano Global permanente em todas as armas.',
  },
  {
    id: 'carnage_2',
    branch: 'carnage',
    tier: 2,
    name: 'Sede Crítica',
    icon: '🎯',
    cost: 220,
    requires: 'carnage_1',
    description: '+8% de Chance de Golpe Crítico permanente.',
  },
  {
    id: 'carnage_key',
    branch: 'carnage',
    tier: 3,
    name: '★ Super-Crítico',
    icon: '💥',
    cost: 420,
    requires: 'carnage_2',
    isKeystone: true,
    description: 'KEYSTONE: Críticos causam 2.35x de dano (em vez de 1.85x) e detonam em área (55px).',
  },

  // Bastion branch
  {
    id: 'bastion_1',
    branch: 'bastion',
    tier: 1,
    name: 'Casca Rúnica',
    icon: '🛡️',
    cost: 120,
    description: '+2 de Armadura e +20 HP Máximo permanentes.',
  },
  {
    id: 'bastion_2',
    branch: 'bastion',
    tier: 2,
    name: 'Barreira Eterna',
    icon: '💠',
    cost: 220,
    requires: 'bastion_1',
    description: 'Inicie toda partida com +35 de Escudo Temporário ativo.',
  },
  {
    id: 'bastion_key',
    branch: 'bastion',
    tier: 3,
    name: '★ Reflexo Sombrio',
    icon: '⚔️',
    cost: 420,
    requires: 'bastion_2',
    isKeystone: true,
    description: 'KEYSTONE: Cada Parry restaura +15 HP/Escudo e reduz a recarga das armas em -30% por 4s.',
  },

  // Arcane branch
  {
    id: 'arcane_1',
    branch: 'arcane',
    tier: 1,
    name: 'Fluxo Astral',
    icon: '⏳',
    cost: 120,
    description: '-6% no tempo de recarga de todas as armas.',
  },
  {
    id: 'arcane_2',
    branch: 'arcane',
    tier: 2,
    name: 'Sifão de Almas',
    icon: '⚡',
    cost: 220,
    requires: 'arcane_1',
    description: '+25% de ganho de carga no Especial ao abater inimigos.',
  },
  {
    id: 'arcane_key',
    branch: 'arcane',
    tier: 3,
    name: '★ Eco Supremo',
    icon: '🌌',
    cost: 420,
    requires: 'arcane_2',
    isKeystone: true,
    description: 'KEYSTONE: Usar seu Especial reduz a recarga de todas as armas em -40% por 7s!',
  },
];
