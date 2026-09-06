<?php
// login.php
session_start();
require '../Backend/conexion.php';

// Configuramos la respuesta como JSON
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $usuario = $_POST['usuario'] ?? '';
    $password = $_POST['password'] ?? '';
    $userType = $_POST['userType'] ?? '';

    if (empty($usuario) || empty($password) || empty($userType)) {
        echo json_encode(['success' => false, 'message' => 'Por favor completa todos los campos']);
        exit;
    }

    try {
        // Consultamos la tabla 'usuarios'. Notar la columna 'contraseña' con 'ñ'
        $stmt = $pdo->prepare("SELECT * FROM usuarios WHERE usuario = :usuario AND contraseña = :password AND rol = :rol");
        $stmt->execute([
            ':usuario' => $usuario,
            ':password' => $password,
            ':rol' => $userType
        ]);

        $user = $stmt->fetch();

        if ($user) {
            // Usuario encontrado y credenciales válidas
            $_SESSION['user_id'] = $user['id_usuario'];
            $_SESSION['rol'] = $user['rol'];

            echo json_encode([
                'success' => true,
                'nombre' => $user['nombre'],
                'usuario' => $user['usuario'],
                'rol' => $user['rol']
            ]);
        } else {
            // Reemplaza el mensaje genérico por este para ver los datos que llegan:
            echo json_encode([
                'success' => false,
                'message' => "Recibido -> Usuario: '$usuario', Pass: '$password', Rol: '$userType'"
            ]);
        }
    } catch (PDOException $e) {
        echo json_encode(['success' => false, 'message' => 'Error de conexión a la base de datos']);
    }
}
