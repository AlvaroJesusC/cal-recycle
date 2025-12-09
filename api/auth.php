<?php
/**
 * API de Autenticación
 * 
 * Endpoint principal para gestionar la autenticación de usuarios en el sistema
 * Maneja login, registro, verificación de sesión y cierre de sesión
 * 
 * Rutas disponibles:
 * - ?action=login     -> Autenticación de usuario
 * - ?action=register  -> Registro de nuevo usuario
 * - ?action=check     -> Verificar si hay sesión activa
 * - ?action=logout    -> Cerrar sesión
 * 
 * @author Mapa Ecológico
 * @version 1.0
 */

// Configurar la respuesta como JSON para todas las peticiones
header("Content-Type: application/json");

// Conectar con la base de datos
require_once '../config/db.php';

// Iniciar sesión PHP para manejar autenticación
session_start();

// Obtener datos JSON enviados desde el frontend (para POST/PUT)
$data = json_decode(file_get_contents("php://input"), true);

// Obtener la acción solicitada desde la URL (ej: ?action=login)
$action = $_GET['action'] ?? '';

// ========================================================================
// LOGIN - Autenticación de usuarios registrados
// ========================================================================
if ($action === 'login') {
    // Extraer credenciales del objeto JSON recibido
    $email = $data['email'] ?? '';
    $pass = $data['contrasena'] ?? '';

    // Establecer conexión con la base de datos
    $conn = getConnection();
    
    // Buscar usuario en la base de datos por email
    // Se usa prepared statement para prevenir inyección SQL
    $stmt = $conn->prepare("
        SELECT id_usuario, nombre, apellidos, email, contrasena 
        FROM usuarios 
        WHERE email = :email
    ");
    $stmt->execute([':email' => $email]);
    $user = $stmt->fetch();

    // Verificar si el usuario existe Y la contraseña es correcta
    // password_verify compara el hash almacenado con la contraseña ingresada
    if ($user && password_verify($pass, $user['contrasena'])) {

        // AUTENTICACIÓN EXITOSA
        // Guardar información del usuario en la sesión de PHP
        // Esto permite mantener al usuario autenticado entre peticiones
        $_SESSION['usuario_id'] = $user['id_usuario'];
        $_SESSION['usuario_nombre'] = $user['nombre'];

        // Enviar respuesta exitosa al frontend
        // IMPORTANTE: NO incluir la contraseña en la respuesta por seguridad
        echo json_encode([
            'success' => true,
            'mensaje' => 'Login exitoso',
            'usuario' => [
                'id_usuario' => $user['id_usuario'],
                'nombre' => $user['nombre'],
                'apellidos' => $user['apellidos'],
                'email' => $user['email']
            ]
        ]);
        exit;
    }

    // CREDENCIALES INCORRECTAS
    // Responder con código HTTP 401 (No autorizado)
    http_response_code(401);
    echo json_encode(['success' => false, 'mensaje' => 'Credenciales incorrectas']);
    exit;
}

// ========================================================================
// REGISTRO - Creación de nuevos usuarios
// ========================================================================
if ($action === 'register') {
    // Extraer datos del formulario de registro
    $nombre = $data['nombre'] ?? '';
    $apellidos = $data['apellidos'] ?? '';
    $email = $data['email'] ?? '';
    $pass = $data['contrasena'] ?? '';

    // Encriptar la contraseña usando BCRYPT antes de guardarla
    // NUNCA se almacenan contraseñas en texto plano por seguridad
    $hashed = password_hash($pass, PASSWORD_BCRYPT);

    $conn = getConnection();

    // Verificar si el email ya está registrado en la base de datos
    // Esto previene usuarios duplicados
    $check = $conn->prepare("SELECT id_usuario FROM usuarios WHERE email = ?");
    $check->execute([$email]);

    // Si se encuentra un usuario con ese email, rechazar el registro
    if ($check->fetch()) {
        echo json_encode(['success' => false, 'mensaje' => 'El correo ya está registrado']);
        exit;
    }

    // Insertar el nuevo usuario en la base de datos
    // Se usa la contraseña encriptada ($hashed), no la original ($pass)
    $stmt = $conn->prepare("
        INSERT INTO usuarios (nombre, apellidos, email, contrasena)
        VALUES (?, ?, ?, ?)
    ");

    // Ejecutar la inserción y verificar si fue exitosa
    if ($stmt->execute([$nombre, $apellidos, $email, $hashed])) {
        // ✅ REGISTRO EXITOSO
        echo json_encode(['success' => true, 'mensaje' => 'Registro exitoso']);
    } else {
        // ❌ ERROR EN LA BASE DE DATOS
        http_response_code(400);
        echo json_encode(['success' => false, 'mensaje' => 'Error al registrar']);
    }
    exit;
}

// ========================================================================
// CHECK LOGIN - Verificar si hay una sesión activa
// ========================================================================
// Este endpoint permite al frontend verificar si el usuario ya está autenticado
// sin necesidad de volver a ingresar credenciales (útil al recargar la página)
if ($action === 'check') {
    // Verificar si existe el ID de usuario en la sesión de PHP
    if (isset($_SESSION['usuario_id'])) {
        // HAY SESIÓN ACTIVA - Devolver datos del usuario
        echo json_encode([
            'autenticado' => true,
            'id_usuario' => $_SESSION['usuario_id'],
            'nombre' => $_SESSION['usuario_nombre']
        ]);
    } else {
        // ❌ NO HAY SESIÓN - Usuario no autenticado
        echo json_encode(['autenticado' => false]);
    }
    exit;
}

// ========================================================================
// LOGOUT - Cerrar sesión del usuario
// ========================================================================
if ($action === 'logout') {

    // Paso 1: Limpiar todas las variables de sesión
    // Esto elimina id_usuario, nombre, etc.
    $_SESSION = [];
    
    // Paso 2: Destruir la sesión en el servidor
    session_destroy();

    // Paso 3: Eliminar la cookie de sesión del navegador
    // Esto asegura que el navegador no intente reconectar con una sesión inválida
    if (isset($_COOKIE[session_name()])) {
        setcookie(session_name(), '', time() - 3600, '/');
    }

    // SESIÓN CERRADA CORRECTAMENTE
    echo json_encode([
        'success' => true,
        'mensaje' => 'Sesión cerrada correctamente'
    ]);
    exit;
}

?>
