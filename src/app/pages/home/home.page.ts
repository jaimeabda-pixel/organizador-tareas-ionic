import { Component, ChangeDetectorRef } from '@angular/core';
import { IonicModule, NavController, ToastController, LoadingController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../../services/task.service';
import { Task } from '../../models/task.model';
import { App } from '@capacitor/app';
import { Haptics, ImpactStyle } from '@capacitor/haptics';

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule],
})
export class HomePage {
  tareas: Task[] = [];
  showTooltip = false;

  constructor(
    private taskService: TaskService,
    private navCtrl: NavController,
    private toastCtrl: ToastController,
    private loadingCtrl: LoadingController,
    private ref: ChangeDetectorRef
  ) {
    this.handleBackButton();
  }

  async ionViewWillEnter() {
    const loading = await this.loadingCtrl.create({
      message: 'Cargando tareas...',
      spinner: 'crescent'
    });
    await loading.present();
    try {
      await this.taskService.initDB();
      this.tareas = await this.taskService.getTasks();
      console.log('Tareas cargadas:', this.tareas);
      this.showTooltip = this.tareas.length === 0; // Mostrar tooltip si no hay tareas
      console.log('showTooltip:', this.showTooltip);
      this.ref.detectChanges();
    } catch (err) {
      console.error('Error al cargar tareas:', err);
      await this.showToast('Error al cargar las tareas', 'danger');
    } finally {
      await loading.dismiss();
    }
  }

  async handleFabClick() {
    this.showTooltip = false; // Ocultar tooltip al presionar FAB
    console.log('FAB clicado, showTooltip:', this.showTooltip);
    this.ref.detectChanges();
    await Haptics.impact({ style: ImpactStyle.Light }).catch(err => {
      console.error('Error en haptics:', err);
    });
    this.navCtrl.navigateForward('/add-task');
  }

  getPriorityClass(prioridad: string) {
    return prioridad === 'alta' ? 'priority-high' :
           prioridad === 'media' ? 'priority-medium' : 'priority-low';
  }

  getPriorityColor(prioridad: string) {
    return prioridad === 'alta' ? 'danger' :
           prioridad === 'media' ? 'warning' : 'success';
  }

  async markCompletedAnimated(t: Task) {
    const loading = await this.loadingCtrl.create({
      message: 'Actualizando tarea...',
      spinner: 'crescent'
    });
    await loading.present();
    try {
      t.completada = true;
      await this.taskService.updateTask(t);
      await Haptics.impact({ style: ImpactStyle.Medium });
      await this.showToast('Tarea marcada como completada', 'success');
    } catch (err) {
      await this.showToast('Error al marcar la tarea', 'danger');
    } finally {
      await loading.dismiss();
    }
  }

  async deleteTaskAnimated(id: string) {
    const index = this.tareas.findIndex(t => t.id === id);
    if (index > -1) {
      const item = this.tareas[index];
      item.fadeOut = true;
      await Haptics.impact({ style: ImpactStyle.Light });
      setTimeout(async () => {
        try {
          await this.taskService.deleteTask(id);
          this.tareas.splice(index, 1);
          await this.showToast('Tarea eliminada', 'danger');
          this.showTooltip = this.tareas.length === 0; // Mostrar tooltip si no quedan tareas
          console.log('Tareas después de eliminar:', this.tareas, 'showTooltip:', this.showTooltip);
          this.ref.detectChanges();
        } catch (err) {
          await this.showToast('Error al eliminar la tarea', 'danger');
        }
      }, 400);
    }
  }

  editTask(t: Task) {
    this.navCtrl.navigateForward(`/edit-task/${t.id}`);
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
    App.addListener('backButton', ({ canGoBack }) => {
      if (canGoBack) {
        this.navCtrl.back();
      } else {
        App.minimizeApp();
      }
    });
  }
}