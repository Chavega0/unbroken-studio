import type { CapacitorConfig } from '@capacitor/cli'
import { KeyboardResize } from '@capacitor/keyboard'

// El identificador no se puede cambiar después de publicar la app.
const config: CapacitorConfig = {
  appId: 'com.unbrokenstudio.app',
  appName: 'Unbroken',
  webDir: 'dist',
  backgroundColor: '#161616',
  zoomEnabled: false,
  plugins: {
    // La app quita la pantalla de carga en cuanto está lista. Si algo falla, se quita sola a los cuatro segundos.
    SplashScreen: { launchShowDuration: 4000, backgroundColor: '#161616' },
    SystemBars: { style: 'DARK', initialViewportFitValueHint: 'cover' },
    // En iPhone el espacio del teclado lo deja libre la app: src/nativo.ts.
    Keyboard: { resize: KeyboardResize.None },
    LocalNotifications: { smallIcon: 'aviso', iconColor: '#161616' },
  },
}
export default config
