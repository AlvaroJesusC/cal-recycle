<?php
/**
 * API para Crear Reseñas
 * 
 * Endpoint que permite a usuarios autenticados publicar reseñas/comentarios
 * sobre la plataforma de mapa ecológico
 * 
 * Método HTTP: POST
 * Requiere: Sesión de usuario activa
 * 
 * @author Mapa Ecológico
 * @version 1.0
 */

// Configurar respuesta como JSON y permitir cookies de sesión
header('Content-Type: application/json');
header('Access-Control-Allow-Credentials: true');

// Iniciar sesión para verificar autenticación
session_start();

// Conectar con la base de datos
require_once '../config/db.php';

// ========================================================================
// VALIDACIÓN: Solo aceptar peticiones POST
// ========================================================================
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Método no permitido']);
    exit;
}

// ========================================================================
// 🔒 SEGURIDAD: Validar autenticación del usuario
// ========================================================================
// Solo usuarios con sesión activa pueden publicar reseñas
if (!isset($_SESSION['usuario_id'])) {
    echo json_encode(['success' => false, 'message' => 'Debes iniciar sesión para publicar una reseña']);
    exit;
}

// Obtener el contenido de la reseña desde el formulario POST
// Se limpia espacios en blanco al inicio y final
$contenido = trim($_POST['contenido'] ?? '');

// ========================================================================
// ✅ VALIDACIÓN: Verificar que el contenido no esté vacío
// ========================================================================
if ($contenido === '') {
    echo json_encode(['success' => false, 'message' => 'El contenido de la reseña no puede estar vacío']);
    exit;
}

try {
    // Conectar a la base de datos
    $conn = getConnection();

    // Preparar consulta de inserción
    // fecha_registro se establece automáticamente con NOW()
    $sql = "INSERT INTO resenas (id_usuario, contenido, fecha_registro) 
            VALUES (:id_usuario, :contenido, NOW())";

    $stmt = $conn->prepare($sql);
    
    // Ejecutar inserción con el ID del usuario autenticado
    $stmt->execute([
        ':id_usuario' => $_SESSION['usuario_id'],
        ':contenido' => $contenido
    ]);

    // ✅ Reseña publicada exitosamente
    echo json_encode(['success' => true, 'message' => 'Reseña publicada correctamente']);
    
} catch (PDOException $e) {
    // ❌ Error en la base de datos
    echo json_encode(['success' => false, 'message' => 'Error en servidor: ' . $e->getMessage()]);
}
