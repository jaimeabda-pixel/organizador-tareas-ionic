import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, NavController, ToastController, LoadingController } from '@ionic/angular';
import { TaskService } from '../../services/task.service';
import { Task } from '../../models/task.model';
import { ActivatedRoute } from '@angular/router';
import { App } from '@capacitor/app';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

@Component({
  selector: 'app-edit-task',
  templateUrl: './edit-task.page.html',
  styleUrls: ['./edit-task.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class EditTaskPage implements OnInit {
  task: Task = {
    id: '',
    titulo: '',
    descripcion: '',
    categoria: '',
    prioridad: 'media',
    completada: false,
    fecha_vencimiento: ''
  };

  constructor(
    private route: ActivatedRoute,
    private navCtrl: NavController,
    private taskService: TaskService,
    private toastCtrl: ToastController,
    private loadingCtrl: LoadingController
  ) {
    this.handleBackButton();
  }

  async ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      const loading = await this.loadingCtrl.create({
        message: 'Cargando tarea...',
        spinner: 'crescent'
      });
      await loading.present();
      try {
        const t = await this.taskService.getTaskById(id);
        if (t) this.task = t;
      } catch (err) {
        await this.showToast('Error al cargar la tarea', 'danger');
        this.navCtrl.navigateBack('/home');
      } finally {
        await loading.dismiss();
      }
    }
  }

  async cancel() {
    await Haptics.impact({ style: ImpactStyle.Light });
    this.navCtrl.navigateBack('/home');
  }

  async updateTask() {
    if (!this.task.titulo?.trim() || !this.task.descripcion?.trim() || !this.task.categoria?.trim()) {
      await this.showToast('Por favor completa todos los campos', 'danger');
      return;
    }

    const loading = await this.loadingCtrl.create({
      message: 'Actualizando tarea...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      await this.taskService.updateTask(this.task);
      await Haptics.impact({ style: ImpactStyle.Medium });
      await this.showToast('Tarea actualizada con éxito', 'success');
      this.navCtrl.navigateBack('/home');
    } catch (err) {
      await this.showToast('Error al actualizar la tarea', 'danger');
    } finally {
      await loading.dismiss();
    }
  }

  private async showToast(message: string, color: string) {
    const toast = await this.toastCtrl.create({
      message,
      duration: 2000,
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