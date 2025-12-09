/**
 * INICIALIZACIÓN AL CARGAR LA PÁGINA
 * Configura los elementos del DOM y carga las reseñas existentes
 * Asocia eventos a los botones de envío y eliminación
 */
document.addEventListener("DOMContentLoaded", () => {
    // ========== REFERENCIAS A ELEMENTOS DEL DOM ==========
    const listaResenas = document.getElementById("lista-resenas");      // Contenedor de reseñas
    const formResena = document.getElementById("form-resena");          // Formulario para crear reseña
    const textareaContenido = document.getElementById("contenido-resena"); // Textarea de contenido

    /**
     * CARGAR RESEÑAS DESDE LA API
     * Realiza solicitud GET a la API para obtener todas las reseñas
     * Renderiza tarjetas con información del autor y contenido
     * Muestra botón eliminar solo si es propietario de la reseña
     */
    function cargarResenas() {
        // ========== PASO 1: OBTENER ID DEL USUARIO LOGUEADO ==========
        const userId = localStorage.getItem('id_usuario');

        // ========== PASO 2: REALIZAR SOLICITUD A LA API ==========
        fetch("api/resenas-listar.php", { credentials: 'include' })
            .then(res => res.json())
            .then(data => {
                // ========== PASO 3: VALIDAR RESPUESTA ==========
                if (!data.success) {
                    console.error("Error al cargar reseñas:", data.message);
                    return;
                }

                // ========== PASO 4: LIMPIAR LISTA ANTERIOR ==========
                listaResenas.innerHTML = "";

                // ========== PASO 5: PROCESAR CADA RESEÑA ==========
                data.reseñas.forEach(r => {
                    // Formatear fecha al formato español (DD de MMMM de YYYY)
                    const fecha = new Date(r.fecha_registro).toLocaleDateString("es-ES", {
                        year: "numeric",
                        month: "long",
                        day: "numeric"
                    });

                    // Obtener la primera letra del nombre para el avatar
                    const inicial = r.nombre.charAt(0).toUpperCase();

                    // ========== PASO 6: CREAR TARJETA DE RESEÑA ==========
                    const card = document.createElement("div");
                    card.classList.add("review-card");

                    // Construir HTML de la tarjeta con información del autor y contenido
                    card.innerHTML = `
                        <div class="review-header">
                            <!-- Avatar circular con inicial del nombre -->
                            <div class="review-avatar">${inicial}</div>
                            
                            <!-- Información del autor (nombre y fecha) -->
                            <div class="review-info">
                                <h4>${r.nombre} ${r.apellidos}</h4>
                                <span class="review-date">${fecha}</span>
                            </div>
                        </div>

                        <!-- Contenido de la reseña -->
                        <p class="review-content">
                            ${r.contenido}
                        </p>
                    `;

                    // ========== PASO 7: AGREGAR BOTÓN ELIMINAR (SI ES PROPIETARIO) ==========
                    // Comparar ID del propietario con ID del usuario actual
                    if (String(r.id_usuario) === String(userId)) {
                        // Obtener header donde irá el botón
                        const headerDiv = card.querySelector(".review-header");
                        
                        // Crear botón de eliminar con SVG animado
                        const deleteBtn = document.createElement("button");
                        deleteBtn.innerHTML = `
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24">
                                <g fill="none" stroke="#ef4444" stroke-linecap="round" stroke-linejoin="round" stroke-width="2">
                                    <!-- Animación de línea del bote de basura -->
                                    <path stroke-dasharray="24" stroke-dashoffset="24" d="M12 20h5c0.5 0 1 -0.5 1 -1v-14M12 20h-5c-0.5 0 -1 -0.5 -1 -1v-14">
                                        <animate fill="freeze" attributeName="stroke-dashoffset" dur="0.4s" values="24;0"/>
                                    </path>
                                    <!-- Animación de línea superior -->
                                    <path stroke-dasharray="20" stroke-dashoffset="20" d="M4 5h16">
                                        <animate fill="freeze" attributeName="stroke-dashoffset" begin="0.4s" dur="0.2s" values="20;0"/>
                                    </path>
                                    <!-- Animación de líneas internas -->
                                    <path stroke-dasharray="8" stroke-dashoffset="8" d="M10 4h4M10 9v7M14 9v7">
                                        <animate fill="freeze" attributeName="stroke-dashoffset" begin="0.6s" dur="0.2s" values="8;0"/>
                                    </path>
                                </g>
                            </svg>
                        `;
                        deleteBtn.classList.add("delete-review-btn");
                        deleteBtn.title = "Eliminar reseña";
                        // Asociar evento click que llama a función eliminar
                        deleteBtn.onclick = () => eliminarResena(r.id_resena);
                        
                        // Agregar botón al header
                        headerDiv.appendChild(deleteBtn);
                    }

                    // ========== PASO 8: AGREGAR TARJETA A LA LISTA ==========
                    listaResenas.appendChild(card);
                });
            })
            .catch(err => console.error("Error en fetch:", err));
    }

    // ========== CARGAR RESEÑAS AL INICIAR ==========
    cargarResenas();

    /**
     * ENVIAR NUEVA RESEÑA
     * Captura el envío del formulario, valida el contenido
     * Envía la reseña a la API y recarga la lista
     */
    formResena.addEventListener("submit", (e) => {
        // ========== PASO 1: PREVENIR ENVÍO POR DEFECTO ==========
        e.preventDefault();

        // ========== PASO 2: OBTENER Y VALIDAR CONTENIDO ==========
        const contenido = textareaContenido.value.trim();

        // Validar que el textarea no esté vacío
        if (contenido === "") {
            alert("Escribe una reseña antes de enviar.");
            return;
        }

        // ========== PASO 3: PREPARAR DATOS PARA ENVIAR ==========
        const formData = new FormData();
        formData.append("contenido", contenido);

        // ========== PASO 4: ENVIAR RESEÑA A LA API ==========
        fetch("api/resenas-crear.php", {
            method: "POST",                          // Método POST para crear
            body: formData,
            credentials: 'include'                   // Enviar cookies de sesión
        })
            .then(res => res.json())
            .then(data => {
                // ========== PASO 5: VALIDAR RESPUESTA ==========
                if (data.success) {
                    // Si fue exitoso, limpiar textarea y recargar lista
                    textareaContenido.value = "";
                    cargarResenas();  // Refrescar lista de reseñas
                } else {
                    // Mostrar error si la API devuelve error
                    alert(data.message);
                }
            })
            .catch(err => {
                // Capturar error de conexión
                console.error("Error:", err);
            });
    });

    /**
     * ELIMINAR RESEÑA
     * Solicita confirmación al usuario mediante SweetAlert
     * Realiza solicitud DELETE a la API y recarga la lista
     * @param {number} id - ID de la reseña a eliminar
     */
    function eliminarResena(id) {
        // ========== PASO 1: MOSTRAR DIÁLOGO DE CONFIRMACIÓN ==========
        Swal.fire({
            title: '¿Eliminar reseña?',
            text: 'No podrás recuperarla.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ef4444',           // Rojo para confirmar eliminación
            cancelButtonColor: '#64748b',            // Gris para cancelar
            confirmButtonText: 'Eliminar',
            cancelButtonText: 'Cancelar'
        }).then(async (result) => {
            // ========== PASO 2: VERIFICAR SI USUARIO CONFIRMÓ ==========
            if (result.isConfirmed) {
                try {
                    // ========== PASO 3: ENVIAR SOLICITUD DELETE A LA API ==========
                    const response = await fetch("api/resenas-eliminar.php", {
                        method: "POST",                              // Método POST para eliminar
                        headers: { "Content-Type": "application/json" },
                        credentials: 'include',
                        body: JSON.stringify({ id_resena: id })      // Enviar ID de reseña
                    });

                    // ========== PASO 4: PROCESAR RESPUESTA ==========
                    const data = await response.json();

                    if (data.success) {
                        // Si fue exitoso, mostrar mensaje de éxito
                        Swal.fire({
                            icon: 'success',
                            title: 'Eliminada',
                            text: 'La reseña ha sido eliminada.',
                            timer: 2000,                            // Auto-cerrar después de 2 segundos
                            showConfirmButton: false
                        });
                        
                        // Recargar lista de reseñas
                        cargarResenas();
                    } else {
                        // Mostrar error devuelto por la API
                        Swal.fire('Error', data.message, 'error');
                    }
                } catch (error) {
                    // ========== PASO 5: CAPTURAR ERROR DE CONEXIÓN ==========
                    console.error('Error:', error);
                    Swal.fire('Error', 'No se pudo eliminar la reseña', 'error');
                }
            }
        });
    }

});
