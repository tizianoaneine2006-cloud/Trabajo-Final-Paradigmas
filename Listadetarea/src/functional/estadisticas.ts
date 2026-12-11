import { Tarea, EstadoTarea, Dificultad } from "../models/Tarea.js";

const activas = (tareas: Tarea[]): Tarea[] => tareas.filter(t => !t.estaEliminada());
export const obtenerTotalTareas = (tareas: Tarea[]): number => activas(tareas).length;
export function contarPorEstado(tareas: Tarea[]): Record<EstadoTarea, number> {
    return Object.fromEntries(Object.values(EstadoTarea).map(e => [e, activas(tareas).filter(t => t.getEstado() === e).length])) as Record<EstadoTarea, number>;
}
export function porcentajePorEstado(tareas: Tarea[]): Record<EstadoTarea, number> {
    const total = obtenerTotalTareas(tareas);
    const cantidades = contarPorEstado(tareas);
    return Object.fromEntries(Object.values(EstadoTarea).map(e => [e, total ? cantidades[e] * 100 / total : 0])) as Record<EstadoTarea, number>;
}
export function contarPorDificultad(tareas: Tarea[]): Record<Dificultad, number> {
    return Object.fromEntries(Object.values(Dificultad).map(d => [d, activas(tareas).filter(t => t.getDificultad() === d).length])) as Record<Dificultad, number>;
}
export function porcentajePorDificultad(tareas: Tarea[]): Record<Dificultad, number> {
    const total = obtenerTotalTareas(tareas);
    const cantidades = contarPorDificultad(tareas);
    return Object.fromEntries(Object.values(Dificultad).map(d => [d, total ? cantidades[d] * 100 / total : 0])) as Record<Dificultad, number>;
}
