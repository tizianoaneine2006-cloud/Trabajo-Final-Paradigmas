
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";
import { Tarea, EstadoTarea, Prioridad, Dificultad } from "./models/Tarea.js";
import type { DatosTarea } from "./models/Tarea.js";
import { GestorTareas } from "./services/GestorTareas.js";
import { Persistencia } from "./storage/Persistencia.js";
import { filtrarPorEstado, filtrarPorPrioridad, filtrarPorDificultad } from "./functional/filtros.js";
import { ordenarPorTitulo, ordenarPorVencimiento, ordenarPorCreacion, ordenarPorDificultad } from "./functional/ordenamiento.js";
import { obtenerTotalTareas, contarPorEstado, porcentajePorEstado, contarPorDificultad, porcentajePorDificultad } from "./functional/estadisticas.js";
import { obtenerTareasPrioritarias, obtenerTareasVencidas, obtenerTareasRelacionadas } from "./logic/consultas.js";
import { validarDatosTarea, validarFechaTexto } from "./utils/validaciones.js";

const terminal = createInterface({
    input: process.stdin,
    output: process.stdout
});

const rutaDatos = fileURLToPath(
    new URL("../data/tareas.json", import.meta.url)
);

const persistencia = new Persistencia(rutaDatos);
const gestor = new GestorTareas(persistencia);

/** Convierte la dificultad en una representación visual sencilla. */
function mostrarDificultadVisual(dificultad: Dificultad): string {
    const estrellas: Record<Dificultad, string> = {
        [Dificultad.FACIL]: "★☆☆",
        [Dificultad.MEDIA]: "★★☆",
        [Dificultad.DIFICIL]: "★★★"
    };
    return `${dificultad} ${estrellas[dificultad]}`;
}


/**
 * Muestra las tareas recibidas por pantalla.
 */
function mostrarTareas(tareas: Tarea[]): void {
    if (tareas.length === 0) {
        console.log("\nNo hay tareas para mostrar.");
        return;
    }

    tareas.forEach((tarea, indice) => {
        console.log(`\n--- Tarea ${indice + 1} ---`);
        console.log(`ID: ${tarea.getId()}`);
        console.log(`Título: ${tarea.getTitulo()}`);
        console.log(`Descripción: ${tarea.getDescripcion()}`);
        console.log(`Estado: ${tarea.getEstado()}`);
        console.log(`Prioridad: ${tarea.getPrioridad()}`);
        console.log(`Dificultad: ${mostrarDificultadVisual(tarea.getDificultad())}`);
        console.log(`Creación: ${tarea.getFechaCreacion().toLocaleDateString()}`);

        const vencimiento = tarea.getFechaVencimiento();

        console.log(
            `Vencimiento: ${vencimiento ? vencimiento.toLocaleDateString() : "Sin fecha"}`
        );
    });
}


/**
 * Muestra los detalles completos de una tarea.
 */
async function mostrarDetallesTarea(): Promise<void> {
    const id = await terminal.question("Ingresá el ID de la tarea: ");
    const tarea = gestor.buscarPorId(id);

    if (!tarea) {
        console.log("No se encontró la tarea.");
        return;
    }

    const vencimiento = tarea.getFechaVencimiento();

    console.log("\n========== DETALLES DE LA TAREA ==========");
    console.log(`ID: ${tarea.getId()}`);
    console.log(`Título: ${tarea.getTitulo()}`);
    console.log(`Descripción: ${tarea.getDescripcion()}`);
    console.log(`Estado: ${tarea.getEstado()}`);
    console.log(`Prioridad: ${tarea.getPrioridad()}`);
    console.log(`Dificultad: ${mostrarDificultadVisual(tarea.getDificultad())}`);
    console.log(`Creación: ${tarea.getFechaCreacion().toLocaleString()}`);
    console.log(`Última edición: ${tarea.getFechaUltimaEdicion().toLocaleString()}`);
    console.log(`Vencimiento: ${vencimiento ? vencimiento.toLocaleDateString() : "Sin fecha"}`);

    console.log("==========================================");
}


