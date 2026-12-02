<?php
header("Content-Type: application/json; charset=utf-8");
header("Cache-Control: no-store");

function sendJsonResponse($statusCode, $data)
{
    http_response_code($statusCode);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function audoraTextLength($value)
{
    $length = preg_match_all('/./us', $value);
    return ($length === false) ? strlen($value) : $length;
}

if (($_SERVER["REQUEST_METHOD"] ?? "") !== "POST") {
    sendJsonResponse(405, [
        "success" => false,
        "message" => "Metode request tidak diizinkan."
    ]);
}

$idInput = $_POST["id"] ?? null;
$nameInput = $_POST["name"] ?? "";
$descriptionInput = $_POST["description"] ?? "";

$id = filter_var($idInput, FILTER_VALIDATE_INT, [
    "options" => ["min_range" => 1]
]);

if ($id === false || $id === null || !is_string($nameInput) || !is_string($descriptionInput)) {
    sendJsonResponse(400, [
        "success" => false,
        "message" => "Data playlist tidak valid."
    ]);
}

$name = trim($nameInput);
$description = trim($descriptionInput);

if ($name === "") {
    sendJsonResponse(400, [
        "success" => false,
        "message" => "Nama playlist wajib diisi."
    ]);
}

if (preg_match('//u', $name) !== 1 || preg_match('//u', $description) !== 1) {
    sendJsonResponse(400, [
        "success" => false,
        "message" => "Teks playlist memiliki format karakter yang tidak valid."
    ]);
}

if (audoraTextLength($name) > 255) {
    sendJsonResponse(400, [
        "success" => false,
        "message" => "Nama playlist maksimal 255 karakter."
    ]);
}

if (audoraTextLength($description) > 5000) {
    sendJsonResponse(400, [
        "success" => false,
        "message" => "Deskripsi playlist maksimal 5000 karakter."
    ]);
}

try {
    require_once __DIR__ . "/koneksi.php";

    $stmt = $conn->prepare(
        "UPDATE playlists SET name = ?, description = ? WHERE id = ?"
    );

    $stmt->bind_param("ssi", $name, $description, $id);
    $stmt->execute();

    $affectedRows = $stmt->affected_rows;
    $stmt->close();
    unset($stmt);

    if ($affectedRows > 0) {
        $conn->close();
        $conn = null;

        sendJsonResponse(200, [
            "success" => true,
            "message" => "Playlist berhasil diperbarui!"
        ]);
    }

    // affected_rows = 0 bisa berarti datanya tidak berubah ATAU ID tidak ada.
    // Periksa keberadaan ID agar respons tidak salah menyatakan berhasil.
    $checkStmt = $conn->prepare("SELECT id FROM playlists WHERE id = ?");
    $checkStmt->bind_param("i", $id);
    $checkStmt->execute();
    $checkStmt->store_result();

    $playlistExists = ($checkStmt->num_rows > 0);

    $checkStmt->close();
    unset($checkStmt);
    $conn->close();
    $conn = null;

    if (!$playlistExists) {
        sendJsonResponse(404, [
            "success" => false,
            "message" => "Playlist tidak ditemukan."
        ]);
    }

    sendJsonResponse(200, [
        "success" => true,
        "message" => "Tidak ada perubahan pada playlist."
    ]);
} catch (Throwable $e) {
    error_log("Audora edit_playlist.php: " . $e->getMessage());

    if (isset($stmt) && $stmt instanceof mysqli_stmt) {
        $stmt->close();
    }
    if (isset($checkStmt) && $checkStmt instanceof mysqli_stmt) {
        $checkStmt->close();
    }
    if (isset($conn) && $conn instanceof mysqli) {
        $conn->close();
    }

    sendJsonResponse(500, [
        "success" => false,
        "message" => "Gagal memperbarui playlist. Silakan coba lagi."
    ]);
}
?>
