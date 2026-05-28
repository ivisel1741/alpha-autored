<?php
session_start();

$usuario = $_POST['usuario'] ?? '';
$password = $_POST['password'] ?? '';

// Credenciales temporales (pueden cambiarse a BD)
$admin_user = 'admin';
$admin_pass = '123456';

if ($usuario === $admin_user && $password === $admin_pass) {
    $_SESSION['admin'] = $usuario;
    header("Location: admin_panel.php");
    exit;
} else {
    echo "Acceso denegado";
}
