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

    $playlistCheck = $conn->prepare('SELECT id FROM playlists WHERE id = ?');
    $playlistCheck->bind_param('i', $playlistId);
    $playlistCheck->execute();
    $playlistCheck->store_result();
    $playlistExists = $playlistCheck->num_rows > 0;
    $playlistCheck->close();

    if (!$playlistExists) {
        $conn->close();
        audoraSongJson(404, [
            'success' => false,
            'message' => 'Playlist tidak ditemukan.'
        ]);
    }

    $songCheck = $conn->prepare('SELECT id FROM songs WHERE id = ?');
    $songCheck->bind_param('i', $songId);
    $songCheck->execute();
    $songCheck->store_result();
    $songExists = $songCheck->num_rows > 0;
    $songCheck->close();

    if (!$songExists) {
        $conn->close();
        audoraSongJson(404, [
            'success' => false,
            'message' => 'Lagu tidak ditemukan.'
        ]);
    }

    $insert = $conn->prepare(
        'INSERT IGNORE INTO playlist_songs (playlist_id, song_id) VALUES (?, ?)'
    );
    $insert->bind_param('ii', $playlistId, $songId);
    $insert->execute();
    $inserted = $insert->affected_rows > 0;
    $insert->close();
    $conn->close();

    if (!$inserted) {
        audoraSongJson(409, [
            'success' => false,
            'message' => 'Lagu ini sudah ada di playlist tersebut.'
        ]);
    }

    audoraSongJson(201, [
        'success' => true,
        'message' => 'Lagu berhasil ditambahkan ke playlist.'
    ]);
} catch (Throwable $e) {
    if (isset($playlistCheck) && $playlistCheck instanceof mysqli_stmt) $playlistCheck->close();
    if (isset($songCheck) && $songCheck instanceof mysqli_stmt) $songCheck->close();
    if (isset($insert) && $insert instanceof mysqli_stmt) $insert->close();
    if (isset($conn) && $conn instanceof mysqli) $conn->close();
    audoraSongServerError('add_song_to_playlist.php', $e);
}
?>
