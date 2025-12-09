<?php
/**
 * API para Eliminar Reseñas
 * 
 * Endpoint que permite a usuarios eliminar sus propias reseñas
 * Incluye validación de permisos: solo el autor puede eliminar su reseña
 * 
 * Método HTTP: POST
 * Requiere: Sesión de usuario activa y permisos de autor
 * 
 * @author Mapa Ecológico
 * @version 1.0
 */

// Iniciar sesión para verificar autenticación y permisos
session_start();

// Configurar respuesta como JSON y permitir cookies de sesión
header('Content-Type: application/json');
header('Access-Control-Allow-Credentials: true');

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
// 🔒 SEGURIDAD: Validar que el usuario está autenticado
// ========================================================================
if (!isset($_SESSION['usuario_id'])) {
    echo json_encode(['success' => false, 'message' => 'Debes iniciar sesión']);
    exit;
}

// Obtener datos JSON del cuerpo de la petición
$data = json_decode(file_get_contents("php://input"), true);

// Extraer el ID de la reseña a eliminar
$id_resena = $data['id_resena'] ?? null;

// ========================================================================
// ✅ VALIDACIÓN: Verificar que se proporcionó un ID válido
// ========================================================================
if (!$id_resena) {
    echo json_encode(['success' => false, 'message' => 'ID de reseña inválido']);
    exit;
}

// Obtener el ID del usuario autenticado
$usuario_id = $_SESSION['usuario_id'];

try {
    // Conectar a la base de datos
    $conn = getConnection();

    // ========================================================================
    // 🔒 AUTORIZACIÓN: Verificar que la reseña existe y pertenece al usuario
    // ========================================================================
    // Esto previene que usuarios eliminen reseñas de otros
    $stmt = $conn->prepare("SELECT id_usuario FROM resenas WHERE id_resena = :id_resena LIMIT 1");
    $stmt->execute(['id_resena' => $id_resena]);
    $resena = $stmt->fetch(PDO::FETCH_ASSOC);

    // Verificar si la reseña existe en la base de datos
    if (!$resena) {
        echo json_encode(['success' => false, 'message' => 'Reseña no encontrada']);
        exit;
    }

    // Verificar si el usuario tiene permiso para eliminar esta reseña
    // Solo el autor original puede borrar su propia reseña
    if ($resena['id_usuario'] != $usuario_id) {
        echo json_encode(['success' => false, 'message' => 'No tienes permiso para eliminar esta reseña']);
        exit;
    }

    // ========================================================================
    // ELIMINAR LA RESEÑA
    // ========================================================================
    $delete = $conn->prepare("DELETE FROM resenas WHERE id_resena = :id_resena");
    $delete->execute(['id_resena' => $id_resena]);

    // ✅ Reseña eliminada exitosamente
    echo json_encode(['success' => true, 'message' => 'Reseña eliminada correctamente']);

} catch (PDOException $e) {
    // ❌ Error en la base de datos
    echo json_encode(['success' => false, 'message' => 'Error en servidor: ' . $e->getMessage()]);
}
