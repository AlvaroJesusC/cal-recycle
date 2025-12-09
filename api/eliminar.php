<?php
/**
 * API para Eliminar Puntos Ecológicos
 * 
 * Endpoint que permite eliminar un punto ecológico específico de la base de datos
 * mediante su ID pasado por URL
 * 
 * Uso: api/eliminar.php?id=123
 * 
 * @author Mapa Ecológico
 * @version 1.0
 */

// Configurar respuesta como JSON
header("Content-Type: application/json");

// Conectar con la base de datos
require_once "../config/db.php";

// Validar que se recibió el parámetro ID en la URL
// Sin ID no es posible identificar qué punto eliminar
if (!isset($_GET["id"])) {
    echo json_encode(["success" => false, "mensaje" => "ID no recibido"]);
    exit;
}

// Obtener el ID del punto a eliminar
$id = $_GET["id"];

try {
    // Conectar a la base de datos
    $conn = getConnection();
    
    // Preparar la consulta de eliminación usando prepared statement
    // Esto previene inyección SQL al sanitizar automáticamente el parámetro
    $stmt = $conn->prepare("DELETE FROM puntos_ecologicos WHERE id = ?");
    
    // Ejecutar la eliminación y capturar si fue exitosa
    $success = $stmt->execute([$id]);

    // Enviar respuesta indicando si se eliminó correctamente
    echo json_encode([
        "success" => $success,
        "mensaje" => $success ? "Eliminado" : "Error al eliminar"
    ]);
    
} catch (Exception $e) {
    // Capturar cualquier error de base de datos o sistema
    // y devolverlo al frontend para debugging
    echo json_encode(["success" => false, "mensaje" => $e->getMessage()]);
}
