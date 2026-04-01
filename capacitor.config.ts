import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.assistant.smartdesktop',
  appName: '智能桌面助手',
  webDir: 'dist-renderer',
  android: {
    backgroundColor: '#667eea',
    allowMixedContent: true,
  },
  ios: {
    contentInset: 'always',
    allowsLinkPreview: false,
    scrollEnabled: true,
    backgroundColor: '#667eea',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: '#667eea',
    },
  },
};

export default config;
