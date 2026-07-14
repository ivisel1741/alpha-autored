<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
ini_set('display_errors', 0);

try {
    require_once '../Backend/conexion.php'; 

    $json = file_get_contents('php://input');
    $data = json_decode($json, true);

    if (!$data || empty(trim($data['accion']))) {
        throw new Exception("La descripción del log es obligatoria.");
    }

    // Por ahora asignamos el ID 1 (Ing. Juan Carlos)
    $id_usuario = 1; 
    
    $sql = "INSERT INTO logs (id_usuario, accion) VALUES (:id_usuario, :accion)";
    $stmt = $pdo->prepare($sql);
    
    $stmt->execute([
        ':id_usuario' => $id_usuario,
        ':accion' => trim($data['accion'])
    ]);

    echo json_encode([
        "status" => "success", 
        "message" => "Log manual registrado correctamente."
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Error BD: " . $e->getMessage()]);
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>