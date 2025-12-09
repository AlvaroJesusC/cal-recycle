/**
 * VARIABLES GLOBALES
 * Almacenan el estado de la aplicación y los datos del usuario
 */
let datosOriginales = {};  // Guarda los datos originales del perfil para validaciones
let isEditing = false;      // Bandera que indica si estamos en modo edición

/**
 * INICIALIZACIÓN AL CARGAR LA PÁGINA
 * Carga el perfil del usuario y configura los event listeners
 */
document.addEventListener('DOMContentLoaded', () => {
    // Cargar datos del perfil desde la API
    cargarPerfil();

    // ========== CONFIGURAR CONTADOR DE CARACTERES ==========
    // Actualiza el contador cada vez que el usuario escribe en la descripción
    const textareaDescripcion = document.getElementById('editDescripcion');
    if (textareaDescripcion) {
        textareaDescripcion.addEventListener('input', actualizarContador);
    }

    // ========== CONFIGURAR EVENTO DEL FORMULARIO ==========
    // Captura el envío del formulario de edición
    const form = document.getElementById('formEditarPerfil');
    if (form) {
        form.addEventListener('submit', guardarCambios);
    }
});

/**
 * CARGAR PERFIL DEL USUARIO
 * Realiza solicitud GET a la API para obtener datos del usuario autenticado
 * Maneja errores de conexión y validación de respuesta
 */
async function cargarPerfil() {
    // ========== PASO 1: MOSTRAR ESTADO DE CARGA ==========
    mostrarLoading(true);

    try {
        // ========== PASO 2: REALIZAR SOLICITUD A LA API ==========
        // Incluir credentials para enviar cookies de sesión
        const response = await fetch('api/usuario.php', {
            method: 'GET',
            credentials: 'include'
        });

        // ========== PASO 3: PROCESAR RESPUESTA JSON ==========
        const data = await response.json();

        // ========== PASO 4: VALIDAR RESPUESTA ==========
        if (response.ok && data.success) {
            // Guardar datos originales para comparaciones posteriores
            datosOriginales = data.data;
            // Mostrar datos en la interfaz
            mostrarDatosPerfil(data.data);
        } else {
            // Mostrar error si la respuesta no es exitosa
            mostrarNotificacion(data.error || 'Error al cargar perfil', 'error');
        }
    } catch (error) {
        // ========== PASO 5: CAPTURAR ERROR DE CONEXIÓN ==========
        console.error('Error:', error);
        mostrarNotificacion('Error de conexión', 'error');
    } finally {
        // ========== PASO 6: OCULTAR ESTADO DE CARGA ==========
        mostrarLoading(false);
    }
}

/**
 * MOSTRAR DATOS DEL PERFIL EN MODO LECTURA
 * Rellena los elementos HTML con los datos del usuario
 * Genera el avatar con la inicial del nombre
 * @param {Object} datos - Objeto con nombre, apellidos, email, descripción
 */
function mostrarDatosPerfil(datos) {
    // ========== MOSTRAR NOMBRE COMPLETO ==========
    document.getElementById('nombreCompleto').textContent =
        `${datos.nombre} ${datos.apellidos}`;

    // ========== MOSTRAR EMAIL ==========
    document.getElementById('emailUsuario').textContent = datos.email;

    // ========== MOSTRAR DESCRIPCIÓN ==========
    // Si no hay descripción, mostrar texto por defecto
    const descripcionElement = document.getElementById('descripcionUsuario');
    descripcionElement.textContent = datos.descripcion || 'Sin descripción';

    // ========== GENERAR AVATAR CON INICIAL DEL NOMBRE ==========
    // Toma la primera letra del nombre en mayúscula
    const avatarInicial = document.getElementById('avatarInicial');
    if (avatarInicial && datos.nombre) {
        avatarInicial.textContent = datos.nombre.charAt(0).toUpperCase();
    }
}

/**
 * ACTIVAR MODO EDICIÓN
 * Cambia la vista de lectura a edición
 * Rellena el formulario con los datos actuales del usuario
 * Limpia mensajes de error previos
 */
function activarModoEdicion() {
    // ========== PASO 1: CAMBIAR BANDERA DE ESTADO ==========
    isEditing = true;

    // ========== PASO 2: RELLENAR FORMULARIO CON DATOS ACTUALES ==========
    document.getElementById('editNombre').value = datosOriginales.nombre;
    document.getElementById('editApellidos').value = datosOriginales.apellidos;
    document.getElementById('editEmail').value = datosOriginales.email;
    document.getElementById('editDescripcion').value = datosOriginales.descripcion || '';

    // ========== PASO 3: ACTUALIZAR CONTADOR DE CARACTERES ==========
    actualizarContador();

    // ========== PASO 4: CAMBIAR VISTA A FORMULARIO ==========
    // Ocultar vista de lectura
    document.getElementById('modoLectura').style.display = 'none';
    // Mostrar formulario de edición
    document.getElementById('modoEdicion').style.display = 'block';

    // ========== PASO 5: LIMPIAR MENSAJES DE ERROR ==========
    limpiarErrores();
}

