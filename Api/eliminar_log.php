<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
ini_set('display_errors', 0);

try {
    require_once '../Backend/conexion.php'; 

    $json = file_get_contents('php://input');
    $data = json_decode($json, true);

    if (!isset($data['id_log'])) {
        throw new Exception("ID de log no proporcionado.");
    }

    $sql = "DELETE FROM logs WHERE id_log = :id";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([':id' => $data['id_log']]);

    echo json_encode([
        "status" => "success", 
        "message" => "Registro eliminado correctamente."
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => $e->getMessage()]);
}
?>