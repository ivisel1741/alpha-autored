<?php

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../Backend/conexion.php';

$data = json_decode(file_get_contents("php://input"), true);

if (!$data) {
    echo json_encode([
        "status" => "error",
        "message" => "No se recibieron datos."
    ]);
    exit;
}

try {

    $sql = "UPDATE equipos SET

        nombre_equipo = :nombre,
        tipo_equipo = :tipo,
        direccion_ip = :ip,
        mac_address = :mac,
        ubicacion = :ubicacion,
        estado = :estado

        WHERE id_equipo = :id";

    $stmt = $pdo->prepare($sql);

    $stmt->execute([

        ':nombre'     => $data['nombre_equipo'],
        ':tipo'       => $data['tipo_equipo'],
        ':ip'         => $data['direccion_ip'],
        ':mac'        => $data['mac_address'],
        ':ubicacion'  => $data['ubicacion'],
        ':estado'     => $data['estado'],
        ':id'         => $data['id_equipo']

    ]);

    echo json_encode([
        "status" => "success",
        "message" => "Equipo actualizado correctamente."
    ]);

} catch(PDOException $e){

    http_response_code(500);

    echo json_encode([
        "status"=>"error",
        "message"=>$e->getMessage()
    ]);

}

?>