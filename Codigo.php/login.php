<?php
require_once 'database.php';

header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    
    $username = $data['username'] ?? '';
    $password = $data['password'] ?? '';
    $userType = $data['user_type'] ?? '';
    
    if (empty($username) || empty($password) || empty($userType)) {
        echo json_encode([
            'success' => false,
            'message' => 'Todos los campos son requeridos'
        ]);
        exit;
    }
    
    try {
        $userManager = getUserManager();
        $user = $userManager->authenticate($username, $password);
        
        if ($user) {
            // Verificar que el rol coincida
            $roleMapping = [
                'admin' => 'Administrador',
                'tecnico' => 'Técnico'
            ];
            
            $expectedRole = $roleMapping[$userType] ?? '';
            
            if ($user['rol'] === $expectedRole) {
                // Registrar sesión
                $userManager->logSession($user['id_usuario']);
                
                // Guardar en sesión PHP
                $_SESSION['user_id'] = $user['id_usuario'];
                $_SESSION['username'] = $user['usuario'];
                $_SESSION['nombre'] = $user['nombre'];
                $_SESSION['rol'] = $user['rol'];
                
                // Registrar acción
                $logManager = getLogManager();
                $logManager->logAction($user['id_usuario'], "LOGIN_EXITOSO: $username");
                
                echo json_encode([
                    'success' => true,
                    'user' => [
                        'id' => $user['id_usuario'],
                        'nombre' => $user['nombre'],
                        'rol' => $user['rol']
                    ]
                ]);
            } else {
                echo json_encode([
                    'success' => false,
                    'message' => 'Tipo de usuario incorrecto'
                ]);
            }
        } else {
            echo json_encode([
                'success' => false,
                'message' => 'Credenciales incorrectas'
            ]);
        }
        
    } catch (Exception $e) {
        error_log("Error en login: " . $e->getMessage());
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
