import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.yourapp.id',
  appName: 'Organizador de Tareas',
  webDir: 'www',
  backgroundColor: '#00000000',
  plugins: {
    App: {},
    Haptics: {},
    Toast: {}
  }
};

export default config;