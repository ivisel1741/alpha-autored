<?php
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
ini_set('display_errors', 0);

try {
    require_once '../Backend/conexion.php'; 

    // Seleccionamos solo a los usuarios que tienen rol de Técnico
    $sql = "SELECT id_usuario, nombre, usuario FROM usuarios WHERE rol = 'Técnico'";
    $stmt = $pdo->query($sql);
    $tecnicos = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode($tecnicos);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => $e->getMessage()]);
}
?>