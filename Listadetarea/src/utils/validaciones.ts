
import { Dificultad, Prioridad, type DatosTarea } from "../models/Tarea.js";

export function validarDatosTarea(datos: DatosTarea): string[] {
    const errores: string[] = [];

    if (!datos.titulo.trim()) errores.push("El titulo no puede estar vacio.");
    if (datos.titulo.length > 100) errores.push("El titulo no puede superar los 100 caracteres.");
    if (datos.descripcion.length > 500) errores.push("La descripcion no puede superar los 500 caracteres.");
    if (!Object.values(Prioridad).includes(datos.prioridad)) errores.push("La prioridad no es valida.");
    if (!Object.values(Dificultad).includes(datos.dificultad)) errores.push("La dificultad no es valida.");

    if (
        datos.fechaVencimiento !== null &&
        (!(datos.fechaVencimiento instanceof Date) ||
        Number.isNaN(datos.fechaVencimiento.getTime()))
    ) {
        errores.push("La fecha de vencimiento no es valida.");
    }

    return errores;
}

export function validarFechaTexto(texto: string): boolean {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) {
        return false;
    }

    const [anio, mes, dia] = texto.split("-").map(Number);
    const fecha = new Date(Date.UTC(anio!, mes! - 1, dia!));

    return fecha.getUTCFullYear() === anio
        && fecha.getUTCMonth() === mes! - 1
        && fecha.getUTCDate() === dia;
}
