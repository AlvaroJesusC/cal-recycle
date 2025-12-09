/**
 * CONFIGURACIÓN INICIAL
 * Define la URL de la API y obtiene referencias a los elementos del DOM
 */
const API_URL = 'api/puntos.php';

// ========== REFERENCIAS A ELEMENTOS DEL DOM ==========
// Elementos del modal para agregar puntos
const modal = document.getElementById('modalOverlay');
const openBtn = document.getElementById('openModalBtn');
const btnAgregarMini = document.getElementById('btnAgregarMini');
const closeBtn = document.getElementById('closeModalBtn');
const cancelBtn = document.getElementById('cancelBtn');
const form = document.getElementById('addPointForm');

// Elementos para filtrado y visualización de puntos
const filtrarBtn = document.getElementById('filtrarBtn');
const puntosLista = document.getElementById('puntos-lista');
const contador = document.getElementById('contador');

// Elementos para colapsar/expandir sidebar
const toggleBtn = document.getElementById('toggleSidebar');
const sidebar = document.querySelector('.sidebar-nueva');

/**
 * CARGAR AL INICIAR
 * Ejecuta la función cargarPuntos cuando la página carga completamente
 */
window.addEventListener('load', () => {
  cargarPuntos();
});

/**
 * EDITAR PUNTO ECOLÓGICO
 * Carga los datos del punto desde la API, rellena el modal de edición
 * y lo muestra al usuario para que realice los cambios
 * @param {number} id - ID del punto a editar
 */
async function editarPunto(id) {
  // Solicitar datos del punto específico a la API
  const res = await fetch(`api/puntos.php?action=get&id=${id}`);
  const resData = await res.json();
  const p = resData.punto;

  // Rellenar los campos del modal de edición con los datos obtenidos
  document.getElementById("editId").value = id;
  document.getElementById("editNombre").value = p.nombre;
  document.getElementById("editCategoria").value = p.categoria;
  document.getElementById("editDireccion").value = p.direccion;
  document.getElementById("editDistrito").value = p.distrito;
  document.getElementById("editHorario").value = p.horario;
  document.getElementById("editDescripcion").value = p.descripcion || "";

  // Mostrar modal de edición
  document.getElementById("modalEditarOverlay").style.display = "flex";

  // Cerrar modal al hacer clic en el botón de cerrar
  document.getElementById("closeEditarBtn").addEventListener("click", () => {
    document.getElementById("modalEditarOverlay").style.display = "none";
  });

  // Cerrar modal al hacer clic en cancelar
  document.getElementById("cancelEditarBtn").addEventListener("click", () => {
    document.getElementById("modalEditarOverlay").style.display = "none";
  });
}

/**
 * CARGAR PUNTOS DESDE LA API
 * Realiza una solicitud GET a la API para obtener todos los puntos ecológicos
 * Maneja errores de conexión y validación de datos JSON
 * Muestra mensajes de error al usuario si algo falla
 */
async function cargarPuntos() {
  try {
    // Mostrar estado de carga mientras se obtienen los datos
    puntosLista.innerHTML = '<p class="loading">Cargando puntos...</p>';

    // Realizar solicitud a la API con timestamp para evitar caché
    const response = await fetch(`${API_URL}?action=list&t=${new Date().getTime()}`);
    const text = await response.text();

    try {
      // Parsear respuesta JSON
      const data = JSON.parse(text);

      // Si la respuesta es exitosa y contiene puntos
      if (data.success && data.puntos) {
        mostrarTarjetas(data.puntos);
        actualizarContador(data.puntos.length);
      } else {
        // Mostrar mensaje de error si la API devuelve error
        puntosLista.innerHTML = `<p class="no-puntos">No se pudieron cargar los puntos: ${data.mensaje || 'Error desconocido'}</p>`;
      }
    } catch (e) {
      // Capturar error de parseo JSON y mostrar en UI para debugging
      console.error('JSON Parse Error:', e);
      puntosLista.innerHTML = `<div class="no-puntos" style="color:red; text-align:left; padding:10px;">
            <strong>Error de datos (JSON):</strong><br>
            ${e.message}<br><br>
            <strong>Respuesta del servidor:</strong><br>
            <pre style="background:#f0f0f0; padding:5px; white-space:pre-wrap;">${text.substring(0, 500)}</pre>
        </div>`;
    }
  } catch (error) {
    // Capturar error de conexión a la API
    console.error('Fetch Error:', error);
    puntosLista.innerHTML = `<p class="no-puntos">Error de conexión: ${error.message}</p>`;
  }
}

/**
 * MOSTRAR TARJETAS DE PUNTOS
 * Renderiza las tarjetas de puntos ecológicos con toda su información
 * Verifica si el usuario es propietario del punto para mostrar botones de editar/eliminar
 * @param {Array} puntos - Array de objetos punto con la información a mostrar
 */
