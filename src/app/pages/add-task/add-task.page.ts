import { Component, OnInit } from '@angular/core';
import { IonicModule, NavController, ToastController, LoadingController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../../services/task.service';
import { Task } from '../../models/task.model';
import { App } from '@capacitor/app';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

@Component({
  selector: 'app-add-task',
  templateUrl: './add-task.page.html',
  styleUrls: ['./add-task.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule],
})
export class AddTaskPage implements OnInit {
  task: Partial<Task> = {
    titulo: '',
    descripcion: '',
    categoria: '',
    prioridad: 'media',
    fecha_vencimiento: undefined,
    completada: false
  };
  showError = false;

  constructor(
    private taskService: TaskService,
    private navCtrl: NavController,
    private toastCtrl: ToastController,
    private loadingCtrl: LoadingController
  ) {
    this.handleBackButton();
  }

  ngOnInit() {
    this.taskService.initDB().catch(err => {
      console.error('Error inicializando DB en AddTaskPage en Android:', err);
    });
  }

  async cancel() {
    await Haptics.impact({ style: ImpactStyle.Light });
    // Al cancelar, también marcamos que volvemos al home
    this.navCtrl.navigateBack('/home');
  }

  async saveTask() {
    if (!this.task.titulo?.trim() || !this.task.descripcion?.trim() || !this.task.categoria?.trim()) {
      this.showError = true;
      setTimeout(() => (this.showError = false), 2500);
      await this.showToast('Por favor completa todos los campos', 'danger');
      return;
    }

    const loading = await this.loadingCtrl.create({
      message: 'Guardando tarea...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      const formattedTask: Task = {
        titulo: this.task.titulo!,
        descripcion: this.task.descripcion!,
        categoria: this.task.categoria!,
        prioridad: this.task.prioridad!,
        completada: false,
        fecha_vencimiento: this.task.fecha_vencimiento
          ? new Date(this.task.fecha_vencimiento).toISOString()
          : undefined
      };
      console.log('Intentando guardar tarea en Android:', formattedTask);
      await this.taskService.addTask(formattedTask);
      await Haptics.impact({ style: ImpactStyle.Medium });
      await this.showToast('Tarea guardada con éxito', 'success');
      
      // Navegar de vuelta al home - el tooltip se manejará automáticamente
      this.navCtrl.navigateBack('/home');
    } catch (err) {
      console.error('❌ Error al guardar tarea en Android:', err);
      await this.showToast(`Error al guardar la tarea: ${err}`, 'danger');
    } finally {
      await loading.dismiss();
    }
  }

  ionViewWillLeave() {
    // Cuando salimos de esta página (ya sea por guardar o cancelar)
    // El home page detectará que volvimos y mostrará el tooltip si es necesario
  }

  private async showToast(message: string, color: string) {
    const toast = await this.toastCtrl.create({
      message,
      duration: 3000,
      color,
      position: 'bottom',
      buttons: [{ text: 'OK', role: 'cancel' }]
    });
    await toast.present();
  }

  private handleBackButton() {
    App.addListener('backButton', () => {
      this.navCtrl.navigateBack('/home');
    });
  }
}