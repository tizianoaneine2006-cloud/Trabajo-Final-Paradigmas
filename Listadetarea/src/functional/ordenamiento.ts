
import { Tarea, Dificultad } from "../models/Tarea.js";

export const ordenarPorTitulo = (tareas: Tarea[]): Tarea[] => [...tareas].sort((a, b) => a.getTitulo().localeCompare(b.getTitulo(), "es"));

export const ordenarPorVencimiento = (tareas: Tarea[]): Tarea[] => [...tareas].sort((a, b) => {
    const fechaA = a.getFechaVencimiento();
    const fechaB = b.getFechaVencimiento();

    if (fechaA === null && fechaB === null) return 0;
    if (fechaA === null) return 1;
    if (fechaB === null) return -1;

    return fechaA.getTime() - fechaB.getTime();
});

export const ordenarPorCreacion = (tareas: Tarea[]): Tarea[] => [...tareas].sort((a, b) => a.getFechaCreacion().getTime() - b.getFechaCreacion().getTime());

const nivelDificultad: Record<Dificultad, number> = { [Dificultad.FACIL]: 1, [Dificultad.MEDIA]: 2, [Dificultad.DIFICIL]: 3 };

export const ordenarPorDificultad = (tareas: Tarea[]): Tarea[] => [...tareas].sort((a, b) => nivelDificultad[a.getDificultad()] - nivelDificultad[b.getDificultad()]);