/**
 * Solicita una opción numérica al usuario.
 */
async function pedirOpcion(mensaje: string, cantidad: number): Promise<number> {
    const respuesta = await terminal.question(mensaje);
    const opcion = Number(respuesta);

    if (!Number.isInteger(opcion) || opcion < 1 || opcion > cantidad) {
        throw new Error("La opción ingresada no es válida.");
    }

    return opcion;
}


/**
 * Crea una nueva tarea.
 */
async function crearTarea(): Promise<void> {
    const titulo = await terminal.question("Título: ");
    const descripcion = await terminal.question("Descripción: ");

    console.log("\nPrioridad:");
    console.log("1. Baja");
    console.log("2. Media");
    console.log("3. Alta");

    const opcionPrioridad = await pedirOpcion("Elegí una opción: ", 3);

    const prioridades = [
        Prioridad.BAJA,
        Prioridad.MEDIA,
        Prioridad.ALTA
    ];

    console.log("\nDificultad:");
    console.log("1. Fácil");
    console.log("2. Media");
    console.log("3. Difícil");

    const opcionDificultad = await pedirOpcion("Elegí una opción: ", 3);

    const dificultades = [
        Dificultad.FACIL,
        Dificultad.MEDIA,
        Dificultad.DIFICIL
    ];

    const fechaTexto = await terminal.question(
        "Fecha de vencimiento (AAAA-MM-DD, dejar vacio si no tiene): "
    );

    if (fechaTexto.trim() && !validarFechaTexto(fechaTexto.trim())) {
        console.log("La fecha de vencimiento no es valida.");
        return;
    }

    const datos: DatosTarea = {
        titulo,
        descripcion,
        prioridad: prioridades[opcionPrioridad - 1]!,
        dificultad: dificultades[opcionDificultad - 1]!,
        fechaVencimiento: fechaTexto.trim()
            ? new Date(`${fechaTexto.trim()}T12:00:00`)
            : null
    };

    const errores = validarDatosTarea(datos);

    if (errores.length > 0) {
        errores.forEach(error => console.log(error));
        return;
    }

    const nuevaTarea = await gestor.crearTarea(datos);

    console.log("\nTarea creada correctamente.");
    console.log(`Identificador: ${nuevaTarea.getId()}`);
}


/** Busca tareas cuyo título contenga el texto ingresado. */
async function buscarTareas(): Promise<void> {
    const texto = (await terminal.question("Palabra o frase a buscar: ")).trim().toLocaleLowerCase("es");

    if (!texto) {
        console.log("Ingresá un texto para realizar la búsqueda.");
        return;
    }

    const resultados = gestor.obtenerTareas().filter(tarea =>
        tarea.getTitulo().toLocaleLowerCase("es").includes(texto)
    );

    if (resultados.length === 0) {
        console.log("No se encontraron tareas con ese texto.");
    } else {
        mostrarTareas(resultados);
    }
}


/**
 * Modifica los datos de una tarea.
 */


