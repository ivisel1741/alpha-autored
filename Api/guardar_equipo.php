<?php
// api/guardar_equipo.php
header('Content-Type: application/json');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../Backend/Conexión.php';

// Leer el JSON que envía el frontend mediante fetch()
$data = json_decode(file_get_contents('php://input'), true);

if ($data) {
    try {
        // Preparamos la consulta SQL
        $sql = "INSERT INTO equipos (nombre_equipo, tipo_equipo, direccion_ip, mac_address, ubicacion, estado) 
                VALUES (:nombre, :tipo, :ip, :mac, :ubicacion, :estado)";
                
        $stmt = $pdo->prepare($sql);
        
        // Ejecutamos pasando los valores del array
        $stmt->execute([
            ':nombre' => $data['nombre_equipo'],
            ':tipo' => $data['tipo_equipo'],
            ':ip' => $data['direccion_ip'],
            ':mac' => $data['mac_address'],
            ':ubicacion' => $data['ubicacion'],
            ':estado' => $data['estado']
        ]);

        echo json_encode(['status' => 'success', 'message' => 'Equipo guardado correctamente']);

    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['status' => 'error', 'message' => $e->getMessage()]);
    }
} else {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Datos no recibidos']);
}
?>