/**
 * CANCELAR EDICIÓN
 * Vuelve a la vista de lectura del perfil
 * Descarta los cambios sin guardar
 */
function cancelarEdicion() {
    // ========== PASO 1: CAMBIAR BANDERA DE ESTADO ==========
    isEditing = false;

    // ========== PASO 2: VOLVER A VISTA DE LECTURA ==========
    // Ocultar formulario de edición
    document.getElementById('modoEdicion').style.display = 'none';
    // Mostrar vista de lectura
    document.getElementById('modoLectura').style.display = 'block';

    // ========== PASO 3: LIMPIAR MENSAJES DE ERROR ==========
    limpiarErrores();
}

/**
 * GUARDAR CAMBIOS DEL PERFIL
 * Valida los datos, envía a la API y actualiza la interfaz
 * Muestra notificaciones de éxito o error
 * @param {Event} e - Evento submit del formulario
 */
async function guardarCambios(e) {
    // ========== PASO 1: PREVENIR ENVÍO POR DEFECTO ==========
    e.preventDefault();

    // ========== PASO 2: LIMPIAR ERRORES PREVIOS ==========
    limpiarErrores();

    // ========== PASO 3: OBTENER Y LIMPIAR VALORES DEL FORMULARIO ==========
    const nombre = document.getElementById('editNombre').value.trim();
    const apellidos = document.getElementById('editApellidos').value.trim();
    const descripcion = document.getElementById('editDescripcion').value.trim();

    // ========== PASO 4: VALIDACIONES FRONTEND ==========
    let hayErrores = false;

    // Validar que el nombre tenga al menos 2 caracteres
    if (nombre.length < 2) {
        mostrarError('errorNombre', 'El nombre debe tener al menos 2 caracteres');
        hayErrores = true;
    }

    // Validar que los apellidos tengan al menos 2 caracteres
    if (apellidos.length < 2) {
        mostrarError('errorApellidos', 'Los apellidos deben tener al menos 2 caracteres');
        hayErrores = true;
    }

    // Validar que la descripción no exceda 500 caracteres
    if (descripcion.length > 500) {
        mostrarError('errorDescripcion', 'La descripción no puede exceder 500 caracteres');
        hayErrores = true;
    }

    // Si hay errores, salir de la función
    if (hayErrores) return;

    // ========== PASO 5: CAMBIAR ESTADO DEL BOTÓN A CARGANDO ==========
    const btnGuardar = document.getElementById('btnGuardar');
    const textoOriginal = btnGuardar.textContent;
    btnGuardar.disabled = true;
    btnGuardar.textContent = 'Guardando...';

    try {
        // ========== PASO 6: ENVIAR DATOS A LA API ==========
        const response = await fetch('api/usuario.php', {
            method: 'PUT',                                      // Método PUT para actualizar
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',                             // Enviar cookies de sesión
            body: JSON.stringify({
                nombre: nombre,
                apellidos: apellidos,
                descripcion: descripcion
            })
        });

        // ========== PASO 7: PROCESAR RESPUESTA ==========
        const data = await response.json();

        // ========== PASO 8: VALIDAR ÉXITO O ERROR ==========
        if (response.ok && data.success) {
            // Actualizar datos originales en memoria
            datosOriginales.nombre = nombre;
            datosOriginales.apellidos = apellidos;
            datosOriginales.descripcion = descripcion;

            // Mostrar datos actualizados en vista de lectura
            mostrarDatosPerfil(datosOriginales);

            // Volver a vista de lectura
            cancelarEdicion();

            // Mostrar notificación de éxito
            mostrarNotificacion('✅ Perfil actualizado correctamente', 'success');
        } else {
            // Mostrar error devuelto por la API
            mostrarNotificacion(data.error || 'Error al guardar cambios', 'error');
        }
    } catch (error) {
        // ========== PASO 9: CAPTURAR ERROR DE CONEXIÓN ==========
        console.error('Error:', error);
        mostrarNotificacion('Error de conexión', 'error');
    } finally {
        // ========== PASO 10: RESTAURAR ESTADO DEL BOTÓN ==========
        btnGuardar.disabled = false;
        btnGuardar.textContent = textoOriginal;
    }
}

/**
 * ACTUALIZAR CONTADOR DE CARACTERES
 * Muestra la cantidad de caracteres escribiendo en el textarea de descripción
 * Máximo permitido es 500 caracteres
 */
