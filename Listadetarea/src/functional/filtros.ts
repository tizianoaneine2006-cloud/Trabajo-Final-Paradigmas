import { Tarea, EstadoTarea, Prioridad, Dificultad } from "../models/Tarea.js";

export const filtrarPorEstado = (tareas: Tarea[], estado: EstadoTarea): Tarea[] => tareas.filter(t => !t.estaEliminada() && t.getEstado() === estado);
export const filtrarPorPrioridad = (tareas: Tarea[], prioridad: Prioridad): Tarea[] => tareas.filter(t => !t.estaEliminada() && t.getPrioridad() === prioridad);
export const filtrarPorDificultad = (tareas: Tarea[], dificultad: Dificultad): Tarea[] => tareas.filter(t => !t.estaEliminada() && t.getDificultad() === dificultad);
export const obtenerTareasPendientes = (tareas: Tarea[]): Tarea[] => filtrarPorEstado(tareas, EstadoTarea.PENDIENTE);
