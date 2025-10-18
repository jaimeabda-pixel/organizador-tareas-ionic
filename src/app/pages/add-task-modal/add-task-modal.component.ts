import { Component, Input, OnInit } from '@angular/core';
import { IonicModule, ModalController } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Task } from '../../models/task.model';

@Component({
  selector: 'app-add-task-modal',
  templateUrl: './add-task-modal.component.html',
  styleUrls: ['./add-task-modal.component.scss'],
  standalone: true,
  imports: [IonicModule, FormsModule, CommonModule],
})
export class AddTaskModalComponent implements OnInit {
  @Input() task?: Task;

  titulo: string = '';
  descripcion: string = '';
  categoria: string = '';
  prioridad: string = 'media';

  showError = false; // muestra mensaje de error visual

  constructor(private modalCtrl: ModalController) {}

  ngOnInit() {
    if (this.task) {
      this.titulo = this.task.titulo;
      this.descripcion = this.task.descripcion;
      this.categoria = this.task.categoria;
      this.prioridad = this.task.prioridad;
    }
  }

  cerrarModal() {
    this.modalCtrl.dismiss();
  }

  agregarTarea() {
    if (!this.titulo.trim() || !this.descripcion.trim() || !this.categoria.trim()) {
      this.showError = true;
      setTimeout(() => (this.showError = false), 2500);
      return;
    }

    const nuevaTarea: Task = {
      id: this.task?.id,
      titulo: this.titulo.trim(),
      descripcion: this.descripcion.trim(),
      categoria: this.categoria.trim(),
      prioridad: this.prioridad,
      completada: this.task?.completada ?? false,
    };

    this.modalCtrl.dismiss(nuevaTarea);
  }
}
