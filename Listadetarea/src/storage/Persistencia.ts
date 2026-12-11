
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { Tarea, type DatosTareaGuardada } from "../models/Tarea.js";

/** Se ocupa exclusivamente de guardar y recuperar tareas en JSON. */
export class Persistencia {
    constructor(private readonly ruta: string) {}

    async cargar(): Promise<Tarea[]> {
        try {
            const contenido = (await readFile(this.ruta, "utf-8")).replace(/^\uFEFF/, "").trim();
            if (!contenido) return [];

            const registros = JSON.parse(contenido) as DatosTareaGuardada[];

            return registros.map(registro => new Tarea({
                titulo: registro.titulo,
                descripcion: registro.descripcion,
                prioridad: registro.prioridad,
                dificultad: registro.dificultad,
                fechaVencimiento: registro.fechaVencimiento
                    ? new Date(registro.fechaVencimiento)
                    : null
            }, registro));

        } catch (error) {
            if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
            throw new Error("No se pudieron recuperar las tareas. Revisá data/tareas.json.");
        }
    }

    async guardar(tareas: Tarea[]): Promise<void> {
        await mkdir(dirname(this.ruta), { recursive: true });
        const contenido = JSON.stringify(tareas.map(tarea => tarea.obtenerDatosGuardados()), null, 2);
        await writeFile(this.ruta, contenido, "utf-8");
    }
}
