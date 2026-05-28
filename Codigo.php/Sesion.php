
<?php
session_start();
include("../Codigo.php/Conexion.php"); // Ajusta la ruta si Conexion.php está en otra carpeta

// Validar que se recibió usuario y contraseña
if (!isset($_POST['usuario']) || !isset($_POST['password'])) {
    header("Location: ../Html/Index.html");
    exit;
}

$usuario = $_POST['usuario'];
$password = $_POST['password'];

// Consulta segura con prepared statement
$sql = "SELECT * FROM usuarios WHERE usuario = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("s", $usuario);
$stmt->execute();
$resultado = $stmt->get_result();

if ($resultado->num_rows > 0) {
    $row = $resultado->fetch_assoc();

    // Verificar contraseña encriptada
    if (password_verify($password, $row['contraseña'])) {
        $_SESSION['usuario'] = $usuario;
        $_SESSION['id_usuario'] = $row['id_usuario'];
        $_SESSION['rol'] = $row['rol'];

        // Registrar sesión
        $registro = $conn->prepare("INSERT INTO sesiones (id_usuario) VALUES (?)");
        $registro->bind_param("i", $row['id_usuario']);
        $registro->execute();

        // Redirigir según rol
        if ($row['rol'] === 'Administrador') {
            header("Location: ../Codigo.php/Administrador.php");
        } else {
            header("Location: ../Codigo.php/usuario_panel.php");
        }
        exit;
    } else {
        echo "<h2>⚠️ Contraseña incorrecta</h2>";
    }
} else {
    echo "<h2>⚠️ Usuario no encontrado</h2>";
}
?>