async function modificarTarea(): Promise<void> {
    const id = await terminal.question("Ingresa el ID de la tarea: ");
    const tarea = gestor.buscarPorId(id);

    if (!tarea) {
        console.log("No se encontro la tarea.");
        return;
    }

    console.log("\nDeja vacio un campo para conservar su valor actual.");
    console.log("Ingresa '-' en la fecha para quitar el vencimiento.");
    console.log("Ingresa '-' en la descripcion para borrarla.");

    const titulo = await terminal.question("Nuevo titulo: ");
    const descripcion = await terminal.question("Nueva descripcion: ");

    console.log("\nEstado actual: " + tarea.getEstado());
    console.log("1. Pendiente");
    console.log("2. En progreso");
    console.log("3. Completada");
    console.log("4. Cancelada");

    const estados = [
        EstadoTarea.PENDIENTE,
        EstadoTarea.EN_PROGRESO,
        EstadoTarea.COMPLETADA,
        EstadoTarea.CANCELADA
    ];

    let opcionEstado = await terminal.question("Nuevo estado: ");

    while (
        opcionEstado.trim() &&
        (
            !Number.isInteger(Number(opcionEstado)) ||
            Number(opcionEstado) < 1 ||
            Number(opcionEstado) > 4
        )
    ) {
        console.log("El estado ingresado no es valido.");
        opcionEstado = await terminal.question("Ingresa un estado valido: ");
    }

    console.log("\nPrioridad actual: " + tarea.getPrioridad());
    console.log("1. Baja");
    console.log("2. Media");
    console.log("3. Alta");

    const prioridades = [
        Prioridad.BAJA,
        Prioridad.MEDIA,
        Prioridad.ALTA
    ];

    let opcionPrioridad = await terminal.question("Nueva prioridad: ");

    while (
        opcionPrioridad.trim() &&
        (
            !Number.isInteger(Number(opcionPrioridad)) ||
            Number(opcionPrioridad) < 1 ||
            Number(opcionPrioridad) > 3
        )
    ) {
        console.log("La prioridad ingresada no es valida.");
        opcionPrioridad = await terminal.question("Ingresa una prioridad valida: ");
    }

    console.log("\nDificultad actual: " + tarea.getDificultad());
    console.log("1. Facil");
    console.log("2. Media");
    console.log("3. Dificil");

    const dificultades = [
        Dificultad.FACIL,
        Dificultad.MEDIA,
        Dificultad.DIFICIL
    ];

    let opcionDificultad = await terminal.question("Nueva dificultad: ");

    while (
        opcionDificultad.trim() &&
        (
            !Number.isInteger(Number(opcionDificultad)) ||
            Number(opcionDificultad) < 1 ||
            Number(opcionDificultad) > 3
        )
    ) {
        console.log("La dificultad ingresada no es valida.");
        opcionDificultad = await terminal.question("Ingresa una dificultad valida: ");
    }

    const fechaTexto = await terminal.question(
        "Nueva fecha de vencimiento (AAAA-MM-DD): "
    );

    const datos: Partial<DatosTarea> = {
        ...(titulo.trim() ? { titulo } : {})
    };

    let nuevoEstado: EstadoTarea | undefined;

    if (opcionEstado.trim()) {
        const seleccion = Number(opcionEstado);
        nuevoEstado = estados[seleccion - 1]!;
    }

    if (descripcion.trim() === "-") {
        datos.descripcion = "";
    } else if (descripcion.trim()) {
        datos.descripcion = descripcion;
    }

    if (opcionPrioridad.trim()) {
        const seleccion = Number(opcionPrioridad);
        datos.prioridad = prioridades[seleccion - 1]!;
    }

    if (opcionDificultad.trim()) {
        const seleccion = Number(opcionDificultad);
        datos.dificultad = dificultades[seleccion - 1]!;
    }

    if (fechaTexto.trim() === "-") {
        datos.fechaVencimiento = null;
    } else if (fechaTexto.trim()) {
        if (!validarFechaTexto(fechaTexto.trim())) {
            console.log("La fecha ingresada no es valida.");
            return;
        }

        const fecha = new Date(`${fechaTexto.trim()}T12:00:00`);
        datos.fechaVencimiento = fecha;
    }

    const datosCompletos: DatosTarea = {
        titulo: datos.titulo ?? tarea.getTitulo(),
        descripcion: datos.descripcion ?? tarea.getDescripcion(),
        prioridad: datos.prioridad ?? tarea.getPrioridad(),
        dificultad: datos.dificultad ?? tarea.getDificultad(),
        fechaVencimiento: datos.fechaVencimiento !== undefined
            ? datos.fechaVencimiento
            : tarea.getFechaVencimiento()
    };

    const errores = validarDatosTarea(datosCompletos);

    if (errores.length > 0) {
        errores.forEach(error => console.log(error));
        return;
    }

    if (Object.keys(datos).length > 0) {
        await gestor.modificarTarea(id, datos);
    }

    if (nuevoEstado !== undefined) {
        await gestor.cambiarEstado(id, nuevoEstado);
    }

    console.log("Tarea modificada correctamente.");
}



