<?php
header("Content-Type: application/json; charset=utf-8");
header("Cache-Control: no-store");

function sendJsonResponse($statusCode, $data)
{
    http_response_code($statusCode);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

// Endpoint ini hanya menerima request GET.
if (($_SERVER["REQUEST_METHOD"] ?? "") !== "GET") {
    sendJsonResponse(405, [
        "success" => false,
        "message" => "Metode request tidak diizinkan."
    ]);
}

try {
    require_once __DIR__ . "/koneksi.php";

    // Ambil kolom yang memang digunakan aplikasi, bukan seluruh kolom tabel.
    $sql = "SELECT id, name, description, created_at
            FROM playlists
            ORDER BY created_at DESC, id DESC";

    $result = $conn->query($sql);
    $playlists = [];

    while ($row = $result->fetch_assoc()) {
        $playlists[] = $row;
    }

    $result->free();
    $conn->close();
    $conn = null;

    // JavaScript Audora mengharapkan array JSON ketika request berhasil.
    sendJsonResponse(200, $playlists);
} catch (Throwable $e) {
    error_log("Audora get_playlists.php: " . $e->getMessage());

    if (isset($conn) && $conn instanceof mysqli) {
        $conn->close();
    }

    sendJsonResponse(500, [
        "success" => false,
        "message" => "Playlist gagal dimuat. Periksa koneksi database."
    ]);
}
?>