async function mostrarTarjetas(puntos) {
  // Obtener ID del usuario actualmente logueado desde localStorage
  const userId = localStorage.getItem('id_usuario');
  console.log('ID Usuario Logeado:', userId);

  // Si no hay puntos, mostrar mensaje vacío
  if (puntos.length === 0) {
    puntosLista.innerHTML = '<p class="no-puntos">No hay puntos disponibles.</p>';
    return;
  }

  // Generar HTML para cada punto con template literal
  puntosLista.innerHTML = puntos.map(p => {
    // Debug: comparar ID del propietario con ID del usuario actual
    console.log(`Punto "${p.nombre}" - id_usuario: ${p.id_usuario}, ¿Es propietario? ${String(p.id_usuario) === String(userId)}`);

    return `
    <div class="tarjeta-punto tarjeta-fija">

      <div class="tarjeta-superior">
        <div class="tarjeta-header">

          <!-- Icono de la categoría del punto -->
          <div class="tarjeta-icono">${p.categoria_icono || '<img src="/map-ecologico/svg/pin.svg" width="24" height="24" alt="Pin">'}</div>

          <!-- Nombre y categoría del punto -->
          <div class="tarjeta-info">
            <h3 class="tarjeta-nombre">${p.nombre}</h3>
            <span class="tarjeta-categoria">${p.categoria_nombre || p.categoria}</span>
          </div>

          <!-- Botones de editar y eliminar: solo si el usuario es propietario -->
          ${(p.id_usuario && userId && String(p.id_usuario) === String(userId)) ? `
          <div class="tarjeta-actions">
            <button class="btn-edit" onclick="editarPunto(${p.id})"><img src="/map-ecologico/svg/edit.svg" width="16" height="16" alt="Editar"></button>
            <button class="btn-delete" onclick="eliminarPunto(${p.id})"><img src="/map-ecologico/svg/delete.svg" width="16" height="16" alt="Eliminar"></button>
          </div>
          ` : ''}
        </div>

        <!-- Información detallada del punto (distrito, dirección, horario, descripción) -->
        <div class="tarjeta-detalles">
          <!-- Distrito/Lugar del punto -->
          <div class="tarjeta-detalle">
            <strong><img src="/map-ecologico/svg/pin.svg" width="14" height="14" style="vertical-align: middle;" alt=""> Lugar:</strong>
            <span>${p.distrito}</span>
          </div>

          <!-- Dirección completa del punto -->
          <div class="tarjeta-detalle">
            <strong><img src="/map-ecologico/svg/mail.svg" width="14" height="14" style="vertical-align: middle;" alt=""> Dirección:</strong>
            <span>${p.direccion}</span>
          </div>

          <!-- Horario de atención (si existe) -->
          ${p.horario ? `
          <div class="tarjeta-detalle">
            <strong><img src="/map-ecologico/svg/clock.svg" width="14" height="14" style="vertical-align: middle;" alt=""> Horario:</strong>
            <span>${p.horario}</span>
          </div>
          ` : ''}

          <!-- Descripción adicional del punto (si existe) -->
          ${p.descripcion ? `
          <p class="tarjeta-descripcion">${p.descripcion}</p>
          ` : ''}
        </div>
      </div>

      <!-- Botón para ver el punto en Google Maps -->
      <div class="tarjeta-footer">
        <button class="btn-ver-mapa" onclick="verEnMapa('${escapeHtml(p.direccion)}', '${escapeHtml(p.distrito)}')">
          <img src="/map-ecologico/svg/map.svg" width="18" height="18" style="vertical-align: middle; margin-right: 4px;" alt=""> Ver en el mapa
        </button>
      </div>

    </div>
  `;
  }).join('');
}

/**
 * ELIMINAR PUNTO ECOLÓGICO
 * Solicita confirmación al usuario y luego elimina el punto de la base de datos
 * Recarga la lista de puntos después de eliminar correctamente
 * @param {number} id - ID del punto a eliminar
 */
async function eliminarPunto(id) {
  // Mostrar diálogo de confirmación con SweetAlert
  const confirm = await Swal.fire({
    title: '¿Eliminar punto?',
    text: 'Esta acción no se puede deshacer',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Sí, eliminar',
    cancelButtonText: 'Cancelar'
  });

  // Si el usuario cancela, salir de la función
  if (!confirm.isConfirmed) return;

  try {
    // Realizar solicitud DELETE a la API
    const response = await fetch(`api/puntos.php?action=delete&id=${id}`, {
      credentials: 'include'
    });
    const text = await response.text();
    console.log('Delete response:', text);

    try {
      // Parsear respuesta JSON
      const data = JSON.parse(text);
      
      // Si la eliminación fue exitosa
      if (data.success) {
        Swal.fire('Eliminado', 'El punto fue eliminado', 'success');
        cargarPuntos();  // Recargar la lista de puntos
      } else {
        // Mostrar error devuelto por la API
        Swal.fire('Error', data.mensaje || 'Error desconocido del servidor', 'error');
      }
    } catch (parseError) {
      // Capturar error de parseo JSON
      console.error('JSON Parse Error during delete:', parseError);
      console.log('Raw response:', text);
      Swal.fire('Error', 'Respuesta inválida del servidor. Ver consola.', 'error');
    }
  } catch (e) {
    // Capturar error de conexión
    console.error('Fetch error during delete:', e);
    Swal.fire('Error', 'No se pudo conectar con el servidor', 'error');
  }
}