/**
 * Cambia el estado de una tarea.
 */
async function cambiarEstado(): Promise<void> {
    const id = await terminal.question("Ingresá el ID de la tarea: ");

    console.log("\n1. Pendiente");
    console.log("2. En progreso");
    console.log("3. Completada");
    console.log("4. Cancelada");

    const opcion = await pedirOpcion("Nuevo estado: ", 4);

    const estados = [
        EstadoTarea.PENDIENTE,
        EstadoTarea.EN_PROGRESO,
        EstadoTarea.COMPLETADA,
        EstadoTarea.CANCELADA
    ];

    await gestor.cambiarEstado(id, estados[opcion - 1]!);

    console.log("Estado actualizado correctamente.");
}


/**
 * Elimina una tarea de manera lógica.
 */
async function eliminarTarea(): Promise<void> {
    const id = await terminal.question("Ingresá el ID de la tarea: ");

    await gestor.eliminarTarea(id);

    console.log("Tarea eliminada correctamente.");
}

/**
 * Permite relacionar dos tareas existentes.
 */
async function relacionarTareas(): Promise<void> {
    const idTarea = await terminal.question("ID de la primera tarea: ");
    const idRelacionada = await terminal.question("ID de la segunda tarea: ");

    await gestor.relacionarTareas(idTarea, idRelacionada);

    console.log("Tareas relacionadas correctamente.");
}

/**
 * Muestra las tareas relacionadas con una tarea específica.
 */
async function consultarTareasRelacionadas(): Promise<void> {
    const id = await terminal.question("Ingresá el ID de la tarea: ");

    const tareasRelacionadas = obtenerTareasRelacionadas(
        gestor.obtenerTareas(),
        id
    );

    console.log("\n--- TAREAS RELACIONADAS ---");
    mostrarTareas(tareasRelacionadas);
}

/**
 * Permite filtrar las tareas.
 */
async function filtrarTareas(): Promise<void> {
    console.log("\n1. Por estado");
    console.log("2. Por prioridad");
    console.log("3. Por dificultad");

    const opcion = await pedirOpcion("Elegí una opción: ", 3);
    const tareas = gestor.obtenerTareas();

    if (opcion === 1) {
        const estados = Object.values(EstadoTarea);

        estados.forEach((estado, indice) => {
            console.log(`${indice + 1}. ${estado}`);
        });

        const seleccion = await pedirOpcion("Estado: ", estados.length);
        mostrarTareas(filtrarPorEstado(tareas, estados[seleccion - 1]!));
    }

    if (opcion === 2) {
        const prioridades = Object.values(Prioridad);

        prioridades.forEach((prioridad, indice) => {
            console.log(`${indice + 1}. ${prioridad}`);
        });

        const seleccion = await pedirOpcion("Prioridad: ", prioridades.length);
        mostrarTareas(filtrarPorPrioridad(tareas, prioridades[seleccion - 1]!));
    }

    if (opcion === 3) {
        const dificultades = Object.values(Dificultad);

        dificultades.forEach((dificultad, indice) => {
            console.log(`${indice + 1}. ${dificultad}`);
        });

        const seleccion = await pedirOpcion("Dificultad: ", dificultades.length);
        mostrarTareas(filtrarPorDificultad(tareas, dificultades[seleccion - 1]!));
    }
}

/**
 * Permite ordenar las tareas.
 */
async function ordenarTareas(): Promise<void> {
    console.log("\n1. Por título");
    console.log("2. Por vencimiento");
    console.log("3. Por creación");
    console.log("4. Por dificultad");

    const opcion = await pedirOpcion("Elegí una opción: ", 4);
    const tareas = gestor.obtenerTareas();

    switch (opcion) {
        case 1:
            mostrarTareas(ordenarPorTitulo(tareas));
            break;
        case 2:
            mostrarTareas(ordenarPorVencimiento(tareas));
            break;
        case 3:
            mostrarTareas(ordenarPorCreacion(tareas));
            break;
        case 4:
            mostrarTareas(ordenarPorDificultad(tareas));
            break;
    }
}