function actualizarContador() {
    // Obtener elemento textarea
    const textarea = document.getElementById('editDescripcion');
    // Obtener elemento donde se muestra el contador
    const contador = document.getElementById('charCount');

    if (textarea && contador) {
        // Actualizar el texto del contador con la cantidad actual
        contador.textContent = textarea.value.length;
    }
}

/**
 * MOSTRAR ERROR EN CAMPO
 * Muestra un mensaje de error debajo de un campo del formulario
 * @param {string} idElemento - ID del elemento de error a mostrar
 * @param {string} mensaje - Texto del mensaje de error
 */
function mostrarError(idElemento, mensaje) {
    // Obtener elemento donde se mostrará el error
    const elemento = document.getElementById(idElemento);

    if (elemento) {
        // Asignar mensaje de error
        elemento.textContent = mensaje;
        // Mostrar el elemento (display: block)
        elemento.style.display = 'block';
    }
}

/**
 * LIMPIAR TODOS LOS ERRORES
 * Oculta todos los mensajes de error del formulario
 */
function limpiarErrores() {
    // Obtener todos los elementos con clase 'error-message'
    const errores = document.querySelectorAll('.error-message');

    // Recorrer cada error y ocultarlo
    errores.forEach(error => {
        error.textContent = '';
        error.style.display = 'none';
    });
}

/**
 * MOSTRAR/OCULTAR LOADING
 * Muestra o oculta el indicador de carga (spinner)
 * @param {boolean} mostrar - true para mostrar, false para ocultar
 */
function mostrarLoading(mostrar) {
    const loading = document.getElementById('loadingPerfil');

    if (loading) {
        // Mostrar u ocultar según el parámetro
        loading.style.display = mostrar ? 'flex' : 'none';
    }
}

/**
 * MOSTRAR NOTIFICACIÓN
 * Muestra un mensaje de notificación temporal en la página
 * Se oculta automáticamente después de 3 segundos
 * @param {string} mensaje - Texto de la notificación
 * @param {string} tipo - Tipo de notificación: 'info', 'success', 'error'
 */
function mostrarNotificacion(mensaje, tipo = 'info') {
    // Obtener elemento de notificación
    const notif = document.getElementById('notificacion');

    if (!notif) return;

    // ========== PASO 1: ASIGNAR MENSAJE Y TIPO ==========
    notif.textContent = mensaje;
    notif.className = `notificacion ${tipo} show`;

    // ========== PASO 2: OCULTAR AUTOMÁTICAMENTE DESPUÉS DE 3 SEGUNDOS ==========
    setTimeout(() => {
        notif.classList.remove('show');
    }, 3000);
}

/**
 * VER PERFIL
 * Desplaza la página suavemente hacia la tarjeta de perfil
 * Agrega un efecto de resaltado durante 2 segundos
 */
function verPerfil() {
    // Obtener elemento de la tarjeta de perfil
    const perfilCard = document.getElementById('perfilCard');

    if (perfilCard) {
        // ========== PASO 1: DESPLAZAMIENTO SUAVE HACIA LA TARJETA ==========
        perfilCard.scrollIntoView({ behavior: 'smooth', block: 'start' });

        // ========== PASO 2: APLICAR EFECTO DE RESALTADO ==========
        perfilCard.style.boxShadow = '0 0 0 3px rgba(20, 184, 166, 0.4)';

        // ========== PASO 3: REMOVER EFECTO DESPUÉS DE 2 SEGUNDOS ==========
        setTimeout(() => {
            perfilCard.style.boxShadow = '';
        }, 2000);
    }
}

/**
 * CERRAR SESIÓN
 * Solicita confirmación al usuario y realiza logout
 * Redirige a la página de inicio tras cerrar la sesión
 */
async function cerrarSesion() {
    // ========== PASO 1: SOLICITAR CONFIRMACIÓN AL USUARIO ==========
    if (!confirm('¿Estás seguro de que deseas cerrar sesión?')) {
        return;  // Si cancela, salir de la función
    }

    try {
        // ========== PASO 2: REALIZAR SOLICITUD DE LOGOUT A LA API ==========
        const response = await fetch('api/auth.php?action=logout', {
            method: 'POST',
            credentials: 'include'
        });

        // ========== PASO 3: VALIDAR RESPUESTA ==========
        if (response.ok) {
            // ========== PASO 4: REDIRIGIR A PÁGINA DE INICIO ==========
            window.location.href = 'index.html';
        } else {
            // Mostrar error si la respuesta no es exitosa
            alert('Error al cerrar sesión');
        }
    } catch (error) {
        // ========== PASO 5: CAPTURAR ERROR DE CONEXIÓN ==========
        console.error('Error:', error);
        // Forzar redirección aunque haya error (por seguridad)
        window.location.href = 'index.html';
    }
}