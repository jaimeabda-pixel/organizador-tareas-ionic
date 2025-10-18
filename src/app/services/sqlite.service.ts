import { Injectable } from '@angular/core';
import { CapacitorSQLite, SQLiteDBConnection, SQLiteConnection } from '@capacitor-community/sqlite';
import { SQLiteTask } from '../models/task.model';

@Injectable({
  providedIn: 'root'
})
export class SqliteService {
  private sqlite: SQLiteConnection;
  private db: SQLiteDBConnection | null = null;
  private dbName = 'tasks_db';

  constructor() {
    this.sqlite = new SQLiteConnection(CapacitorSQLite);
  }

  async initDB() {
    try {
      console.log('Inicializando base de datos para Android...');
      const ret = await this.sqlite.checkConnectionsConsistency();
      const isConn = (await this.sqlite.isConnection(this.dbName, false)).result;

      if (ret.result && isConn) {
        this.db = await this.sqlite.retrieveConnection(this.dbName, false);
        console.log('Conexión a la base de datos recuperada');
      } else {
        this.db = await this.sqlite.createConnection(
          this.dbName,
          false,
          'no-encryption',
          1,
          false
        );
        console.log('Conexión a la base de datos creada');
      }

      if (!this.db) {
        throw new Error('No se pudo inicializar la conexión a la base de datos');
      }

      await this.db.open();
      console.log('Base de datos abierta');

      // Crear o verificar la tabla tasks
      await this.db.execute(`
        CREATE TABLE IF NOT EXISTS tasks (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          titulo TEXT,
          descripcion TEXT,
          categoria TEXT,
          prioridad TEXT,
          completada INTEGER,
          fecha_vencimiento TEXT
        )
      `);
      console.log('Tabla tasks creada o ya existente');

      // Migración: Añadir columna fecha_vencimiento si no existe
      try {
        await this.db.execute(`ALTER TABLE tasks ADD COLUMN fecha_vencimiento TEXT`);
        console.log('Columna fecha_vencimiento añadida a la tabla tasks');
      } catch (e: any) {
        // Verificar si el error es por columna duplicada
        if (e && typeof e === 'object' && 'message' in e && e.message.indexOf('duplicate column name') === -1) {
          console.error('Error al intentar añadir columna fecha_vencimiento:', e);
          throw e;
        }
      }

      console.log('Tabla tasks verificada y migrada si es necesario');
    } catch (err) {
      console.error('❌ Error inicializando SQLite en Android:', err);
      throw err;
    }
  }

  async getTasks(): Promise<SQLiteTask[]> {
    if (!this.db) {
      console.log('Base de datos no inicializada. Inicializando...');
      await this.initDB();
      if (!this.db) {
        throw new Error('No se pudo inicializar la base de datos');
      }
    }
    try {
      const result = await this.db.query('SELECT * FROM tasks');
      console.log('Tareas obtenidas:', result.values);
      return result.values as SQLiteTask[] ?? [];
    } catch (err) {
      console.error('❌ Error al obtener tareas:', err);
      throw err;
    }
  }

  async addTask(task: SQLiteTask) {
    if (!this.db) {
      console.log('Base de datos no inicializada. Inicializando...');
      await this.initDB();
      if (!this.db) {
        throw new Error('No se pudo inicializar la base de datos');
      }
    }
    try {
      const completada = task.completada ? 1 : 0;
      const sql = `INSERT INTO tasks (titulo, descripcion, categoria, prioridad, completada, fecha_vencimiento)
                   VALUES (?, ?, ?, ?, ?, ?)`;
      console.log('Ejecutando SQL para añadir tarea en Android:', sql, task);
      await this.db.run(sql, [
        task.titulo || '',
        task.descripcion || '',
        task.categoria || '',
        task.prioridad || 'media',
        completada,
        task.fecha_vencimiento || null
      ]);
      console.log('Tarea añadida en Android:', task);
    } catch (err) {
      console.error('❌ Error al añadir tarea en Android:', err);
      throw err;
    }
  }

  async updateTask(task: SQLiteTask) {
    if (!this.db) {
      console.log('Base de datos no inicializada. Inicializando...');
      await this.initDB();
      if (!this.db) {
        throw new Error('No se pudo inicializar la base de datos');
      }
    }
    try {
      const completada = task.completada ? 1 : 0;
      const sql = `UPDATE tasks 
                   SET titulo=?, descripcion=?, categoria=?, prioridad=?, completada=?, fecha_vencimiento=? 
                   WHERE id=?`;
      await this.db.run(sql, [
        task.titulo || '',
        task.descripcion || '',
        task.categoria || '',
        task.prioridad || 'media',
        completada,
        task.fecha_vencimiento || null,
        task.id
      ]);
      console.log('Tarea actualizada:', task);
    } catch (err) {
      console.error('❌ Error al actualizar tarea:', err);
      throw err;
    }
  }

  async deleteTask(id: number) {
    if (!this.db) {
      console.log('Base de datos no inicializada. Inicializando...');
      await this.initDB();
      if (!this.db) {
        throw new Error('No se pudo inicializar la base de datos');
      }
    }
    try {
      await this.db.run(`DELETE FROM tasks WHERE id=?`, [id]);
      console.log('Tarea eliminada:', id);
    } catch (err) {
      console.error('❌ Error al eliminar tarea:', err);
      throw err;
    }
  }

  async completeTask(id: number) {
    if (!this.db) {
      console.log('Base de datos no inicializada. Inicializando...');
      await this.initDB();
      if (!this.db) {
        throw new Error('No se pudo inicializar la base de datos');
      }
    }
    try {
      await this.db.run(`UPDATE tasks SET completada=1 WHERE id=?`, [id]);
      console.log('Tarea marcada como completada:', id);
    } catch (err) {
      console.error('❌ Error al marcar tarea como completada:', err);
      throw err;
    }
  }
}