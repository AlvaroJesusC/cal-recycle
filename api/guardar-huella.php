<?php
/**
 * API para Guardar Cálculo de Huella de Carbono
 * 
 * Este endpoint recibe los resultados de la calculadora de huella de carbono
 * y los guarda en múltiples tablas relacionadas de la base de datos.
 * 
 * Utiliza TRANSACCIONES para garantizar la integridad de los datos:
 * - Si alguna inserción falla, se revierten TODOS los cambios (rollback)
 * - Solo si todas las inserciones son exitosas, se confirman los cambios (commit)
 * 
 * Tablas involucradas:
 * 1. calculadora_Huella (tabla principal con totales)
 * 2. Consumo_Electrico (desglose de energía)
 * 3. Transporte (desglose de transporte)
 * 4. Alimentacion (desglose de alimentación)
 * 5. Consumo (desglose de consumo general)
 * 
 * @author Mapa Ecológico
 * @version 1.0
 */

// Configurar headers CORS para permitir peticiones desde el frontend
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

// Incluir la conexión a base de datos desde el módulo de configuración
require_once __DIR__ . '/../config/db.php';

try {
    // Obtener conexión PDO a la base de datos
    $pdo = getConnection();
    
    // Recibir datos JSON enviados desde el frontend
    // Se espera un objeto con todos los valores calculados de la huella de carbono
    $datos = json_decode(file_get_contents('php://input'), true);
    
    // ========================================================================
    // INICIAR TRANSACCIÓN
    // ========================================================================
    // Una transacción garantiza que TODAS las operaciones se completen exitosamente
    // o NINGUNA se aplique. Esto previene datos inconsistentes.
    $pdo->beginTransaction();
    
    // ========================================================================
    // INSERTAR EN: calculadora_Huella (Tabla Principal)
    // ========================================================================
    // Esta tabla almacena el resumen global del cálculo
    $sql1 = "INSERT INTO calculadora_Huella (id_usuario, resultado_total, arboles_necesarios, comparacion) 
             VALUES (:id_usuario, :resultado_total, :arboles_necesarios, :comparacion)";
    $stmt1 = $pdo->prepare($sql1);
    $stmt1->execute([
        ':id_usuario' => $datos['id_usuario'],
        ':resultado_total' => $datos['resultado_total'],
        ':arboles_necesarios' => $datos['arboles_necesarios'],
        ':comparacion' => $datos['comparacion']
    ]);
    
    // Obtener el ID del cálculo recién insertado
    // Este ID se usará como clave foránea en las siguientes tablas
    $id_calculo = $pdo->lastInsertId();
    
    // ========================================================================
    // INSERTAR EN: Consumo_Electrico (Desglose de Energía)
    // ========================================================================
    // Guarda las emisiones generadas por el consumo eléctrico
    $sql2 = "INSERT INTO Consumo_Electrico (id_calculo, id_usuario, emision_generada, porcentaje_total) 
             VALUES (:id_calculo, :id_usuario, :emision_generada, :porcentaje_total)";
    $stmt2 = $pdo->prepare($sql2);
    $stmt2->execute([
        ':id_calculo' => $id_calculo,
        ':id_usuario' => $datos['id_usuario'],
        ':emision_generada' => $datos['energia_emision'],
        ':porcentaje_total' => $datos['energia_porcentaje']
    ]);
    
    // ========================================================================
    // INSERTAR EN: Transporte (Desglose de Movilidad)
    // ========================================================================
    // Guarda las emisiones generadas por el uso de vehículos/transporte
    $sql3 = "INSERT INTO Transporte (id_calculo, id_usuario, emision_generada, porcentaje_total) 
             VALUES (:id_calculo, :id_usuario, :emision_generada, :porcentaje_total)";
    $stmt3 = $pdo->prepare($sql3);
    $stmt3->execute([
        ':id_calculo' => $id_calculo,
        ':id_usuario' => $datos['id_usuario'],
        ':emision_generada' => $datos['transporte_emision'],
        ':porcentaje_total' => $datos['transporte_porcentaje']
    ]);
    
    // ========================================================================
    // INSERTAR EN: Alimentacion (Desglose de Dieta)
    // ========================================================================
    // Guarda las emisiones generadas por hábitos alimenticios
    $sql4 = "INSERT INTO Alimentacion (id_calculo, id_usuario, emision_generada, porcentaje_total) 
             VALUES (:id_calculo, :id_usuario, :emision_generada, :porcentaje_total)";
    $stmt4 = $pdo->prepare($sql4);
    $stmt4->execute([
        ':id_calculo' => $id_calculo,
        ':id_usuario' => $datos['id_usuario'],
        ':emision_generada' => $datos['alimentacion_emision'],
        ':porcentaje_total' => $datos['alimentacion_porcentaje']
    ]);
    
    // ========================================================================
    // INSERTAR EN: Consumo (Desglose de Consumo General)
    // ========================================================================
    // Guarda las emisiones generadas por compras y consumo de productos
    $sql5 = "INSERT INTO Consumo (id_calculo, id_usuario, emision_generada, porcentaje_total) 
             VALUES (:id_calculo, :id_usuario, :emision_generada, :porcentaje_total)";
    $stmt5 = $pdo->prepare($sql5);
    $stmt5->execute([
        ':id_calculo' => $id_calculo,
        ':id_usuario' => $datos['id_usuario'],
        ':emision_generada' => $datos['consumo_emision'],
        ':porcentaje_total' => $datos['consumo_porcentaje']
    ]);
    
    // ========================================================================
    // CONFIRMAR TRANSACCIÓN
    // ========================================================================
    // Si llegamos hasta aquí sin errores, todas las inserciones fueron exitosas
    // Confirmamos los cambios en la base de datos
    $pdo->commit();
    
    // Enviar respuesta exitosa al frontend
    echo json_encode([
        'success' => true,
        'id_calculo' => $id_calculo,
        'mensaje' => 'Huella de carbono guardada exitosamente'
    ]);
    
} catch (Exception $e) {
    // ========================================================================
    // MANEJO DE ERRORES
    // ========================================================================
    // Si hubo algún error, revertir TODOS los cambios realizados
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    
    // Enviar respuesta de error al frontend
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
}
?>