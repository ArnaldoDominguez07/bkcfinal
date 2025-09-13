<?php
include 'db_config.php';
header('Content-Type: application/json');

$data = json_decode(file_get_contents('php://input'), true);

if (!isset($data['id_equipo']) || !isset($data['puntos_obtenidos']) || !isset($data['asignatura']) || !isset($data['es_correcta'])) {
    echo json_encode(['success' => false, 'error' => 'Datos incompletos.']);
    exit;
}

$id_equipo = $data['id_equipo'];
$puntos = $data['puntos_obtenidos'];
$asignatura = $data['asignatura'];
$es_correcta = $data['es_correcta'];

// Iniciar una transacción
$conn->begin_transaction();

try {
    // 1. Actualizar los puntos del equipo
    $sql_update = "UPDATE equipos SET puntos = puntos + ? WHERE id = ?";
    $stmt_update = $conn->prepare($sql_update);
    $stmt_update->bind_param("ii", $puntos, $id_equipo);
    $stmt_update->execute();

    // 2. Insertar el registro en el historial
    $sql_insert = "INSERT INTO historial_respuestas (id_equipo, asignatura, es_correcta, puntos_obtenidos) VALUES (?, ?, ?, ?)";
    $stmt_insert = $conn->prepare($sql_insert);
    $stmt_insert->bind_param("isii", $id_equipo, $asignatura, $es_correcta, $puntos);
    $stmt_insert->execute();

    $conn->commit();
    echo json_encode(['success' => true]);

} catch (Exception $e) {
    $conn->rollback();
    echo json_encode(['success' => false, 'error' => $e->getMessage()]);
}

$conn->close();
?>