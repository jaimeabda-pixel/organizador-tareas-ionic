import { Injectable } from '@angular/core';
import { Task, SQLiteTask } from '../models/task.model';
import { SqliteService } from './sqlite.service';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  constructor(private sqliteService: SqliteService) {
    this.initDB().catch(err => console.error('Error inicializando TaskService en Android:', err));
  }

  async initDB() {
    console.log('Inicializando base de datos desde TaskService en Android...');
    await this.sqliteService.initDB();
  }

  async getTasks(): Promise<Task[]> {
    try {
      const tasks = await this.sqliteService.getTasks();
      const mappedTasks = tasks.map((t: SQLiteTask) => ({
        id: t.id?.toString(),
        titulo: t.titulo,
        descripcion: t.descripcion,
        categoria: t.categoria,
        prioridad: t.prioridad,
        completada: t.completada === 1, // Simplificamos la comparación
        fecha_vencimiento: t.fecha_vencimiento,
        fadeOut: false
      }));
      console.log('Tareas mapeadas en Android:', mappedTasks);
      return mappedTasks;
    } catch (err) {
      console.error('Error en getTasks en Android:', err);
      throw err;
    }
  }

  async addTask(task: Task) {
    try {
      console.log('Añadiendo tarea desde TaskService en Android:', task);
      const sqliteTask: SQLiteTask = {
        titulo: task.titulo,
        descripcion: task.descripcion,
        categoria: task.categoria,
        prioridad: task.prioridad,
        completada: task.completada ? 1 : 0,
        fecha_vencimiento: task.fecha_vencimiento
      };
      await this.sqliteService.addTask(sqliteTask);
      console.log('Tarea añadida exitosamente en Android');
    } catch (err) {
      console.error('Error al añadir tarea en Android:', err);
      throw err;
    }
  }

  async getTaskById(id: string): Promise<Task | undefined> {
    try {
      const tasks = await this.getTasks();
      const task = tasks.find(t => t.id === id);
      console.log('Tarea encontrada por ID en Android:', task);
      return task;
    } catch (err) {
      console.error('Error al obtener tarea por ID en Android:', err);
      throw err;
    }
  }

  async updateTask(task: Task) {
    try {
      console.log('Actualizando tarea desde TaskService en Android:', task);
      if (!task.id) {
        throw new Error('ID de tarea requerido para actualizar');
      }
      await this.sqliteService.updateTask({
        id: Number(task.id),
        titulo: task.titulo,
        descripcion: task.descripcion,
        categoria: task.categoria,
        prioridad: task.prioridad,
        completada: task.completada ? 1 : 0,
        fecha_vencimiento: task.fecha_vencimiento
      });
      console.log('Tarea actualizada exitosamente en Android');
    } catch (err) {
      console.error('Error al actualizar tarea en Android:', err);
      throw err;
    }
  }

  async deleteTask(id: string) {
    try {
      console.log('Eliminando tarea desde TaskService en Android:', id);
      await this.sqliteService.deleteTask(Number(id));
      console.log('Tarea eliminada exitosamente en Android');
    } catch (err) {
      console.error('Error al eliminar tarea en Android:', err);
      throw err;
    }
  }

  async markCompleted(id: string) {
    try {
      console.log('Marcando tarea como completada desde TaskService en Android:', id);
      await this.sqliteService.completeTask(Number(id));
      console.log('Tarea marcada como completada exitosamente en Android');
    } catch (err) {
      console.error('Error al marcar tarea como completada en Android:', err);
      throw err;
    }
  }
}