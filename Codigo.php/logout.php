<?php
require_once 'database.php';

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    try {
        if (isset($_SESSION['user_id'])) {
            // Registrar logout
            $logManager = getLogManager();
            $logManager->logAction($_SESSION['user_id'], "LOGOUT: " . $_SESSION['username']);
        }
        
        // Destruir sesión
        session_destroy();
        
        echo json_encode([
            'success' => true,
            'message' => 'Sesión cerrada correctamente'
        ]);
        
    } catch (Exception $e) {
        error_log("Error en logout: " . $e->getMessage());
        echo json_encode([
            'success' => false,
            'message' => 'Error del servidor'
        ]);
    }
} else {
    echo json_encode([
        'success' => false,
        'message' => 'Método no permitido'
    ]);
}
?>
