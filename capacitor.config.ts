import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'id.agusdwimarsono.baznas.concept',
  appName: 'BAZNAS Digital (Concept)',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  android: {
    backgroundColor: '#064E3B',
    allowMixedContent: false,
  },
};

export default config;
