<?php
require_once __DIR__ . '/song_helpers.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET') {
    audoraSongJson(405, ['success' => false, 'message' => 'Metode request tidak diizinkan.']);
}

try {
    require __DIR__ . '/koneksi.php';
    $result = $conn->query(
        "SELECT id, title, artist, source_type, audio_path, audio_url, created_at
         FROM songs ORDER BY created_at DESC, id DESC"
    );

    $songs = [];
    while ($row = $result->fetch_assoc()) {
        $row['audio_src'] = $row['source_type'] === 'upload'
            ? $row['audio_path']
            : $row['audio_url'];
        unset($row['audio_path'], $row['audio_url']);
        $songs[] = $row;
    }
    $result->free();
    $conn->close();

    audoraSongJson(200, ['success' => true, 'songs' => $songs]);
} catch (Throwable $e) {
    if (isset($conn) && $conn instanceof mysqli) {
        $conn->close();
    }
    audoraSongServerError('get_songs.php', $e);
}
?>
