<?php
header("Content-Type: application/json; charset=utf-8");
header("Cache-Control: no-store");

function sendJsonResponse($statusCode, $data)
{
    http_response_code($statusCode);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

if (($_SERVER["REQUEST_METHOD"] ?? "") !== "POST") {
    sendJsonResponse(405, [
        "success" => false,
        "message" => "Metode request tidak diizinkan."
    ]);
}

$idInput = $_POST["id"] ?? null;
$id = filter_var($idInput, FILTER_VALIDATE_INT, [
    "options" => ["min_range" => 1]
]);

if ($id === false || $id === null) {
    sendJsonResponse(400, [
        "success" => false,
        "message" => "ID playlist tidak valid."
    ]);
}

try {
    require_once __DIR__ . "/koneksi.php";

    $stmt = $conn->prepare("DELETE FROM playlists WHERE id = ?");
    $stmt->bind_param("i", $id);
    $stmt->execute();

    $deletedRows = $stmt->affected_rows;

    $stmt->close();
    unset($stmt);
    $conn->close();
    $conn = null;

    if ($deletedRows > 0) {
        sendJsonResponse(200, [
            "success" => true,
            "message" => "Playlist berhasil dihapus!"
        ]);
    }

    sendJsonResponse(404, [
        "success" => false,
        "message" => "Playlist tidak ditemukan."
    ]);
} catch (Throwable $e) {
    error_log("Audora delete_playlist.php: " . $e->getMessage());

    if (isset($stmt) && $stmt instanceof mysqli_stmt) {
        $stmt->close();
    }
    if (isset($conn) && $conn instanceof mysqli) {
        $conn->close();
    }

    sendJsonResponse(500, [
        "success" => false,
        "message" => "Gagal menghapus playlist. Silakan coba lagi."
    ]);
}
?>
