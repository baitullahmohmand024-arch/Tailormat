/// <reference types="@capacitor-firebase/authentication" />

const config = {
  appId: 'com.tailormate.studio',
  appName: 'TailorMate',
  webDir: 'dist',
  android: {
    allowMixedContent: false,
    backgroundColor: '#061329',
  },
  server: {
    androidScheme: 'https',
  },
  plugins: {
    FirebaseAuthentication: {
      skipNativeAuth: false,
      providers: ['google.com'],
    },
  },
};

export default config;
