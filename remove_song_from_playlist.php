<?php
require_once __DIR__ . '/song_helpers.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    audoraSongJson(405, [
        'success' => false,
        'message' => 'Metode request tidak diizinkan.'
    ]);
}

$playlistId = filter_var($_POST['playlist_id'] ?? null, FILTER_VALIDATE_INT, [
    'options' => ['min_range' => 1]
]);
$songId = filter_var($_POST['song_id'] ?? null, FILTER_VALIDATE_INT, [
    'options' => ['min_range' => 1]
]);

if ($playlistId === false || $playlistId === null || $songId === false || $songId === null) {
    audoraSongJson(400, [
        'success' => false,
        'message' => 'ID playlist atau lagu tidak valid.'
    ]);
}

try {
    require __DIR__ . '/koneksi.php';

    $stmt = $conn->prepare(
        'DELETE FROM playlist_songs WHERE playlist_id = ? AND song_id = ?'
    );
    $stmt->bind_param('ii', $playlistId, $songId);
    $stmt->execute();
    $removed = $stmt->affected_rows > 0;
    $stmt->close();
    $conn->close();

    if (!$removed) {
        audoraSongJson(404, [
            'success' => false,
            'message' => 'Lagu tersebut tidak ditemukan di playlist ini.'
        ]);
    }

    audoraSongJson(200, [
        'success' => true,
        'message' => 'Lagu berhasil dikeluarkan dari playlist.'
    ]);
} catch (Throwable $e) {
    if (isset($stmt) && $stmt instanceof mysqli_stmt) $stmt->close();
    if (isset($conn) && $conn instanceof mysqli) $conn->close();
    audoraSongServerError('remove_song_from_playlist.php', $e);
}
?>
