<?php
// conexion.php

$host = '127.0.0.1'; // Servidor local
$db   = 'alphareddb'; // El nombre exacto de tu BD
$user = 'root'; // Usuario por defecto en XAMPP/MAMP
$pass = ''; // Contraseña por defecto (vacía en XAMPP)
$charset = 'utf8mb4';

$dsn = "mysql:host=$host;dbname=$db;charset=$charset";
$options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC, // Devuelve arreglos asociativos
    PDO::ATTR_EMULATE_PREPARES   => false,
];

try {
    $pdo = new PDO($dsn, $user, $pass, $options);
} catch (\PDOException $e) {
    // Si hay un error, detenemos la ejecución y mostramos el mensaje
    throw new \PDOException($e->getMessage(), (int)$e->getCode());
}
?>