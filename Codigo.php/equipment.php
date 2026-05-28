<?php
require_once 'database.php';

header('Content-Type: application/json');

// Verificar autenticación
if (!isset($_SESSION['user_id'])) {
    echo json_encode([
        'success' => false,
        'message' => 'No autenticado'
    ]);
    exit;
}

try {
    $equipmentManager = getEquipmentManager();
    
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        // Obtener todos los equipos
        $equipment = $equipmentManager->getAllEquipment();
        
        echo json_encode([
            'success' => true,
            'equipment' => $equipment
        ]);
        
    } elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
        // Crear nuevo equipo
        $data = json_decode(file_get_contents('php://input'), true);
        
        $nombreEquipo = $data['nombre_equipo'] ?? '';
        $tipoEquipo = $data['tipo_equipo'] ?? '';
        $direccionIp = $data['direccion_ip'] ?? '';
        $macAddress = $data['mac_address'] ?? null;
        $ubicacion = $data['ubicacion'] ?? null;
        
        if (empty($nombreEquipo) || empty($tipoEquipo) || empty($direccionIp)) {
            echo json_encode([
                'success' => false,
                'message' => 'Nombre, tipo y dirección IP son requeridos'
            ]);
            exit;
        }
        
        $equipmentId = $equipmentManager->createEquipment(
            $nombreEquipo,
            $tipoEquipo,
            $direccionIp,
            $macAddress,
            $ubicacion
        );
        
        if ($equipmentId) {
            // Registrar acción
            $logManager = getLogManager();
            $logManager->logAction($_SESSION['user_id'], "CREAR_EQUIPO: $nombreEquipo");
            
            echo json_encode([
                'success' => true,
                'message' => 'Equipo creado exitosamente',
                'equipment_id' => $equipmentId
            ]);
        } else {
            echo json_encode([
                'success' => false,
                'message' => 'Error creando equipo'
            ]);
        }
        
    } elseif ($_SERVER['REQUEST_METHOD'] === 'PUT') {
        // Actualizar equipo
        $data = json_decode(file_get_contents('php://input'), true);
        
        $equipmentId = $data['id_equipo'] ?? 0;
        $estado = $data['estado'] ?? '';
        
        if (empty($equipmentId) || empty($estado)) {
            echo json_encode([
                'success' => false,
                'message' => 'ID y estado son requeridos'
            ]);
            exit;
        }
        
        $result = $equipmentManager->updateEquipmentStatus($equipmentId, $estado);
        
        if ($result) {
            // Registrar acción
            $logManager = getLogManager();
            $logManager->logAction($_SESSION['user_id'], "ACTUALIZAR_EQUIPO: $equipmentId a $estado");
            
            echo json_encode([
                'success' => true,
                'message' => 'Equipo actualizado exitosamente'
            ]);
        } else {
            echo json_encode([
                'success' => false,
                'message' => 'Error actualizando equipo'
            ]);
        }
        
    } else {
        echo json_encode([
            'success' => false,
            'message' => 'Método no permitido'
        ]);
    }
    
} catch (Exception $e) {
    error_log("Error en equipment.php: " . $e->getMessage());
    echo json_encode([
        'success' => false,
        'message' => 'Error del servidor'
    ]);
}
?>
