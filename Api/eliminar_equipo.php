<?php

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once '../Backend/conexion.php';

$data = json_decode(file_get_contents("php://input"), true);

if(!$data){

    echo json_encode([
        "status"=>"error",
        "message"=>"No se recibieron datos."
    ]);

    exit;

}

try{

    $sql="DELETE FROM equipos
          WHERE id_equipo=:id";

    $stmt=$pdo->prepare($sql);

    $stmt->execute([

        ":id"=>$data["id_equipo"]

    ]);

    echo json_encode([

        "status"=>"success",
        "message"=>"Equipo eliminado correctamente."

    ]);

}catch(PDOException $e){

    http_response_code(500);

    echo json_encode([

        "status"=>"error",
        "message"=>$e->getMessage()

    ]);

}

?>