/**
 * HELPER: ESCAPAR HTML
 * Previene inyección de código HTML/JavaScript en strings
 * @param {string} text - Texto a escapar
 * @returns {string} Texto seguro para usar en HTML
 */
function escapeHtml(text) {
  if (!text) return '';
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML.replace(/'/g, "\\'");
}

/**
 * VER PUNTO EN GOOGLE MAPS
 * Abre Google Maps embebido en la página mostrando la ubicación del punto
 * @param {string} direccion - Dirección del punto
 * @param {string} distrito - Distrito del punto
 */
function verEnMapa(direccion, distrito) {
  // Construir query con dirección, distrito y ciudad
  const query = encodeURIComponent(`${direccion}, ${distrito}, Lima, Perú`);
  
  // Obtener iframe del mapa y actualizar su src
  const iframe = document.getElementById('mapaIframe');
  iframe.src = `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3900.879198543823!2d-77.029!3d-12.119!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x9105c82e74e76a11%3A0x28e8d22e6fbcdf7b!2s${query}!5e0!3m2!1ses!2spe`;

  // En dispositivos móviles, desplazarse al mapa automáticamente
  if (window.innerWidth <= 768) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

/**
 * ACTUALIZAR CONTADOR
 * Actualiza el texto que muestra la cantidad de puntos disponibles
 * @param {number} cantidad - Cantidad de puntos a mostrar
 */
function actualizarContador(cantidad) {
  contador.textContent = `${cantidad} ${cantidad === 1 ? 'lugar' : 'lugares'}`;
}

/**
 * ABRIR MODAL PARA AGREGAR PUNTO
 * Verifica que el usuario esté logueado antes de permitir agregar
 * Si no está logueado, redirige a la página de login
 */
function abrirModal() {
  verificarSesion().then(sesionActiva => {
    if (sesionActiva) {
      // Si hay sesión activa, mostrar modal
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    } else {
      // Si no hay sesión, mostrar alerta y redirigir a login
      Swal.fire({
        icon: 'warning',
        title: 'Inicia sesión',
        text: 'Debes iniciar sesión para agregar puntos',
        confirmButtonText: 'Ir a login',
        showCancelButton: true
      }).then((result) => {
        if (result.isConfirmed) {
          window.location.href = 'login.html';
        }
      });
    }
  });
}

// Asignar evento click a botones para abrir modal
if (openBtn) openBtn.addEventListener('click', abrirModal);
if (btnAgregarMini) btnAgregarMini.addEventListener('click', abrirModal);

/**
 * VERIFICAR SESIÓN
 * Realiza una solicitud a la API para verificar si el usuario tiene sesión activa
 * @returns {Promise<boolean>} true si hay sesión, false si no
 */
async function verificarSesion() {
  try {
    const response = await fetch('api/auth.php?action=check');
    const data = await response.json();
    return data.autenticado === true;
  } catch (error) {
    return false;
  }
}

/**
 * CERRAR MODAL
 * Oculta el modal, restaura el scroll y limpia el formulario
 */
function cerrarModal() {
  modal.classList.remove('active');
  document.body.style.overflow = 'auto';
  form.reset();
}

// Asignar eventos para cerrar modal
if (closeBtn) closeBtn.addEventListener('click', cerrarModal);
if (cancelBtn) cancelBtn.addEventListener('click', cerrarModal);

// Cerrar modal al hacer clic en el overlay (fondo del modal)
if (modal) {
  modal.addEventListener('click', (e) => {
    if (e.target === modal) cerrarModal();
  });
}

// Cerrar modal al presionar tecla Escape
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && modal.classList.contains('active')) {
    cerrarModal();
  }
});

/**
 * ENVIAR FORMULARIO PARA AGREGAR PUNTO
 * Valida los datos ingresados, realiza solicitud POST a la API
 * y recarga la lista de puntos al ser exitoso
 */
