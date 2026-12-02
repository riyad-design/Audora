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
    // Menghitung karakter Unicode tanpa mewajibkan ekstensi mbstring.
    $length = preg_match_all('/./us', $value);
    return ($length === false) ? strlen($value) : $length;
}

if (($_SERVER["REQUEST_METHOD"] ?? "") !== "POST") {
    sendJsonResponse(405, [
        "success" => false,
        "message" => "Metode request tidak diizinkan."
    ]);
}

// Pastikan input berupa teks, bukan array atau tipe lain.
$nameInput = $_POST["name"] ?? "";
$descriptionInput = $_POST["description"] ?? "";

if (!is_string($nameInput) || !is_string($descriptionInput)) {
    sendJsonResponse(400, [
        "success" => false,
        "message" => "Format data playlist tidak valid."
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

// Pastikan teks merupakan UTF-8 valid sebelum dikirim ke MySQL.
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
        "INSERT INTO playlists (name, description) VALUES (?, ?)"
    );

    $stmt->bind_param("ss", $name, $description);
    $stmt->execute();

    $newPlaylistId = (int) $conn->insert_id;

    $stmt->close();
    unset($stmt);
    $conn->close();
    $conn = null;

    sendJsonResponse(201, [
        "success" => true,
        "message" => "Playlist berhasil dibuat!",
        "id" => $newPlaylistId
    ]);
} catch (Throwable $e) {
    error_log("Audora create_playlist.php: " . $e->getMessage());

    if (isset($stmt) && $stmt instanceof mysqli_stmt) {
        $stmt->close();
    }
    if (isset($conn) && $conn instanceof mysqli) {
        $conn->close();
    }

    sendJsonResponse(500, [
        "success" => false,
        "message" => "Playlist gagal disimpan. Silakan coba lagi."
    ]);
}
?>
