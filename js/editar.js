/**
 * OBTENER ID DEL PUNTO A EDITAR
 * Extrae el parámetro 'id' de la URL y lo asigna al campo oculto del formulario
 * Ejemplo: editar.html?id=123
 */
const id = new URLSearchParams(window.location.search).get("id");
document.getElementById("id").value = id;

/**
 * CARGAR DATOS DEL PUNTO DESDE LA API
 * Realiza una solicitud GET a la API para obtener los datos del punto ecológico
 * y los carga en los campos del formulario de edición
 */
async function cargarDatos() {
    // Solicitar datos del punto específico a la API
    const res = await fetch(`api/puntos.php?id=${id}`);
    const p = await res.json();

    // Rellenar los campos del formulario con los datos obtenidos
    document.getElementById("nombre").value = p.nombre;
    document.getElementById("categoria").value = p.categoria;
    document.getElementById("direccion").value = p.direccion;
    document.getElementById("horario").value = p.horario;
}

// Ejecutar la función para cargar datos cuando se abre la página
cargarDatos();

/**
 * GUARDAR CAMBIOS DEL PUNTO ECOLÓGICO
 * Captura el envío del formulario, valida los datos y los envía a la API
 * para actualizar el registro en la base de datos
 */
document.getElementById("formEditar").addEventListener("submit", async (e) => {
    // Prevenir el envío por defecto del formulario
    e.preventDefault();

    // ========== PASO 1: RECOLECTAR DATOS DEL FORMULARIO ==========
    const datos = {
        id,                                           // ID del punto a actualizar
        nombre: nombre.value,                         // Nombre del punto ecológico
        categoria: categoria.value,                   // Tipo de punto (reciclaje, compost, etc)
        direccion: direccion.value,                   // Dirección del punto
        horario: horario.value                        // Horario de atención
    };

    // ========== PASO 2: ENVIAR DATOS A LA API ==========
    const res = await fetch("api/puntos.php", {
        method: "POST",                               // Método POST para actualizar
        headers: { "Content-Type": "application/json" }, // Especificar formato JSON
        body: JSON.stringify(datos)                   // Convertir datos a JSON
    });

    // ========== PASO 3: PROCESAR RESPUESTA DE LA API ==========
    const data = await res.json();

    // ========== PASO 4: VALIDAR ÉXITO O ERROR ==========
    if (data.success) {
        // Si la actualización fue exitosa, mostrar mensaje y redirigir
        alert("Punto actualizado correctamente");
        window.location.href = "mapa.html";  // Volver a la página del mapa
    } else {
        // Si hubo error, mostrar mensaje de error
        alert("Error al actualizar");
    }
});
