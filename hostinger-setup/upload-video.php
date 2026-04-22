<?php
/**
 * =====================================================
 * ELITE PARTNERS - Video Upload Handler
 * =====================================================
 *
 * Installation:
 * 1. Upload this file to /public_html/upload-video.php
 * 2. Create folder: /public_html/uploads/videos/
 * 3. Set permissions: 755 for folders, 644 for files
 *
 * Directory structure:
 * /public_html/
 *   ├── upload-video.php (this file)
 *   └── uploads/
 *       ├── .htaccess (security)
 *       └── videos/
 */

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

// Handle preflight request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method not allowed']);
    exit;
}

// Configuration
$uploadDir = __DIR__ . '/uploads/videos/';
$maxFileSize = 100 * 1024 * 1024; // 100MB
$allowedTypes = ['video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/webm'];
$allowedExtensions = ['mp4', 'mov', 'avi', 'webm'];

// Create upload directory if not exists
if (!file_exists($uploadDir)) {
    mkdir($uploadDir, 0755, true);
}

// Check if file was uploaded
if (!isset($_FILES['video']) || $_FILES['video']['error'] !== UPLOAD_ERR_OK) {
    $errorMessages = [
        UPLOAD_ERR_INI_SIZE => 'File exceeds server maximum size',
        UPLOAD_ERR_FORM_SIZE => 'File exceeds form maximum size',
        UPLOAD_ERR_PARTIAL => 'File was only partially uploaded',
        UPLOAD_ERR_NO_FILE => 'No file was uploaded',
        UPLOAD_ERR_NO_TMP_DIR => 'Missing temporary folder',
        UPLOAD_ERR_CANT_WRITE => 'Failed to write file to disk',
        UPLOAD_ERR_EXTENSION => 'File upload stopped by extension'
    ];
    $errorCode = $_FILES['video']['error'] ?? UPLOAD_ERR_NO_FILE;
    echo json_encode([
        'success' => false,
        'error' => $errorMessages[$errorCode] ?? 'Unknown upload error'
    ]);
    exit;
}

$file = $_FILES['video'];
$email = isset($_POST['email']) ? filter_var($_POST['email'], FILTER_SANITIZE_EMAIL) : 'unknown';

// Validate file size
if ($file['size'] > $maxFileSize) {
    echo json_encode(['success' => false, 'error' => 'File too large. Maximum 100MB allowed.']);
    exit;
}

// Validate file type using mime type
$finfo = new finfo(FILEINFO_MIME_TYPE);
$mimeType = $finfo->file($file['tmp_name']);

if (!in_array($mimeType, $allowedTypes)) {
    echo json_encode(['success' => false, 'error' => 'Invalid file type. Only MP4, MOV, AVI, WEBM allowed.']);
    exit;
}

// Validate extension
$extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
if (!in_array($extension, $allowedExtensions)) {
    echo json_encode(['success' => false, 'error' => 'Invalid file extension.']);
    exit;
}

// Generate unique filename
$emailHash = substr(md5($email), 0, 8);
$timestamp = date('Ymd_His');
$randomStr = bin2hex(random_bytes(4));
$newFilename = "video_{$timestamp}_{$emailHash}_{$randomStr}.{$extension}";
$destination = $uploadDir . $newFilename;

// Move uploaded file
if (move_uploaded_file($file['tmp_name'], $destination)) {
    // Generate public URL
    $protocol = isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off' ? 'https' : 'http';
    $baseUrl = $protocol . '://' . $_SERVER['HTTP_HOST'];
    $videoUrl = $baseUrl . '/uploads/videos/' . $newFilename;

    echo json_encode([
        'success' => true,
        'url' => $videoUrl,
        'filename' => $newFilename,
        'size' => $file['size']
    ]);
} else {
    echo json_encode(['success' => false, 'error' => 'Failed to save file. Check directory permissions.']);
}
