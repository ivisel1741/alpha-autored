<?php
include("conexion.php");

$sql = "SELECT id_usuario, nombre, usuario, rol, fecha_registro FROM usuarios";
$resultado = $conn->query($sql);

$usuarios = array();
if ($resultado->num_rows > 0) {
    while($fila = $resultado->fetch_assoc()) {
        $usuarios[] = $fila;
    }
    echo json_encode($usuarios);
} else {
    echo "No se encontraron registros.";
}
$conn->close();
?>
