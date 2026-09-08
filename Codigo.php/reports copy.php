<?php
// Permitir peticiones (Ajusta los headers de CORS si es necesario)
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");

// Requerir la conexión a la BD basándonos en tu estructura de carpetas
require_once '../Backend/conexion.php'; 

// Obtener los datos JSON enviados por fetch()
$data = json_decode(file_get_contents("php://input"));

if (!empty($data->tipo_incidente) && !empty($data->descripcion) && !empty($data->ubicacion)) {
    try {
        // Asume que la tabla se llama 'reportes' según tu imagen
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
            'Media',    -- Prioridad por defecto
            'Pendiente' -- Estado inicial por defecto
        )";

        $stmt = $pdo->prepare($query);

        // Bind de los parámetros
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
        // Manejo de errores de PDO
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Error en la base de datos: " . $e->getMessage()]);
    }
} else {
    http_response_code(400);
    echo json_encode(["success" => false, "message" => "Datos incompletos. Revisa los campos obligatorios."]);
}
?>