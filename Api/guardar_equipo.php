<?php
// Api/guardar_equipo.php

// 1. Forzamos a que PHP devuelva JSON sí o sí, sin imprimir errores HTML sueltos
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');

// Ocultar errores en pantalla (evita el <br><b>) y los maneja internamente
ini_set('display_errors', 0);

try {
    // 2. Conectar a la base de datos (ajusta la ruta según tu estructura)
    require_once '../Backend/conexion.php'; // o Conexión.php si mantuviste la tilde

    // 3. Recibir los datos enviados por fetch()
    $json = file_get_contents('php://input');
    $data = json_decode($json, true);

    // Validar que realmente llegaron datos
    if (!$data) {
        throw new Exception("No se recibieron datos válidos desde el formulario.");
    }

    // 4. Preparar la consulta SQL (Evita inyecciones SQL)
    $sql = "INSERT INTO equipos (nombre_equipo, tipo_equipo, direccion_ip, mac_address, ubicacion, estado) 
            VALUES (:nombre, :tipo, :ip, :mac, :ubicacion, :estado)";
            
    $stmt = $pdo->prepare($sql);
    
    // 5. Ejecutar pasando los valores
    $stmt->execute([
        ':nombre' => $data['nombre_equipo'],
        ':tipo' => $data['tipo_equipo'],
        ':ip' => $data['direccion_ip'],
        ':mac' => $data['mac_address'],
        ':ubicacion' => $data['ubicacion'],
        ':estado' => $data['estado']
    ]);

    // 6. Si todo salió bien, respondemos con éxito en formato JSON
    echo json_encode([
        "status" => "success", 
        "message" => "Equipo registrado exitosamente."
    ]);

} catch (PDOException $e) {
    // Error de base de datos (ej. tabla no existe, campo incorrecto)
    http_response_code(500);
    echo json_encode([
        "status" => "error", 
        "message" => "Error en la Base de Datos: " . $e->getMessage()
    ]);

} catch (Exception $e) {
    // Otro tipo de errores
    http_response_code(400);
    echo json_encode([
        "status" => "error", 
        "message" => $e->getMessage()
    ]);
}
?>