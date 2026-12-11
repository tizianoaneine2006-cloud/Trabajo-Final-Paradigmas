
import { randomUUID } from "node:crypto";

export enum EstadoTarea {
    PENDIENTE = "Pendiente",
    EN_PROGRESO = "En progreso",
    COMPLETADA = "Completada",
    CANCELADA = "Cancelada"
}

export enum Prioridad {
    BAJA = "Baja",
    MEDIA = "Media",
    ALTA = "Alta"
}

export enum Dificultad {
    FACIL = "Fácil",
    MEDIA = "Media",
    DIFICIL = "Difícil"
}

export interface DatosTarea {
    titulo: string;
    descripcion: string;
    prioridad: Prioridad;
    dificultad: Dificultad;
    fechaVencimiento: Date | null;
}

export interface DatosTareaGuardada extends Omit<DatosTarea, "fechaVencimiento"> {
    fechaVencimiento: string | null;
    id: string;
    estado: EstadoTarea;
    fechaCreacion: string;
    fechaUltimaEdicion?: string;
    tareasRelacionadas: string[];
    eliminada: boolean;
}

/** Representa una tarea y concentra las operaciones propias de su estado. */
export class Tarea {
    private readonly id: string;
    private titulo: string;
    private descripcion: string;
    private prioridad: Prioridad;
    private dificultad: Dificultad;
    private estado: EstadoTarea;
    private fechaCreacion: Date;
    private fechaUltimaEdicion: Date;
    private fechaVencimiento: Date | null;
    private tareasRelacionadas: string[];
    private eliminada: boolean;

    constructor(datos: DatosTarea, guardada?: DatosTareaGuardada) {
        this.id = guardada?.id ?? randomUUID();
        this.titulo = datos.titulo;
        this.descripcion = datos.descripcion;
        this.prioridad = datos.prioridad;
        this.dificultad = datos.dificultad;
        this.estado = guardada?.estado ?? EstadoTarea.PENDIENTE;
        this.fechaCreacion = guardada ? new Date(guardada.fechaCreacion) : new Date();
        this.fechaUltimaEdicion = guardada?.fechaUltimaEdicion
            ? new Date(guardada.fechaUltimaEdicion)
            : new Date(this.fechaCreacion);
        this.fechaVencimiento = datos.fechaVencimiento
            ? new Date(datos.fechaVencimiento)
            : null;
        this.tareasRelacionadas = guardada?.tareasRelacionadas ?? [];
        this.eliminada = guardada?.eliminada ?? false;
    }

    getId(): string { return this.id; }
    getTitulo(): string { return this.titulo; }
    getDescripcion(): string { return this.descripcion; }
    getPrioridad(): Prioridad { return this.prioridad; }
    getDificultad(): Dificultad { return this.dificultad; }
    getEstado(): EstadoTarea { return this.estado; }
    getFechaCreacion(): Date { return new Date(this.fechaCreacion); }
    getFechaUltimaEdicion(): Date { return new Date(this.fechaUltimaEdicion); }
    getFechaVencimiento(): Date | null {
        return this.fechaVencimiento ? new Date(this.fechaVencimiento) : null;
    }
    getTareasRelacionadas(): string[] { return [...this.tareasRelacionadas]; }
    estaEliminada(): boolean { return this.eliminada; }

    actualizarDatos(datos: Partial<DatosTarea>): void {
        let huboCambios = false;

        if (datos.titulo !== undefined && datos.titulo !== this.titulo) {
            this.titulo = datos.titulo;
            huboCambios = true;
        }

        if (datos.descripcion !== undefined && datos.descripcion !== this.descripcion) {
            this.descripcion = datos.descripcion;
            huboCambios = true;
        }

        if (datos.prioridad !== undefined && datos.prioridad !== this.prioridad) {
            this.prioridad = datos.prioridad;
            huboCambios = true;
        }

        if (datos.dificultad !== undefined && datos.dificultad !== this.dificultad) {
            this.dificultad = datos.dificultad;
            huboCambios = true;
        }

        if (datos.fechaVencimiento !== undefined) {
            const nuevaFecha = datos.fechaVencimiento
                ? new Date(datos.fechaVencimiento)
                : null;

            const fechaActual = this.fechaVencimiento?.getTime() ?? null;
            const fechaNueva = nuevaFecha?.getTime() ?? null;

            if (fechaActual !== fechaNueva) {
                this.fechaVencimiento = nuevaFecha;
                huboCambios = true;
            }
        }

        if (huboCambios) {
            this.fechaUltimaEdicion = new Date();
        }
    }

    cambiarEstado(estado: EstadoTarea): void {
        if (this.estado !== estado) {
            this.estado = estado;
            this.fechaUltimaEdicion = new Date();
        }
    }

    marcarComoEliminada(): void { this.eliminada = true; }

    agregarTareaRelacionada(id: string): void {
        if (id !== this.id && !this.tareasRelacionadas.includes(id)) this.tareasRelacionadas.push(id);
    }

    obtenerDatosGuardados(): DatosTareaGuardada {
        return {
            id: this.id, titulo: this.titulo, descripcion: this.descripcion,
            prioridad: this.prioridad, dificultad: this.dificultad,
            estado: this.estado, fechaCreacion: this.fechaCreacion.toISOString(),
            fechaUltimaEdicion: this.fechaUltimaEdicion.toISOString(),
            fechaVencimiento: this.fechaVencimiento?.toISOString() ?? null,
            tareasRelacionadas: [...this.tareasRelacionadas], eliminada: this.eliminada
        };
    }
}
