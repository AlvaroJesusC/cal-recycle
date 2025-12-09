<?php
/**
 * API de Gestión de Perfil de Usuario
 * 
 * Endpoint para gestionar la información del perfil del usuario autenticado
 * Permite consultar y actualizar datos personales
 * 
 * Métodos HTTP soportados:
 * - GET: Obtener datos del perfil del usuario autenticado
 * - PUT: Actualizar información del perfil (nombre, apellidos, descripción)
 * 
 * @author Mapa Ecológico
 * @version 1.0
 */

// Configurar headers CORS para permitir peticiones desde el frontend
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, PUT, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// ========================================================================
// MANEJAR PREFLIGHT REQUEST
// ========================================================================
// Los navegadores envían una petición OPTIONS antes de PUT/POST/DELETE
// para verificar permisos CORS. Respondemos con 200 OK.
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

// Conectar con la base de datos
require_once '../config/db.php';

// Iniciar sesión para acceder a datos del usuario autenticado
session_start();

// Obtener el método HTTP de la petición (GET, PUT, etc.)
$method = $_SERVER['REQUEST_METHOD'];

// ========================================================================
// ENRUTADOR: Ejecutar función según el método HTTP
// ========================================================================
switch($method) {
    case 'GET':
        // Obtener datos del perfil del usuario
        obtenerPerfil();
        break;
    
    case 'PUT':
        // Actualizar datos del perfil del usuario
        actualizarPerfil();
        break;
    
    default:
        // Método HTTP no soportado
        http_response_code(405);
        echo json_encode(['error' => 'Método no permitido']);
        break;
}

/**
 * Obtener información del perfil del usuario autenticado
 * 
 * Recupera los datos del usuario desde la base de datos usando el ID
 * almacenado en la sesión de PHP
 * 
 * @return void Envía respuesta JSON directamente
 */
function obtenerPerfil() {
    // 🔒 SEGURIDAD: Verificar que el usuario está autenticado
    // Nota: En este archivo se usa 'usuario_id' (no 'id_usuario')
    if (!isset($_SESSION['usuario_id'])) {
        http_response_code(401);
        echo json_encode([
            'success' => false,
            'error' => 'No autenticado'
        ]);
        return;
    }
    
    // Obtener el ID del usuario desde la sesión
    $userId = $_SESSION['usuario_id'];
    
    try {
        // Conectar a la base de datos
        $conn = getConnection();
        
        // Consultar todos los datos del usuario excepto la contraseña
        $stmt = $conn->prepare("SELECT id_usuario, nombre, apellidos, email, descripcion, rol, fecha_registro 
                                FROM usuarios 
                                WHERE id_usuario = :id");
        $stmt->execute([':id' => $userId]);
        $usuario = $stmt->fetch(PDO::FETCH_ASSOC);
        
        // Verificar si se encontró el usuario
        if ($usuario) {
            // ✅ Usuario encontrado - enviar datos
            http_response_code(200);
            echo json_encode([
                'success' => true,
                'data' => $usuario
            ]);
        } else {
            // ❌ Usuario no encontrado en la base de datos
            http_response_code(404);
            echo json_encode([
                'success' => false,
                'error' => 'Usuario no encontrado'
            ]);
        }
    } catch (Exception $e) {
        // ❌ Error en la base de datos
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'error' => 'Error al obtener datos: ' . $e->getMessage()
        ]);
    }
}

/**
 * Actualizar información del perfil del usuario autenticado
 * 
 * Permite modificar nombre, apellidos y descripción del usuario
 * Incluye validaciones de longitud de campos
 * 
 * @return void Envía respuesta JSON directamente
 */
function actualizarPerfil() {
    // 🔒 SEGURIDAD: Verificar autenticación
    if (!isset($_SESSION['usuario_id'])) {
        http_response_code(401);
        echo json_encode([
            'success' => false,
            'error' => 'No autenticado'
        ]);
        return;
    }
    
    // Obtener el ID del usuario desde la sesión
    $userId = $_SESSION['usuario_id'];
    
    // Obtener datos JSON del cuerpo de la petición
    $input = json_decode(file_get_contents('php://input'), true);
    
    // ========================================================================
    // VALIDACIONES DE DATOS
    // ========================================================================
    
    // ✅ Validar que el nombre tenga al menos 2 caracteres
    if (empty($input['nombre']) || strlen($input['nombre']) < 2) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'error' => 'El nombre debe tener al menos 2 caracteres'
        ]);
        return;
    }
    
    // ✅ Validar que los apellidos tengan al menos 2 caracteres
    if (empty($input['apellidos']) || strlen($input['apellidos']) < 2) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'error' => 'Los apellidos deben tener al menos 2 caracteres'
        ]);
        return;
    }
    
    // ✅ Validar que la descripción no exceda 500 caracteres
    if (isset($input['descripcion']) && strlen($input['descripcion']) > 500) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'error' => 'La descripción no puede exceder 500 caracteres'
        ]);
        return;
    }
    
    // Limpiar espacios en blanco y preparar los datos
    $nombre = trim($input['nombre']);
    $apellidos = trim($input['apellidos']);
    $descripcion = isset($input['descripcion']) ? trim($input['descripcion']) : null;
    
    try {
        // Conectar a la base de datos
        $conn = getConnection();
        
        // Preparar consulta de actualización
        // Solo se actualizan nombre, apellidos y descripción
        // El email NO se puede cambiar por esta vía
        $stmt = $conn->prepare("UPDATE usuarios 
                                SET nombre = :nombre, 
                                    apellidos = :apellidos, 
                                    descripcion = :descripcion 
                                WHERE id_usuario = :id");
        
        // Ejecutar actualización
        $stmt->execute([
            ':nombre' => $nombre,
            ':apellidos' => $apellidos,
            ':descripcion' => $descripcion,
            ':id' => $userId
        ]);
        
        // Actualizar también el nombre en la sesión de PHP
        // Esto mantiene la coherencia entre la base de datos y la sesión
        $_SESSION['usuario_nombre'] = $nombre;
        
        // ✅ Perfil actualizado exitosamente
        http_response_code(200);
        echo json_encode([
            'success' => true,
            'message' => 'Perfil actualizado correctamente',
            'data' => [
                'nombre' => $nombre,
                'apellidos' => $apellidos,
                'descripcion' => $descripcion
            ]
        ]);
    } catch (Exception $e) {
        // ❌ Error en la base de datos
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'error' => 'Error al actualizar perfil: ' . $e->getMessage()
        ]);
    }
}
?>