import { enableProdMode } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular/standalone';
import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';
import { TaskService } from './app/services/task.service';
import { SqliteService } from './app/services/sqlite.service';
import { StatusBar, Style } from '@capacitor/status-bar';
import { environment } from './environments/environment';
import { Capacitor } from '@capacitor/core';

// Configuración de la barra de estado para Android
//StatusBar.setBackgroundColor({ color: 'transparent' });
//StatusBar.setStyle({ style: Style.Light });
//StatusBar.setOverlaysWebView({ overlay: true });

if (environment.production) {
  enableProdMode();
}

bootstrapApplication(AppComponent, {
  providers: [
    provideRouter(routes),
    provideIonicAngular({ mode: 'md', animated: true }),
    TaskService,
    SqliteService,
  ],
}).catch(err => console.error(err));
