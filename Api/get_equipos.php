<?php

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');

require_once '../Backend/conexion.php';

try {

    $sql = "SELECT
                id_equipo,
                nombre_equipo,
                tipo_equipo,
                direccion_ip,
                mac_address,
                ubicacion,
                estado
            FROM equipos
            ORDER BY id_equipo DESC";

    $stmt = $pdo->prepare($sql);
    $stmt->execute();

    $equipos = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode($equipos);

} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        "status" => "error",
        "message" => $e->getMessage()
    ]);

}