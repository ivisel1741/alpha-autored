<?php
// 1. Ocultamos los errores HTML para que NO rompan la estructura JSON
ini_set('display_errors', 0);
error_reporting(E_ALL);

// 2. IMPORTANTE: Requerir la base de datos PRIMERO.
// Como database.php tiene un session_start(), debe ir antes de cualquier header()
require_once '../Codigo.php/database.php';

// 3. Ahora sí, enviamos las cabeceras para que JavaScript reciba el JSON
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// Si no hay sesión activa (porque estás probando directo), forzamos un ID temporal
if (!isset($_SESSION['user_id'])) {
    $_SESSION['user_id'] = 1; 
}

$data = json_decode(file_get_contents("php://input"));

// Validar que los campos no estén vacíos
if (!empty($data->tipo_incidente) && !empty($data->descripcion) && !empty($data->ubicacion)) {
    try {
        $db = getDatabaseConnection();
        
        $sql = "INSERT INTO reportes (
            id_tecnico, id_equipo, titulo, tipo_incidente, descripcion, ubicacion, prioridad, estado
        ) VALUES (?, ?, ?, ?, ?, ?, 'Media', 'Pendiente')";
        
        $id_equipo = !empty($data->id_equipo) ? $data->id_equipo : null;
        
        // Armamos el arreglo de parámetros asegurándonos de que id_tecnico exista
        $id_tecnico = isset($data->id_tecnico) ? $data->id_tecnico : $_SESSION['user_id'];
        
        $params = [
            $id_tecnico,
            $id_equipo,
            $data->titulo,
            $data->tipo_incidente,
            $data->descripcion,
            $data->ubicacion
        ];
        
        $insertId = $db->insert($sql, $params);
        
        if ($insertId) {
            // Registramos la acción usando tu gestor
            $logManager = getLogManager();
            $logManager->logAction($_SESSION['user_id'], "CREÓ REPORTE: " . $data->titulo);

            echo json_encode(["success" => true, "message" => "Reporte guardado correctamente."]);
        } else {
            echo json_encode(["success" => false, "message" => "No se pudo guardar el reporte."]);
        }
    } catch (Exception $e) {
        // Si falla la base de datos, lo capturamos como JSON
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Error BD: " . $e->getMessage()]);
    }
} else {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Datos incompletos. Faltan campos."]);
}
?>