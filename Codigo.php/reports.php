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
        // Obtener reportes/configuraciones recientes
        $configManager = getConfigurationManager();
        $reports = $configManager->getRecentConfigurations(50);
        
        echo json_encode([
            'success' => true,
            'reports' => $reports
        ]);
        
    } elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
        // Crear nuevo reporte/configuración
        $data = json_decode(file_get_contents('php://input'), true);
        
        $equipmentId = $data['id_equipo'] ?? 0;
        $comando = $data['comando'] ?? '';
        $resultado = $data['resultado'] ?? '';
        
        if (empty($equipmentId) || empty($comando)) {
            echo json_encode([
                'success' => false,
                'message' => 'ID de equipo y comando son requeridos'
            ]);
            exit;
        }
        
        $configManager = getConfigurationManager();
        $configId = $configManager->saveConfiguration(
            $equipmentId,
            $_SESSION['user_id'],
            $comando,
            $resultado
        );
        
        if ($configId) {
            // Registrar acción
            $logManager = getLogManager();
            $logManager->logAction($_SESSION['user_id'], "CREAR_REPORTE: $comando");
            
            echo json_encode([
                'success' => true,
                'message' => 'Reporte creado exitosamente',
                'config_id' => $configId
            ]);
        } else {
            echo json_encode([
                'success' => false,
                'message' => 'Error creando reporte'
            ]);
        }
        
    } else {
        echo json_encode([
            'success' => false,
            'message' => 'Método no permitido'
        ]);
    }
    
} catch (Exception $e) {
    error_log("Error en reports.php: " . $e->getMessage());
    echo json_encode([
        'success' => false,
        'message' => 'Error del servidor'
    ]);
}
?>
