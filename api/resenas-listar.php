<?php
/**
 * API para Listar Reseñas
 * 
 * Endpoint que devuelve todas las reseñas publicadas en la plataforma
 * junto con la información del usuario que las escribió (nombre y apellidos)
 * 
 * Método HTTP: GET
 * Acceso: Público (no requiere autenticación)
 * 
 * @author Mapa Ecológico
 * @version 1.0
 */

// Configurar respuesta como JSON y permitir cookies de sesión
header('Content-Type: application/json');
header('Access-Control-Allow-Credentials: true');

// Conectar con la base de datos
require_once '../config/db.php';

try {
    // Conectar a la base de datos
    $conn = getConnection();

    // ========================================================================
    // CONSULTA: Obtener reseñas con información del autor
    // ========================================================================
    // Se usa INNER JOIN para combinar datos de dos tablas:
    // - resenas: contiene el ID, contenido y fecha de la reseña
    // - usuarios: contiene nombre y apellidos del autor
    // 
    // Se ordenan por fecha_registro DESC (más recientes primero)
    $sql = "SELECT r.id_resena, r.contenido, r.fecha_registro, r.id_usuario,
                   u.nombre, u.apellidos
            FROM resenas r
            INNER JOIN usuarios u ON r.id_usuario = u.id_usuario
            ORDER BY r.fecha_registro DESC";

    $stmt = $conn->prepare($sql);
    $stmt->execute();

    // Recuperar todas las reseñas como array asociativo
    $reseñas = $stmt->fetchAll(PDO::FETCH_ASSOC);

    // ✅ Enviar reseñas al frontend
    echo json_encode(['success' => true, 'reseñas' => $reseñas]);

} catch (PDOException $e) {
    // ❌ Error en la base de datos
    echo json_encode(['success' => false, 'message' => 'Error en servidor: ' . $e->getMessage()]);
}
