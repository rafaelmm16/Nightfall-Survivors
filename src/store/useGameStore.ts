'use client';

import { create } from 'zustand';
import { ArcanaId, CurseId, DifficultyId, MapId } from '@/game/data';
import {
  ChestReward,
  GameMode,
  GameState,
  HudSnapshot,
  MerchantOffer,
  UpgradeChoice,
} from '@/game/types';

export type RendererBackend = 'webgl' | 'canvas2d';

const INITIAL_HUD: HudSnapshot = {
  charName: 'Alaric',
  charIcon: '⚔️',
  hp: 100,
  maxHp: 100,
  damageMult: 1,
  cooldownMult: 1,
  speed: 205,
  pickupRadius: 85,
  level: 1,
  xpPercent: 0,
  elapsed: 0,
  kills: 0,
  gold: 0,
  weapons: [],
  passives: [],
  boss: null,
  difficulty: 'normal',
  mode: 'timed',
};

interface GameStoreState {
  gameState: GameState;
  selectedCharId: string;
  selectedDifficulty: DifficultyId;
  selectedMode: GameMode;
  selectedMapId: MapId;
  selectedCurses: CurseId[];
  selectedArcana: ArcanaId;
  rerollsLeft: number;
  banishesLeft: number;
  muted: boolean;
  isTouch: boolean;
  upgradeChoices: UpgradeChoice[];
  chestReward: ChestReward | null;
  merchantOffers: MerchantOffer[];
  coOpMode: boolean;
  rendererBackend: RendererBackend;
  hud: HudSnapshot;

  setGameState: (v: GameState) => void;
  setSelectedCharId: (v: string) => void;
  setSelectedDifficulty: (v: DifficultyId) => void;
  setSelectedMode: (v: GameMode) => void;
  setSelectedMapId: (v: MapId) => void;
  toggleCurse: (id: CurseId) => void;
  setSelectedCurses: (curses: CurseId[]) => void;
  setSelectedArcana: (v: ArcanaId) => void;
  setRerollsLeft: (v: number) => void;
  setBanishesLeft: (v: number) => void;
  setMuted: (v: boolean) => void;
  setIsTouch: (v: boolean) => void;
  setUpgradeChoices: (v: UpgradeChoice[]) => void;
  setChestReward: (v: ChestReward | null) => void;
  setMerchantOffers: (v: MerchantOffer[]) => void;
  toggleCoOpMode: () => void;
  setRendererBackend: (v: RendererBackend) => void;
  setHud: (v: HudSnapshot) => void;
}

export const useGameStore = create<GameStoreState>((set) => ({
  gameState: 'menu',
  selectedCharId: 'alaric',
  selectedDifficulty: 'normal',
  selectedMode: 'timed',
  selectedMapId: 'graveyard',
  selectedCurses: [],
  selectedArcana: 'multishot',
  rerollsLeft: 3,
  banishesLeft: 2,
  muted: false,
  isTouch: false,
  upgradeChoices: [],
  chestReward: null,
  merchantOffers: [],
  coOpMode: false,
  rendererBackend: 'canvas2d',
  hud: INITIAL_HUD,

  setGameState: (gameState) => set({ gameState }),
  setSelectedCharId: (selectedCharId) => set({ selectedCharId }),
  setSelectedDifficulty: (selectedDifficulty) => set({ selectedDifficulty }),
  setSelectedMode: (selectedMode) => set({ selectedMode }),
  setSelectedMapId: (selectedMapId) => set({ selectedMapId }),
  toggleCurse: (id) =>
    set((s) => ({
      selectedCurses: s.selectedCurses.includes(id)
        ? s.selectedCurses.filter((c) => c !== id)
        : [...s.selectedCurses, id],
    })),
  setSelectedCurses: (selectedCurses) => set({ selectedCurses }),
  setSelectedArcana: (selectedArcana) => set({ selectedArcana }),
  setRerollsLeft: (rerollsLeft) => set({ rerollsLeft }),
  setBanishesLeft: (banishesLeft) => set({ banishesLeft }),
  setMuted: (muted) => set({ muted }),
  setIsTouch: (isTouch) => set({ isTouch }),
  setUpgradeChoices: (upgradeChoices) => set({ upgradeChoices }),
  setChestReward: (chestReward) => set({ chestReward }),
  setMerchantOffers: (merchantOffers) => set({ merchantOffers }),
  toggleCoOpMode: () => set((s) => ({ coOpMode: !s.coOpMode })),
  setRendererBackend: (rendererBackend) => set({ rendererBackend }),
  setHud: (hud) => set({ hud }),
}));
