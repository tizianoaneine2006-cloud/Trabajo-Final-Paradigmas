
import { Tarea, Prioridad, EstadoTarea } from "../models/Tarea.js";

// Predicados: cada uno expresa una condición concreta sobre una tarea.
export const esPrioritaria = (tarea: Tarea): boolean => !tarea.estaEliminada() && tarea.getPrioridad() === Prioridad.ALTA;

export const estaVencida = (tarea: Tarea, hoy = new Date()): boolean => {
    const vencimiento = tarea.getFechaVencimiento();

    return !tarea.estaEliminada()
        && vencimiento !== null
        && tarea.getEstado() !== EstadoTarea.COMPLETADA
        && tarea.getEstado() !== EstadoTarea.CANCELADA
        && vencimiento.getTime() < hoy.getTime();
};

export const estaRelacionadaCon = (tarea: Tarea, id: string): boolean => tarea.getTareasRelacionadas().includes(id);

export const obtenerTareasPrioritarias = (tareas: Tarea[]): Tarea[] => tareas.filter(esPrioritaria);
export const obtenerTareasVencidas = (tareas: Tarea[], hoy = new Date()): Tarea[] => tareas.filter(t => estaVencida(t, hoy));
export const obtenerTareasRelacionadas = (tareas: Tarea[], id: string): Tarea[] => tareas.filter(t => !t.estaEliminada() && estaRelacionadaCon(t, id));
