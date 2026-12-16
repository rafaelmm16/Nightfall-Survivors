import { Capacitor } from '@capacitor/core';

export type RewardedPlacement = 'double_gold' | 'revive' | 'extra_reroll';

export interface RewardedAdResult {
  rewarded: boolean;
  simulated?: boolean;
  error?: string;
}

// Production Android Rewarded Ad Unit ID (override per placement via NEXT_PUBLIC_ADMOB_* env vars if desired)
const DEFAULT_ANDROID_REWARDED_ID = 'ca-app-pub-8979759704604157/2449716009';
const TEST_ANDROID_REWARDED_ID = 'ca-app-pub-3940256099942544/5224354917';

// Set NEXT_PUBLIC_ADMOB_TESTING=true during local device QA to serve Google test ads safely
const IS_TESTING_ADS = process.env.NEXT_PUBLIC_ADMOB_TESTING === 'true';

const PLACEMENT_AD_IDS: Record<RewardedPlacement, string> = {
  double_gold: IS_TESTING_ADS
    ? TEST_ANDROID_REWARDED_ID
    : process.env.NEXT_PUBLIC_ADMOB_REWARDED_DOUBLE_GOLD ||
      process.env.NEXT_PUBLIC_ADMOB_REWARDED_ID ||
      DEFAULT_ANDROID_REWARDED_ID,
  revive: IS_TESTING_ADS
    ? TEST_ANDROID_REWARDED_ID
    : process.env.NEXT_PUBLIC_ADMOB_REWARDED_REVIVE ||
      process.env.NEXT_PUBLIC_ADMOB_REWARDED_ID ||
      DEFAULT_ANDROID_REWARDED_ID,
  extra_reroll: IS_TESTING_ADS
    ? TEST_ANDROID_REWARDED_ID
    : process.env.NEXT_PUBLIC_ADMOB_REWARDED_REROLL ||
      process.env.NEXT_PUBLIC_ADMOB_REWARDED_ID ||
      DEFAULT_ANDROID_REWARDED_ID,
};

let initialized = false;
let initPromise: Promise<boolean> | null = null;
let loadedPlacement: RewardedPlacement | null = null;

export function isNativeMobileAdsPlatform(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export function areRewardedAdsAvailable(allowWebDevSim = false): boolean {
  return isNativeMobileAdsPlatform() || allowWebDevSim;
}

export async function initAds(): Promise<boolean> {
  if (!isNativeMobileAdsPlatform()) return false;
  if (initialized) return true;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    try {
      const { AdMob } = await import('@capacitor-community/admob');
      await AdMob.initialize({
        initializeForTesting: IS_TESTING_ADS,
      });
      initialized = true;
      void preloadRewardedAd('double_gold');
      return true;
    } catch {
      initPromise = null;
      return false;
    }
  })();

  return initPromise;
}

export async function preloadRewardedAd(placement: RewardedPlacement): Promise<boolean> {
  if (!isNativeMobileAdsPlatform()) return false;
  try {
    const ok = await initAds();
    if (!ok) return false;
    const { AdMob } = await import('@capacitor-community/admob');
    await AdMob.prepareRewardVideoAd({
      adId: PLACEMENT_AD_IDS[placement],
      isTesting: IS_TESTING_ADS,
    });
    loadedPlacement = placement;
    return true;
  } catch {
    loadedPlacement = null;
    return false;
  }
}

export async function showRewardedAd(
  placement: RewardedPlacement,
  options?: { allowWebDevSim?: boolean }
): Promise<RewardedAdResult> {
  // Dev-mode simulation on Web so the UI flow can be tested without an Android device
  if (!isNativeMobileAdsPlatform()) {
    if (options?.allowWebDevSim) {
      await new Promise((r) => setTimeout(r, 900));
      return { rewarded: true, simulated: true };
    }
    return { rewarded: false, error: 'Anúncios premiados disponíveis apenas no app Android.' };
  }

  try {
    const ok = await initAds();
    if (!ok) {
      return { rewarded: false, error: 'Falha ao inicializar o serviço de anúncios.' };
    }
    const { AdMob } = await import('@capacitor-community/admob');
    if (loadedPlacement !== placement) {
      await AdMob.prepareRewardVideoAd({
        adId: PLACEMENT_AD_IDS[placement],
        isTesting: IS_TESTING_ADS,
      });
    }
    const reward = await AdMob.showRewardVideoAd();
    loadedPlacement = null;
    // Preload next ad quietly in the background
    void preloadRewardedAd(placement);
    return { rewarded: Boolean(reward && (reward.amount ?? 1) > 0) };
  } catch (err) {
    loadedPlacement = null;
    const message = err instanceof Error ? err.message : 'Anúncio indisponível no momento.';
    return { rewarded: false, error: message };
  }
}
