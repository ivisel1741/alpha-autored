<?php
// api/get_equipos.php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

require_once '../Backend/Conexión.php';

try {
    // Obtenemos todos los equipos ordenados del más nuevo al más viejo
    $sql = "SELECT id_equipo, nombre_equipo, tipo_equipo, direccion_ip, mac_address, ubicacion, estado 
            FROM equipos 
            ORDER BY id_equipo DESC";
            
    $stmt = $pdo->query($sql);
    $equipos = $stmt->fetchAll();

    echo json_encode($equipos);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
?>