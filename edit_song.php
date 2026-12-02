<?php
require_once __DIR__ . '/song_helpers.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    audoraSongJson(405, ['success' => false, 'message' => 'Metode request tidak diizinkan.']);
}

$newAudioPath = null;
try {
    $id = filter_var($_POST['id'] ?? null, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
    if ($id === false || $id === null) {
        throw new InvalidArgumentException('ID lagu tidak valid.');
    }

    $title = audoraValidateSongText($_POST['title'] ?? null, 'Judul lagu', true);
    $artist = audoraValidateSongText($_POST['artist'] ?? '', 'Nama artis');
    $sourceType = $_POST['source_type'] ?? '';
    if (!in_array($sourceType, ['upload', 'url'], true)) {
        throw new InvalidArgumentException('Pilih sumber audio yang valid.');
    }

    require __DIR__ . '/koneksi.php';
    $find = $conn->prepare('SELECT source_type, audio_path FROM songs WHERE id = ?');
    $find->bind_param('i', $id);
    $find->execute();
    $find->bind_result($oldSourceType, $oldAudioPath);
    $found = $find->fetch();
    $find->close();

    if (!$found) {
        $conn->close();
        audoraSongJson(404, ['success' => false, 'message' => 'Lagu tidak ditemukan.']);
    }

    $audioPath = null;
    $audioUrl = null;
    if ($sourceType === 'upload') {
        $hasNewFile = isset($_FILES['audio_file']) && ($_FILES['audio_file']['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_NO_FILE;
        if ($hasNewFile) {
            $newAudioPath = audoraStoreMp3($_FILES['audio_file']);
            $audioPath = $newAudioPath;
        } elseif ($oldSourceType === 'upload' && is_string($oldAudioPath) && $oldAudioPath !== '') {
            $audioPath = $oldAudioPath;
        } else {
            throw new InvalidArgumentException('Pilih file MP3 untuk sumber upload yang baru.');
        }
    } else {
        $audioUrl = audoraValidateAudioUrl($_POST['audio_url'] ?? null);
    }

    $update = $conn->prepare(
        'UPDATE songs SET title = ?, artist = ?, source_type = ?, audio_path = ?, audio_url = ? WHERE id = ?'
    );
    $update->bind_param('sssssi', $title, $artist, $sourceType, $audioPath, $audioUrl, $id);
    $update->execute();
    $update->close();
    $conn->close();

    if ($oldSourceType === 'upload' && $oldAudioPath && $oldAudioPath !== $audioPath) {
        audoraDeleteStoredAudio($oldAudioPath);
    }

    audoraSongJson(200, ['success' => true, 'message' => 'Informasi lagu berhasil diperbarui.']);
} catch (InvalidArgumentException $e) {
    if ($newAudioPath) audoraDeleteStoredAudio($newAudioPath);
    if (isset($conn) && $conn instanceof mysqli) $conn->close();
    audoraSongJson(400, ['success' => false, 'message' => $e->getMessage()]);
} catch (Throwable $e) {
    if ($newAudioPath) audoraDeleteStoredAudio($newAudioPath);
    if (isset($find) && $find instanceof mysqli_stmt) $find->close();
    if (isset($update) && $update instanceof mysqli_stmt) $update->close();
    if (isset($conn) && $conn instanceof mysqli) $conn->close();
    audoraSongServerError('edit_song.php', $e);
}
?>
