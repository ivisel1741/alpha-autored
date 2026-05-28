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
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $equipmentManager = getEquipmentManager();
        $configManager = getConfigurationManager();
        $logManager = getLogManager();
        
        // Obtener estadísticas de equipos
        $equipment = $equipmentManager->getAllEquipment();
        $totalEquipment = count($equipment);
        
        $byType = [];
        $byStatus = [];
        
        foreach ($equipment as $eq) {
            $type = $eq['tipo_equipo'];
            $status = $eq['estado'];
            
            if (!isset($byType[$type])) {
                $byType[$type] = 0;
            }
            $byType[$type]++;
            
            if (!isset($byStatus[$status])) {
                $byStatus[$status] = 0;
            }
            $byStatus[$status]++;
        }
        
        // Obtener logs recientes
        $recentLogs = $logManager->getRecentLogs(20);
        
        // Obtener estadísticas de configuraciones
        $configStats = [
            'total' => 0,
            'today' => 0
        ];
        
        $db = getDatabaseConnection();
        $statsQuery = "SELECT COUNT(*) as total,
                              SUM(CASE WHEN DATE(fecha_configuracion) = CURDATE() THEN 1 ELSE 0 END) as today
                       FROM configuraciones";
        
        $stats = $db->fetchOne($statsQuery);
        if ($stats) {
            $configStats['total'] = $stats['total'];
            $configStats['today'] = $stats['today'];
        }
        
        echo json_encode([
            'success' => true,
            'network_status' => [
                'total_equipment' => $totalEquipment,
                'by_type' => $byType,
                'by_status' => $byStatus,
                'equipment' => $equipment,
                'timestamp' => date('Y-m-d H:i:s')
            ],
            'recent_logs' => $recentLogs,
            'config_stats' => $configStats
        ]);
        
    } else {
        echo json_encode([
            'success' => false,
            'message' => 'Método no permitido'
        ]);
    }
    
} catch (Exception $e) {
    error_log("Error en dashboard.php: " . $e->getMessage());
    echo json_encode([
        'success' => false,
        'message' => 'Error del servidor'
    ]);
}
?>
