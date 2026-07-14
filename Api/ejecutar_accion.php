<?php
// Api/ejecutar_accion.php

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
ini_set('display_errors', 0); // Prevenir errores HTML que rompan el JSON

try {
    require_once '../Backend/conexion.php'; 
    // Nota: Si renombraste el archivo a conexion.php sin tilde, ajusta el nombre arriba.

    $json = file_get_contents('php://input');
    $data = json_decode($json, true);

    if (!$data || !isset($data['accion'])) {
        throw new Exception("No se recibió una acción válida.");
    }

    $tipo_accion = $data['accion'];
    
    // Por ahora usaremos el ID 1 (Ing. Juan Carlos) como el usuario que ejecuta la acción
    $id_usuario_actual = 1; 

    // 1. Registrar la acción en la tabla LOGS
    $sqlLog = "INSERT INTO logs (id_usuario, accion) VALUES (:id_usuario, :accion)";
    $stmtLog = $pdo->prepare($sqlLog);
    $stmtLog->execute([
        ':id_usuario' => $id_usuario_actual,
        ':accion' => "Ejecución rápida: " . $tipo_accion
    ]);

    // 2. Lógica específica según la acción
    if ($tipo_accion === 'respaldo_general') {
        
        // Simular que hacemos un respaldo del equipo principal (id_equipo = 1)
        $sqlRespaldo = "INSERT INTO respaldos (id_equipo, nombre_archivo, ruta_archivo) 
                        VALUES (:id_equipo, :nombre, :ruta)";
        $stmtRespaldo = $pdo->prepare($sqlRespaldo);
        
        $fechaStr = date('Ymd_His');
        $stmtRespaldo->execute([
            ':id_equipo' => 1, 
            ':nombre' => "backup_router_$fechaStr.cfg",
            ':ruta' => "/backups/rutas/backup_router_$fechaStr.cfg"
        ]);
        
        $mensaje = "Respaldo generado y log guardado en la base de datos.";
        
    } else if ($tipo_accion === 'limpiar_logs') {
        // En un caso real aquí harías: DELETE FROM logs WHERE fecha_hora < ...
        $mensaje = "Comando de limpieza de logs ejecutado.";
        
    } else {
        $mensaje = "Acción '$tipo_accion' ejecutada y registrada correctamente.";
    }

    echo json_encode([
        "status" => "success", 
        "message" => $mensaje
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        "status" => "error", 
        "message" => "Error BD: " . $e->getMessage()
    ]);
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        "status" => "error", 
        "message" => $e->getMessage()
    ]);
}
?>