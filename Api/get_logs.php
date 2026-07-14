<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
ini_set('display_errors', 0);

try {
    require_once '../Backend/conexion.php'; 

    // Unimos la tabla logs con usuarios para obtener el nombre del técnico
    $sql = "SELECT l.id_log, l.accion, l.fecha_hora, u.nombre as nombre_tecnico 
            FROM logs l 
            LEFT JOIN usuarios u ON l.id_usuario = u.id_usuario 
            ORDER BY l.id_log DESC 
            LIMIT 50"; // Limitamos a los últimos 50 para no saturar la vista
            
    $stmt = $pdo->query($sql);
    $logs = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode($logs);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => $e->getMessage()]);
}
?>