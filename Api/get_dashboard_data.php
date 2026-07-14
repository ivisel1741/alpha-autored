<?php
// api/get_dashboard_data.php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *'); // Permite peticiones locales

require_once '../Backend/conexion.php';

try {
    $respuesta = [];

    // 1. Obtener los KPIs usando COUNT()
    $kpis = [];
    $kpis['totalEquipos'] = $pdo->query("SELECT COUNT(*) FROM equipos")->fetchColumn();
    $kpis['totalTecnicos'] = $pdo->query("SELECT COUNT(*) FROM usuarios WHERE rol = 'Técnico'")->fetchColumn();
    $kpis['totalRespaldos'] = $pdo->query("SELECT COUNT(*) FROM respaldos")->fetchColumn();
    // Sesiones activas hoy (basado en la fecha de la tabla sesiones)
    $kpis['sesionesActivas'] = $pdo->query("SELECT COUNT(*) FROM sesiones WHERE DATE(fecha) = CURDATE()")->fetchColumn();
    
    $respuesta['kpis'] = $kpis;

    // 2. Obtener los últimos 5 equipos registrados
    $stmt = $pdo->query("SELECT nombre_equipo, tipo_equipo, direccion_ip, estado FROM equipos ORDER BY id_equipo DESC LIMIT 5");
    $respuesta['equipos'] = $stmt->fetchAll();

    // Devolver JSON
    echo json_encode($respuesta);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
?>