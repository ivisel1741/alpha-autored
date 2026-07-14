<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
ini_set('display_errors', 0);

try {
    require_once '../Backend/conexion.php'; 

    $json = file_get_contents('php://input');
    $data = json_decode($json, true);

    if (!$data || !isset($data['id_tecnico'])) {
        throw new Exception("Datos incompletos para la asignación.");
    }

    // Para simular el envío y no alterar la base de datos de forma drástica, 
    // registramos esta asignación como un evento en la tabla LOGS.
    // El técnico "inicia sesión", revisaría los logs o una vista para ver sus tareas.
    
    // Usamos el ID del técnico como destinatario del log
    $id_tecnico = $data['id_tecnico'];
    $nombre_equipo = $data['nombre_equipo'];
    $instrucciones = $data['instrucciones'];

    $accion = "NUEVA ASIGNACIÓN: Revisar equipo [$nombre_equipo]. Instrucciones: $instrucciones";

    $sql = "INSERT INTO logs (id_usuario, accion) VALUES (:id_usuario, :accion)";
    $stmt = $pdo->prepare($sql);
    
    $stmt->execute([
        ':id_usuario' => $id_tecnico,
        ':accion' => $accion
    ]);

    echo json_encode([
        "status" => "success", 
        "message" => "Asignación registrada correctamente."
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Error BD: " . $e->getMessage()]);
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>