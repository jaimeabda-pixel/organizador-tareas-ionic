import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: 'splash', loadComponent: () => import('./pages/splash/splash.page').then(m => m.SplashPage) },
  { path: 'home', loadComponent: () => import('./pages/home/home.page').then(m => m.HomePage) },
  { path: 'add-task', loadComponent: () => import('./pages/add-task/add-task.page').then(m => m.AddTaskPage) },
  { path: 'edit-task/:id', loadComponent: () => import('./pages/edit-task/edit-task.page').then(m => m.EditTaskPage) },
  { path: 'credits', loadComponent: () => import('./credits/credits.page').then(m => m.CreditsPage) },
];