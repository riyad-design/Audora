<?php
require_once __DIR__ . '/song_helpers.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    audoraSongJson(405, ['success' => false, 'message' => 'Metode request tidak diizinkan.']);
}

try {
    $id = filter_var($_POST['id'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    if ($id === false || $id === null) {
        throw new InvalidArgumentException('ID lagu tidak valid.');
    }

    require __DIR__ . '/koneksi.php';
    $find = $conn->prepare('SELECT source_type, audio_path FROM songs WHERE id = ?');
    $find->bind_param('i', $id);
    $find->execute();
    $find->bind_result($sourceType, $audioPath);
    $found = $find->fetch();
    $find->close();

    if (!$found) {
        $conn->close();
        audoraSongJson(404, ['success' => false, 'message' => 'Lagu tidak ditemukan.']);
    }

    $delete = $conn->prepare('DELETE FROM songs WHERE id = ?');
    $delete->bind_param('i', $id);
    $delete->execute();
    $deletedRows = $delete->affected_rows;
    $delete->close();
    $conn->close();

    if ($deletedRows < 1) {
        audoraSongJson(404, ['success' => false, 'message' => 'Lagu tidak ditemukan.']);
    }

    if ($sourceType === 'upload' && $audioPath) {
        audoraDeleteStoredAudio($audioPath);
    }

    audoraSongJson(200, ['success' => true, 'message' => 'Lagu berhasil dihapus dari My Songs.']);
} catch (InvalidArgumentException $e) {
    if (isset($conn) && $conn instanceof mysqli) $conn->close();
    audoraSongJson(400, ['success' => false, 'message' => $e->getMessage()]);
} catch (Throwable $e) {
    if (isset($find) && $find instanceof mysqli_stmt) $find->close();
    if (isset($delete) && $delete instanceof mysqli_stmt) $delete->close();
    if (isset($conn) && $conn instanceof mysqli) $conn->close();
    audoraSongServerError('delete_song.php', $e);
}
?>
