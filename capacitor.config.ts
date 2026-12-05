import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.rafaelmm16.nightfallsurvivors',
  appName: 'Nightfall Survivors',
  webDir: 'out',
  backgroundColor: '#0a0909',
  android: {
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
};

export default config;
