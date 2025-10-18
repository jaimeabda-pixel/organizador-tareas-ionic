export interface Task {
  id?: string;
  titulo: string;
  descripcion: string;
  categoria: string;
  prioridad: string;
  completada: boolean;
  fecha_vencimiento?: string;
  fadeOut?: boolean;
}

export interface SQLiteTask {
  id?: number; // Hacer id opcional, ya que no se necesita al insertar
  titulo: string;
  descripcion: string;
  categoria: string;
  prioridad: string;
  completada: number;
  fecha_vencimiento?: string;
}