/**
 * Muestra estadísticas generales.
 */
function mostrarEstadisticas(): void {
    const tareas = gestor.obtenerTareas();

    console.log("\n--- ESTADÍSTICAS ---");
    console.log(`Total de tareas: ${obtenerTotalTareas(tareas)}`);

    console.log("\nCantidad por estado:");
    const estados = contarPorEstado(tareas);
    const porcentajes = porcentajePorEstado(tareas);

    Object.values(EstadoTarea).forEach(estado => {
        console.log(
            `${estado}: ${estados[estado]} (${porcentajes[estado].toFixed(1)}%)`
        );
    });

    console.log("\nCantidad por dificultad:");
    const dificultades = contarPorDificultad(tareas);
    const porcentajesDificultad = porcentajePorDificultad(tareas);

    Object.values(Dificultad).forEach(dificultad => {
        console.log(`${dificultad}: ${dificultades[dificultad]} (${porcentajesDificultad[dificultad].toFixed(1)}%)`);
    });
}


 //Muestra consultas especiales.
 
function mostrarConsultas(): void {
    const tareas = gestor.obtenerTareas();

    console.log("\n--- TAREAS PRIORITARIAS ---");
    mostrarTareas(obtenerTareasPrioritarias(tareas));

    console.log("\n--- TAREAS VENCIDAS ---");
    mostrarTareas(obtenerTareasVencidas(tareas));
}

/**
 * Presenta las opciones principales del programa.
 */
function mostrarMenu(): void {
    console.log("\n========== GESTOR DE TAREAS ==========");
    console.log("1. Crear tarea");
    console.log("2. Listar tareas");
    console.log("3. Modificar tarea");
    console.log("4. Cambiar estado");
    console.log("5. Eliminar tarea");
    console.log("6. Filtrar tareas");
    console.log("7. Ordenar tareas");
    console.log("8. Mostrar estadísticas");
    console.log("9. Consultas especiales");
    console.log("10. Relacionar tareas");
    console.log("11. Consultar tareas relacionadas");
    console.log("12. Buscar tarea por título");
    console.log("13. Ver detalles de una tarea");
    console.log("0. Salir");
    console.log("======================================");
}

/**
 * Ejecuta el programa principal.
 */
async function iniciarPrograma(): Promise<void> {
    try {
        await gestor.inicializar();
        console.log("Tareas recuperadas correctamente.");

        let opcion = "";

        while (opcion !== "0") {
            mostrarMenu();
            opcion = await terminal.question("Seleccioná una opción: ");

            try {
                switch (opcion) {
                    case "1":
                        await crearTarea();
                        break;
                    case "2":
                        mostrarTareas(gestor.obtenerTareas());
                        break;
                    case "3":
                        await modificarTarea();
                        break;
                    case "4":
                        await cambiarEstado();
                        break;
                    case "5":
                        await eliminarTarea();
                        break;
                    case "6":
                        await filtrarTareas();
                        break;
                    case "7":
                        await ordenarTareas();
                        break;
                    case "8":
                        mostrarEstadisticas();
                        break;
                    case "9":
                        mostrarConsultas();
                        break;
                    case "10":
                        await relacionarTareas();
                        break;
                    case "11":
                        await consultarTareasRelacionadas();
                        break;
                    case "12":
                        await buscarTareas();
                        break;
                    case "13":
                        await mostrarDetallesTarea();
                        break;
                    case "0":
                        console.log("Saliendo del programa...");
                        break;
                    default:
                        console.log("Opción inválida. Por favor, intentá nuevamente.");
                }
            } catch (error) {
                console.log(
                    error instanceof Error
                        ? error.message
                        : "Ocurrió un error inesperado."
                );
            }
        }
    } catch (error) {
        console.error("No se pudo iniciar el programa:", error);
    } finally {
        terminal.close();
    }
}

iniciarPrograma();
