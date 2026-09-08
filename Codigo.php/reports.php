<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

require_once 'conexion.php'; 

$data = json_decode(file_get_contents("php://input"));

if (!empty($data->tipo_incidente) && !empty($data->descripcion) && !empty($data->ubicacion)) {
    try {
        $query = "INSERT INTO reportes (
            id_tecnico, 
            id_equipo, 
            titulo, 
            tipo_incidente, 
            descripcion, 
            ubicacion, 
            prioridad, 
            estado
        ) VALUES (
            :id_tecnico, 
            :id_equipo, 
            :titulo, 
            :tipo_incidente, 
            :descripcion, 
            :ubicacion, 
            'Media', 
            'Pendiente'
        )";

        $stmt = $pdo->prepare($query);

        $stmt->bindParam(':id_tecnico', $data->id_tecnico);
        $stmt->bindParam(':id_equipo', $data->id_equipo);
        $stmt->bindParam(':titulo', $data->titulo);
        $stmt->bindParam(':tipo_incidente', $data->tipo_incidente);
        $stmt->bindParam(':descripcion', $data->descripcion);
        $stmt->bindParam(':ubicacion', $data->ubicacion);

        if ($stmt->execute()) {
            echo json_encode(["success" => true, "message" => "Reporte guardado correctamente."]);
        } else {
            echo json_encode(["success" => false, "message" => "No se pudo guardar el reporte."]);
        }
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Error BD: " . $e->getMessage()]);
    }
} else {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Datos incompletos."]);
}
?>