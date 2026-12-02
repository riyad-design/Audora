<?php
require_once __DIR__ . '/song_helpers.php';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    audoraSongJson(405, ['success' => false, 'message' => 'Metode request tidak diizinkan.']);
}

$newAudioPath = null;
try {
    $title = audoraValidateSongText($_POST['title'] ?? null, 'Judul lagu', true);
    $artist = audoraValidateSongText($_POST['artist'] ?? '', 'Nama artis');
    $sourceType = $_POST['source_type'] ?? '';

    if (!in_array($sourceType, ['upload', 'url'], true)) {
        throw new InvalidArgumentException('Pilih sumber audio yang valid.');
    }

    $audioPath = null;
    $audioUrl = null;
    if ($sourceType === 'upload') {
        $newAudioPath = audoraStoreMp3($_FILES['audio_file'] ?? null);
        $audioPath = $newAudioPath;
    } else {
        $audioUrl = audoraValidateAudioUrl($_POST['audio_url'] ?? null);
    }

    require __DIR__ . '/koneksi.php';
    $stmt = $conn->prepare(
        'INSERT INTO songs (title, artist, source_type, audio_path, audio_url) VALUES (?, ?, ?, ?, ?)'
    );
    $stmt->bind_param('sssss', $title, $artist, $sourceType, $audioPath, $audioUrl);
    $stmt->execute();
    $newId = (int) $conn->insert_id;
    $stmt->close();
    $conn->close();

    audoraSongJson(201, [
        'success' => true,
        'message' => 'Lagu berhasil ditambahkan ke My Songs.',
        'id' => $newId
    ]);
} catch (InvalidArgumentException $e) {
    if ($newAudioPath) audoraDeleteStoredAudio($newAudioPath);
    audoraSongJson(400, ['success' => false, 'message' => $e->getMessage()]);
} catch (Throwable $e) {
    if ($newAudioPath) audoraDeleteStoredAudio($newAudioPath);
    if (isset($stmt) && $stmt instanceof mysqli_stmt) $stmt->close();
    if (isset($conn) && $conn instanceof mysqli) $conn->close();
    audoraSongServerError('create_song.php', $e);
}
?>