if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // ========== PASO 1: RECOLECTAR DATOS DEL FORMULARIO ==========
    const formData = {
      nombre: document.getElementById('nombre').value.trim(),
      categoria: document.getElementById('categoriaModal').value,
      direccion: document.getElementById('direccion').value.trim(),
      distrito: document.getElementById('distritoModal').value,
      horario: document.getElementById('horario').value.trim(),
      descripcion: document.getElementById('descripcion').value.trim()
    };

    // ========== PASO 2: VALIDAR CAMPOS OBLIGATORIOS ==========
    if (!formData.nombre || !formData.categoria || !formData.direccion || !formData.distrito) {
      Swal.fire({
        icon: 'warning',
        title: 'Campos incompletos',
        text: 'Completa los campos obligatorios (*)'
      });
      return;
    }

    // ========== PASO 3: CAMBIAR ESTADO DEL BOTÓN ==========
    const submitBtn = form.querySelector('.btn-submit');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '⏳ Guardando...';

    try {
      // ========== PASO 4: ENVIAR DATOS A LA API ==========
      const response = await fetch(`${API_URL}?action=create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(formData)
      });

      // ========== PASO 5: PROCESAR RESPUESTA ==========
      const data = await response.json();

      if (data.success) {
        // Si fue exitoso, mostrar mensaje y recargar puntos
        Swal.fire({
          icon: 'success',
          title: '¡Punto agregado!',
          text: 'Gracias por contribuir',
          timer: 2000,
          showConfirmButton: false
        });

        cerrarModal();
        cargarPuntos();
      } else {
        // Si hubo error, mostrar mensaje de error
        Swal.fire('Error', data.mensaje, 'error');
      }
    } catch (error) {
      // Capturar error de conexión
      Swal.fire('Error de conexión', 'No se pudo conectar con el servidor', 'error');
    } finally {
      // ========== PASO 6: RESTAURAR ESTADO DEL BOTÓN ==========
      submitBtn.disabled = false;
      submitBtn.innerHTML = 'Agregar';
    }
  });
}

/**
 * FILTRAR PUNTOS
 * Aplica filtros por categoría y/o distrito
 * Si no hay filtros, muestra todos los puntos
 */
if (filtrarBtn) {
  filtrarBtn.addEventListener('click', async () => {
    // ========== PASO 1: OBTENER VALORES DE FILTROS ==========
    const categoria = document.getElementById('categoria').value;
    const distrito = document.getElementById('distrito').value;

    // ========== PASO 2: CONSTRUIR URL CON PARÁMETROS ==========
    let url = `${API_URL}?action=list`;

    if (categoria || distrito) {
      url = `${API_URL}?action=filter`;
      const params = [];
      if (categoria) params.push(`categoria=${encodeURIComponent(categoria)}`);
      if (distrito) params.push(`distrito=${encodeURIComponent(distrito)}`);
      url += '&' + params.join('&');
    }

    try {
      // ========== PASO 3: MOSTRAR ESTADO DE BÚSQUEDA ==========
      puntosLista.innerHTML = '<p class="loading">Buscando...</p>';

      // ========== PASO 4: REALIZAR SOLICITUD A LA API ==========
      const response = await fetch(url);
      const data = await response.json();

      // ========== PASO 5: MOSTRAR RESULTADOS O ERROR ==========
      if (data.success && data.puntos) {
        mostrarTarjetas(data.puntos);
        actualizarContador(data.puntos.length);
      }
    } catch (error) {
      // Capturar error al aplicar filtro
      Swal.fire('Error', 'No se pudo aplicar el filtro', 'error');
    }
  });
}

/**
 * EVENTO DEL FORMULARIO DE EDITAR
 * Recolecta cambios del formulario de edición
 * Envía los datos actualizados a la API
 * Recarga la lista de puntos si la actualización fue exitosa
 */
document.getElementById("editPointForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  // ========== PASO 1: RECOLECTAR DATOS DEL FORMULARIO DE EDICIÓN ==========
  const datos = {
    id: document.getElementById("editId").value,
    nombre: document.getElementById("editNombre").value,
    categoria: document.getElementById("editCategoria").value,
    direccion: document.getElementById("editDireccion").value,
    distrito: document.getElementById("editDistrito").value,
    horario: document.getElementById("editHorario").value,
    descripcion: document.getElementById("editDescripcion").value
  };

  // ========== PASO 2: ENVIAR DATOS ACTUALIZADOS A LA API ==========
  const res = await fetch("api/puntos.php?action=update", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: 'include',
    body: JSON.stringify(datos)
  });

  // ========== PASO 3: PROCESAR RESPUESTA ==========
  const data = await res.json();

  // ========== PASO 4: VALIDAR ÉXITO O ERROR ==========
  if (data.success) {
    // Si la actualización fue exitosa
    alert("Cambios guardados exitosamente");
    document.getElementById("modalEditarOverlay").style.display = "none";
    cargarPuntos();  // Recargar lista de puntos
  } else {
    // Si hubo error, mostrar mensaje de error
    alert("Error al actualizar: " + data.message);
  }
});







