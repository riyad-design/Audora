<?php
require_once __DIR__ . '/song_helpers.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET') {
    audoraSongJson(405, [
        'success' => false,
        'message' => 'Metode request tidak diizinkan.'
    ]);
}

$playlistId = filter_var($_GET['playlist_id'] ?? null, FILTER_VALIDATE_INT, [
    'options' => ['min_range' => 1]
]);

if ($playlistId === false || $playlistId === null) {
    audoraSongJson(400, [
        'success' => false,
        'message' => 'ID playlist tidak valid.'
    ]);
}

try {
    require __DIR__ . '/koneksi.php';

    $playlistStmt = $conn->prepare(
        'SELECT id, name, description FROM playlists WHERE id = ?'
    );
    $playlistStmt->bind_param('i', $playlistId);
    $playlistStmt->execute();
    $playlistResult = $playlistStmt->get_result();
    $playlist = $playlistResult->fetch_assoc();
    $playlistStmt->close();

    if (!$playlist) {
        $conn->close();
        audoraSongJson(404, [
            'success' => false,
            'message' => 'Playlist tidak ditemukan.'
        ]);
    }

    $songStmt = $conn->prepare(
        "SELECT s.id, s.title, s.artist, s.source_type,
                CASE WHEN s.source_type = 'upload' THEN s.audio_path ELSE s.audio_url END AS audio_src,
                ps.added_at
         FROM playlist_songs ps
         INNER JOIN songs s ON s.id = ps.song_id
         WHERE ps.playlist_id = ?
         ORDER BY ps.added_at ASC, s.id ASC"
    );
    $songStmt->bind_param('i', $playlistId);
    $songStmt->execute();
    $songResult = $songStmt->get_result();

    $songs = [];
    while ($row = $songResult->fetch_assoc()) {
        $songs[] = $row;
    }

    $songStmt->close();
    $conn->close();

    audoraSongJson(200, [
        'success' => true,
        'playlist' => $playlist,
        'songs' => $songs
    ]);
} catch (Throwable $e) {
    if (isset($playlistStmt) && $playlistStmt instanceof mysqli_stmt) $playlistStmt->close();
    if (isset($songStmt) && $songStmt instanceof mysqli_stmt) $songStmt->close();
    if (isset($conn) && $conn instanceof mysqli) $conn->close();
    audoraSongServerError('get_playlist_songs.php', $e);
}
?>
