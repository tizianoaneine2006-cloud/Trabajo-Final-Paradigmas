
import { Tarea, type DatosTarea, type DatosTareaGuardada, EstadoTarea } from "../models/Tarea.js";
import { Persistencia } from "../storage/Persistencia.js";

/** Coordina las operaciones del sistema sin encargarse de la interfaz. */
export class GestorTareas {
    private tareas: Tarea[] = [];
    constructor(private readonly persistencia: Persistencia) {}

    async inicializar(): Promise<void> { this.tareas = await this.persistencia.cargar(); }
    obtenerTareas(): Tarea[] { return this.tareas.filter(tarea => !tarea.estaEliminada()); }
    buscarPorId(id: string): Tarea | undefined {
        return this.tareas.find(tarea => tarea.getId() === id && !tarea.estaEliminada());
    }

    async crearTarea(datos: DatosTarea): Promise<Tarea> {
        const tarea = new Tarea(datos);
        this.tareas.push(tarea);
        await this.guardar();
        return tarea;
    }

    async modificarTarea(id: string, datos: Partial<DatosTarea>): Promise<void> {
        const tarea = this.exigirTarea(id);
        tarea.actualizarDatos(datos);
        await this.guardar();
    }

    async cambiarEstado(id: string, estado: EstadoTarea): Promise<void> {
        this.exigirTarea(id).cambiarEstado(estado);
        await this.guardar();
    }

    async eliminarTarea(id: string): Promise<void> {
        this.exigirTarea(id).marcarComoEliminada();
        await this.guardar();
    }

    async relacionarTareas(idTarea: string, idRelacionada: string): Promise<void> {
        const primera = this.exigirTarea(idTarea);
        const segunda = this.exigirTarea(idRelacionada);
        if (idTarea === idRelacionada) throw new Error("Una tarea no puede relacionarse consigo misma.");
        primera.agregarTareaRelacionada(idRelacionada);
        segunda.agregarTareaRelacionada(idTarea);
        await this.guardar();
    }

    private exigirTarea(id: string): Tarea {
        const tarea = this.buscarPorId(id);
        if (!tarea) throw new Error("No se encontró una tarea activa con ese ID.");
        return tarea;
    }
    private async guardar(): Promise<void> { await this.persistencia.guardar(this.tareas); }
}
