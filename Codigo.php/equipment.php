<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

require_once 'database.php';

// PARCHE PARA PRUEBAS: Asignamos ID temporal si no hay sesión activa
if (!isset($_SESSION['user_id'])) {
    $_SESSION['user_id'] = 1; 
}

try {
    // Instanciar tu gestor de equipos
    $equipmentManager = getEquipmentManager();
    
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        // Obtener todos los equipos usando tu método
        $equipment = $equipmentManager->getAllEquipment();
        
        echo json_encode([
            'success' => true,
            'equipment' => $equipment
        ]);
        
    } elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $data = json_decode(file_get_contents('php://input'), true);
        
        $nombreEquipo = $data['nombre_equipo'] ?? '';
        $tipoEquipo = $data['tipo_equipo'] ?? '';
        $direccionIp = $data['direccion_ip'] ?? '';
        $macAddress = $data['mac_address'] ?? null;
        $ubicacion = $data['ubicacion'] ?? null;
        
        if (empty($nombreEquipo) || empty($tipoEquipo) || empty($direccionIp)) {
            echo json_encode(['success' => false, 'message' => 'Nombre, tipo y dirección IP son requeridos']);
            exit;
        }
        
        // Crear usando tu método
        $equipmentId = $equipmentManager->createEquipment(
            $nombreEquipo, $tipoEquipo, $direccionIp, $macAddress, $ubicacion
        );
        
        if ($equipmentId) {
            $logManager = getLogManager();
            $logManager->logAction($_SESSION['user_id'], "CREAR_EQUIPO: $nombreEquipo");
            
            echo json_encode([
                'success' => true, 
                'message' => 'Equipo creado exitosamente',
                'equipment_id' => $equipmentId
            ]);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error creando equipo']);
        }
        
    }
} catch (Exception $e) {
    error_log("Error en equipment.php: " . $e->getMessage());
    echo json_encode(['success' => false, 'message' => 'Error del servidor: ' . $e->getMessage()]);
}
?>