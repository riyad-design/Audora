<?php
// Helper API My Songs Audora.
// File ini dipakai oleh get_songs.php, create_song.php, edit_song.php, delete_song.php.

const AUDORA_MAX_MP3_BYTES = 15 * 1024 * 1024;

function audoraSongJson($statusCode, $payload)
{
    http_response_code($statusCode);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE);
    exit;
}

function audoraSongTextLength($value)
{
    $length = preg_match_all('/./us', $value);
    return ($length === false) ? strlen($value) : $length;
}

function audoraValidateSongText($value, $fieldName, $required = false)
{
    if (!is_string($value)) {
        throw new InvalidArgumentException($fieldName . ' harus berupa teks.');
    }

    $value = trim($value);
    if ($required && $value === '') {
        throw new InvalidArgumentException($fieldName . ' wajib diisi.');
    }
    if (preg_match('//u', $value) !== 1) {
        throw new InvalidArgumentException($fieldName . ' memiliki format karakter tidak valid.');
    }
    if (audoraSongTextLength($value) > 255) {
        throw new InvalidArgumentException($fieldName . ' maksimal 255 karakter.');
    }
    return $value;
}

function audoraValidateAudioUrl($url)
{
    if (!is_string($url)) {
        throw new InvalidArgumentException('URL audio harus berupa teks.');
    }
    $url = trim($url);
    if ($url === '' || strlen($url) > 2048 || filter_var($url, FILTER_VALIDATE_URL) === false) {
        throw new InvalidArgumentException('Masukkan URL audio yang valid.');
    }
    $parts = parse_url($url);
    $scheme = strtolower($parts['scheme'] ?? '');
    if (!in_array($scheme, ['http', 'https'], true) || empty($parts['host']) || isset($parts['user']) || isset($parts['pass'])) {
        throw new InvalidArgumentException('URL audio harus menggunakan alamat HTTP atau HTTPS yang valid.');
    }
    return $url;
}

function audoraHasMp3Signature($filePath)
{
    $handle = @fopen($filePath, 'rb');
    if ($handle === false) {
        return false;
    }
    $sample = fread($handle, 4096);
    fclose($handle);
    if (!is_string($sample) || $sample === '') {
        return false;
    }
    // ID3 tag umum pada file MP3.
    if (substr($sample, 0, 3) === 'ID3') {
        return true;
    }
    // Cari sync word MPEG frame pada bagian awal file.
    $length = strlen($sample);
    for ($i = 0; $i < $length - 1; $i++) {
        if (ord($sample[$i]) === 0xFF && (ord($sample[$i + 1]) & 0xE0) === 0xE0) {
            return true;
        }
    }
    return false;
}

function audoraStoreMp3($file)
{
    if (!is_array($file) || !isset($file['error'])) {
        throw new InvalidArgumentException('Pilih file MP3 terlebih dahulu.');
    }
    if ($file['error'] === UPLOAD_ERR_NO_FILE) {
        throw new InvalidArgumentException('Pilih file MP3 terlebih dahulu.');
    }
    if ($file['error'] === UPLOAD_ERR_INI_SIZE || $file['error'] === UPLOAD_ERR_FORM_SIZE) {
        throw new InvalidArgumentException('File terlalu besar. Periksa batas upload PHP.');
    }
    if ($file['error'] !== UPLOAD_ERR_OK) {
        throw new RuntimeException('Upload file gagal. Kode upload: ' . (int) $file['error']);
    }

    $tmpName = $file['tmp_name'] ?? '';
    $originalName = $file['name'] ?? '';
    $extension = strtolower(pathinfo($originalName, PATHINFO_EXTENSION));
    $size = (int) ($file['size'] ?? 0);

    if ($extension !== 'mp3') {
        throw new InvalidArgumentException('Format file harus MP3 (.mp3).');
    }
    if ($size <= 0 || $size > AUDORA_MAX_MP3_BYTES) {
        throw new InvalidArgumentException('Ukuran file MP3 harus lebih dari 0 dan maksimal 15 MB.');
    }
    if (!is_uploaded_file($tmpName)) {
        throw new InvalidArgumentException('File upload tidak dikenali sebagai unggahan yang valid.');
    }

    $finfo = new finfo(FILEINFO_MIME_TYPE);
    $mimeType = $finfo->file($tmpName);
    $allowedMimeTypes = ['audio/mpeg', 'audio/mp3', 'application/octet-stream'];
    if (!in_array($mimeType, $allowedMimeTypes, true) || !audoraHasMp3Signature($tmpName)) {
        throw new InvalidArgumentException('Isi file tidak dikenali sebagai audio MP3 yang valid.');
    }

    $uploadDirectory = __DIR__ . DIRECTORY_SEPARATOR . 'uploads' . DIRECTORY_SEPARATOR . 'audio';
    if (!is_dir($uploadDirectory) && !mkdir($uploadDirectory, 0755, true) && !is_dir($uploadDirectory)) {
        throw new RuntimeException('Folder penyimpanan audio tidak dapat dibuat.');
    }
    if (!is_writable($uploadDirectory)) {
        throw new RuntimeException('Folder uploads/audio tidak memiliki izin tulis.');
    }

    $generatedName = bin2hex(random_bytes(16)) . '.mp3';
    $destination = $uploadDirectory . DIRECTORY_SEPARATOR . $generatedName;
    if (!move_uploaded_file($tmpName, $destination)) {
        throw new RuntimeException('File MP3 gagal dipindahkan ke folder Audora.');
    }
    @chmod($destination, 0644);

    return 'uploads/audio/' . $generatedName;
}

function audoraDeleteStoredAudio($relativePath)
{
    if (!is_string($relativePath) || strpos($relativePath, 'uploads/audio/') !== 0) {
        return;
    }
    $filename = basename($relativePath);
    if (!preg_match('/\A[a-f0-9]{32}\.mp3\z/', $filename)) {
        return;
    }
    $fullPath = __DIR__ . DIRECTORY_SEPARATOR . 'uploads' . DIRECTORY_SEPARATOR . 'audio' . DIRECTORY_SEPARATOR . $filename;
    if (is_file($fullPath)) {
        @unlink($fullPath);
    }
}

function audoraSongServerError($endpoint, $exception)
{
    error_log('Audora ' . $endpoint . ': ' . $exception->getMessage());
    audoraSongJson(500, [
        'success' => false,
        'message' => 'Terjadi kesalahan pada server. Periksa log PHP jika masalah berlanjut.'
    ]);
}
