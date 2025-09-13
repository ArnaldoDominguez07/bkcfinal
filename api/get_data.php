<?php
include 'db_config.php';
header('Content-Type: application/json');

$sql_equipos = "SELECT id, nombre, puntos FROM equipos ORDER BY puntos DESC";
$result = $conn->query($sql_equipos);

$equipos = [];
if ($result->num_rows > 0) {
    while($row = $result->fetch_assoc()) {
        $equipos[] = $row;
    }
}

echo json_encode($equipos);
$conn->close();
?>