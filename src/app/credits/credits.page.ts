import { Component } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-credits',
  templateUrl: './credits.page.html',
  styleUrls: ['./credits.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule],
})
export class CreditsPage {
  // Datos de créditos
  institucion = 'Instituto Profesional AIEP';
  proyecto = 'Organizador de Tareas';
  desarrollador = 'Tu Nombre o Estudiante AIEP'; // Cambia por tu info
  anio = new Date().getFullYear();
}