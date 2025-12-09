<?php
/**
 * API de Gestión de Puntos Ecológicos
 * 
 * Endpoint principal para el CRUD (Crear, Leer, Actualizar, Eliminar) de puntos ecológicos
 * Maneja todas las operaciones relacionadas con la gestión del mapa interactivo
 * 
 * Acciones disponibles (parámetro ?action=):
 * - list     -> Listar todos los puntos ecológicos
 * - filter   -> Filtrar puntos por categoría y/o distrito
 * - get      -> Obtener un punto específico por ID
 * - create   -> Crear un nuevo punto (requiere autenticación)
 * - update   -> Actualizar un punto existente (requiere autenticación y permisos)
 * - delete   -> Eliminar un punto (requiere autenticación y permisos)
 * 
 * @author Mapa Ecológico
 * @version 1.0
 */

// Iniciar sesión para verificar autenticación en acciones protegidas
session_start();

// Limpiar el buffer de salida para evitar salida accidental antes del JSON
ob_start();

// Configurar respuesta como JSON y permitir cookies de sesión
header("Content-Type: application/json");
header('Access-Control-Allow-Credentials: true');

// Conectar con la base de datos
require_once '../config/db.php';

// Obtener la acción solicitada (por defecto: listar)
$action = $_GET['action'] ?? 'list';

/**
 * Obtiene el icono SVG correspondiente a una categoría de reciclaje
 * 
 * Esta función mapea cada categoría de residuo con su icono visual
 * para mostrar en el mapa interactivo y en las listas
 * 
 * @param string $category Categoría del punto ecológico
 * @return string HTML con la etiqueta <img> del icono SVG correspondiente
 */
function getIconForCategory($category) {
    // Mapeo de categorías a sus respectivos iconos SVG
    $icons = [
        'Plástico' => '<img src="/map-ecologico/svg/recycle.svg" width="32" height="32" alt="Plástico">',
        'Papel' => '<img src="/map-ecologico/svg/paper.svg" width="32" height="32" alt="Papel">',
        'Vidrio' => '<img src="/map-ecologico/svg/bottle.svg" width="32" height="32" alt="Vidrio">',
        'Pilas' => '<img src="/map-ecologico/svg/battery.svg" width="32" height="32" alt="Pilas">',
        'Electrónicos' => '<img src="/map-ecologico/svg/phone.svg" width="32" height="32" alt="Electrónicos">',
        'Compost' => '<img src="/map-ecologico/svg/compost.svg" width="32" height="32" alt="Compost">',
        'Aceite' => '<img src="/map-ecologico/svg/droplet.svg" width="32" height="32" alt="Aceite">',
        'Metal' => '<img src="/map-ecologico/svg/gear.svg" width="32" height="32" alt="Metal">',
        'Ropa' => '<img src="/map-ecologico/svg/shirt.svg" width="32" height="32" alt="Ropa">',
        'Otros' => '<img src="/map-ecologico/svg/gear.svg" width="32" height="32" alt="Otros">'
    ];
    
    // Si la categoría no existe en el mapeo, devolver icono genérico
    return $icons[$category] ?? '<img src="/map-ecologico/svg/pin.svg" width="32" height="32" alt="Punto">';
}

