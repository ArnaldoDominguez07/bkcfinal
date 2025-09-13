<?php
// Configuración de la base de datos
$servername = "localhost";
$username = "tu_usuario_mysql"; // Cambia esto por tu usuario
$password = "tu_contraseña_mysql"; // Cambia esto por tu contraseña
$dbname = "nombre_de_tu_db"; // Cambia esto por el nombre de tu base de datos

// Crear la conexión
$conn = new mysqli($servername, $username, $password, $dbname);

// Verificar la conexión
if ($conn->connect_error) {
    die("Conexión fallida: " . $conn->connect_error);
}
?>