try {
    // Establecer conexión con la base de datos
    $conn = getConnection();

    // ========================================================================
    // ACCIÓN: LISTAR TODOS - Obtener todos los puntos ecológicos
    // ========================================================================
    if ($action === 'list') {
        // Consultar todos los puntos ordenados por ID descendente (más recientes primero)
        $stmt = $conn->query("SELECT * FROM puntos_ecologicos ORDER BY id DESC");
        $puntos = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // Añadir el icono SVG correspondiente a cada punto según su categoría
        // El & antes de $punto permite modificar el array directamente
        foreach ($puntos as &$punto) {
            $punto['categoria_icono'] = getIconForCategory($punto['categoria']);
        }

        // Limpiar el buffer de salida y enviar respuesta JSON
        ob_clean();
        echo json_encode(['success' => true, 'puntos' => $puntos]);
        exit;
    }

    // ========================================================================
    // ACCIÓN: FILTRAR - Buscar puntos por categoría y/o distrito
    // ========================================================================
    if ($action === 'filter') {
        // Obtener los parámetros de filtrado desde la URL
        $categoria = $_GET['categoria'] ?? '';
        $distrito = $_GET['distrito'] ?? '';

        // Construir consulta dinámica basada en los filtros proporcionados
        // WHERE 1=1 permite añadir condiciones AND sin preocuparse por el primer WHERE
        $sql = "SELECT * FROM puntos_ecologicos WHERE 1=1";
        $params = [];

        // Añadir filtro por categoría si se proporcionó
        if (!empty($categoria)) {
            $sql .= " AND categoria = ?";
            $params[] = $categoria;
        }

        // Añadir filtro por distrito si se proporcionó
        if (!empty($distrito)) {
            $sql .= " AND distrito = ?";
            $params[] = $distrito;
        }

        // Ejecutar consulta con los parámetros dinámicos
        $stmt = $conn->prepare($sql);
        $stmt->execute($params);
        $puntos = $stmt->fetchAll(PDO::FETCH_ASSOC);

        // Añadir iconos a cada punto filtrado
        foreach ($puntos as &$punto) {
            $punto['categoria_icono'] = getIconForCategory($punto['categoria']);
        }

        // Enviar respuesta con los puntos filtrados
        ob_clean();
        echo json_encode(['success' => true, 'puntos' => $puntos]);
        exit;
    }

    // ========================================================================
    // ACCIÓN: OBTENER - Recuperar un punto específico por su ID
    // ========================================================================
    if ($action === 'get') {
        // Obtener el ID del punto desde la URL
        $id = $_GET['id'] ?? 0;

        // Buscar el punto en la base de datos usando prepared statement
        $stmt = $conn->prepare("SELECT * FROM puntos_ecologicos WHERE id = ?");
        $stmt->execute([$id]);
        $punto = $stmt->fetch(PDO::FETCH_ASSOC);

        // Verificar si se encontró el punto
        if (!$punto) {
            throw new Exception("Punto no encontrado");
        }

        // Añadir el icono correspondiente a la categoría del punto
        $punto['categoria_icono'] = getIconForCategory($punto['categoria']);

        // Enviar el punto encontrado como respuesta
        ob_clean();
        echo json_encode(['success' => true, 'punto' => $punto]);
        exit;
    }

    // ========================================================================
    // ACCIÓN: CREAR - Insertar un nuevo punto ecológico
    // ========================================================================
    if ($action === 'create') {
        // SEGURIDAD: Verificar que el usuario está autenticado
        // Solo usuarios con sesión activa pueden agregar puntos
        if (!isset($_SESSION['usuario_id'])) {
            throw new Exception('Debes iniciar sesión para agregar puntos');
        }

        // Decodificar datos JSON enviados desde el frontend
        $data = json_decode(file_get_contents("php://input"), true);

        // VALIDACIÓN: Verificar que todos los campos obligatorios estén presentes
        if (empty($data['nombre']) || empty($data['categoria']) || empty($data['direccion']) || empty($data['distrito'])) {
            throw new Exception('Faltan datos obligatorios');
        }

        // Preparar consulta de inserción
        // fecha_registro se establece automáticamente con NOW()
        $sql = "INSERT INTO puntos_ecologicos 
                (nombre, categoria, direccion, distrito, horario, descripcion, id_usuario, fecha_registro)
                VALUES (?, ?, ?, ?, ?, ?, ?, NOW())";

        $stmt = $conn->prepare($sql);
        
        // Ejecutar inserción con los datos del usuario autenticado
        // Los campos opcionales (horario, descripcion) usan ?? '' como fallback
        $stmt->execute([
            $data['nombre'],
            $data['categoria'],
            $data['direccion'],
            $data['distrito'],
            $data['horario'] ?? '',
            $data['descripcion'] ?? '',
            $_SESSION['usuario_id']  // ID del usuario que creó el punto
        ]);

        // Punto creado exitosamente
        ob_clean();
        echo json_encode(['success' => true, 'message' => 'Punto creado exitosamente']);
        exit;
    }

    // ========================================================================
    // ACCIÓN: ACTUALIZAR - Modificar un punto ecológico existente
    // ========================================================================
    if ($action === 'update') {
        // SEGURIDAD: Verificar que el usuario está autenticado
        if (!isset($_SESSION['usuario_id'])) {
            throw new Exception('Debes iniciar sesión');
        }

        // Obtener datos JSON del cuerpo de la petición
        $data = json_decode(file_get_contents("php://input"), true);

        // Validar que se proporcionó el ID del punto a actualizar
        if (empty($data['id'])) {
            throw new Exception("ID no recibido");
        }

        // AUTORIZACIÓN: Verificar que el punto existe y pertenece al usuario
        // Esto previene que usuarios editen puntos que no crearon
        $checkStmt = $conn->prepare("SELECT id_usuario FROM puntos_ecologicos WHERE id = ?");
        $checkStmt->execute([$data['id']]);
        $punto = $checkStmt->fetch(PDO::FETCH_ASSOC);

        // Verificar si el punto existe en la base de datos
        if (!$punto) {
            throw new Exception('Punto no encontrado');
        }

        // Verificar si el usuario tiene permiso para editar este punto
        // Solo el creador original puede modificar el punto
        if ($punto['id_usuario'] != $_SESSION['usuario_id']) {
            throw new Exception('No tienes permiso para editar este punto');
        }

        // Preparar consulta de actualización
        $sql = "UPDATE puntos_ecologicos 
                SET nombre = ?, categoria = ?, direccion = ?, distrito = ?, horario = ?, descripcion = ?
                WHERE id = ?";

        $stmt = $conn->prepare($sql);
        
        // Ejecutar actualización con los nuevos datos
        $stmt->execute([
            $data['nombre'],
            $data['categoria'],
            $data['direccion'],
            $data['distrito'],
            $data['horario'],
            $data['descripcion'],
            $data['id']  // WHERE id = ?
        ]);

        // Punto actualizado correctamente
        ob_clean();
        echo json_encode(['success' => true, 'message' => 'Punto actualizado']);
        exit;
    }

    // ========================================================================
    // ACCIÓN: ELIMINAR - Borrar un punto ecológico
    // ========================================================================
    if ($action === 'delete') {
        // SEGURIDAD: Verificar que el usuario está autenticado
        if (!isset($_SESSION['usuario_id'])) {
            throw new Exception('Debes iniciar sesión');
        }

        // Obtener el ID del punto a eliminar desde la URL
        $id = $_GET['id'] ?? 0;

        // AUTORIZACIÓN: Verificar que el punto existe y pertenece al usuario
        $checkStmt = $conn->prepare("SELECT id_usuario FROM puntos_ecologicos WHERE id = ?");
        $checkStmt->execute([$id]);
        $punto = $checkStmt->fetch(PDO::FETCH_ASSOC);

        // Verificar si el punto existe
        if (!$punto) {
            throw new Exception('Punto no encontrado');
        }

        // Verificar si el usuario tiene permiso para eliminar
        // Solo el creador puede borrar su propio punto
        if ($punto['id_usuario'] != $_SESSION['usuario_id']) {
            throw new Exception('No tienes permiso para eliminar este punto');
        }

        // Ejecutar eliminación del punto
        $stmt = $conn->prepare("DELETE FROM puntos_ecologicos WHERE id = ?");
        $stmt->execute([$id]);

        // Punto eliminado exitosamente
        ob_clean();
        echo json_encode(['success' => true, 'message' => 'Punto eliminado']);
        exit;
    }

} catch (Exception $e) {
    // ========================================================================
    // MANEJO GLOBAL DE ERRORES
    // ========================================================================
    // Captura cualquier error que ocurra en cualquiera de las acciones anteriores
    
    // Establecer código de respuesta HTTP 500 (Error del servidor)
    http_response_code(500);
    
    // Limpiar buffer y enviar mensaje de error al frontend
    ob_clean();
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}

?>
