# Elite Partners CRM - Complete Deployment Guide

## 📋 Table of Contents
1. [Hostinger Setup](#hostinger-setup)
2. [Vercel Deployment](#vercel-deployment)
3. [Environment Variables](#environment-variables)
4. [Post-Deployment](#post-deployment)

---

## 🖥️ HOSTINGER SETUP

### Step 1: Create MySQL Database

1. **Login to hPanel** at https://hpanel.hostinger.com
2. Go to **Hosting** → Select your domain (elitepartnersus.com)
3. Scroll to **Databases** section
4. Click **Create New Database**
5. Fill in:
   - **Database Name**: `u123456789_elite_crm` (note the actual name)
   - **Username**: `u123456789_elite_user` (note the actual name)
   - **Password**: Generate a strong password and SAVE IT
   - **Charset**: utf8mb4

### Step 2: Enable Remote MySQL Access

1. In the same Database section, click **Remote MySQL**
2. Add these IP addresses (Vercel IPs):
   ```
   0.0.0.0/0 (allows all - for testing)
   ```
   **OR better for production** - Add specific Vercel IPs:
   - Check Vercel documentation for current IP ranges

### Step 3: Note Your Database Host

The database host will be something like:
- `hostinger-server-name.hostinger.com` OR
- `localhost` (if using PHP scripts on same server)

You can find this in:
- hPanel → Hosting → Databases → Your Database → **MySQL Hostname**

### Step 4: Create Database Tables

1. Go to **phpMyAdmin** from hPanel
2. Select your database
3. Click **SQL** tab
4. Paste and run this SQL:

```sql
-- Elite Partners CRM Database Schema for MySQL

CREATE TABLE IF NOT EXISTS hiring_applications (
    id VARCHAR(36) PRIMARY KEY,
    fullName VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    age INT,
    city VARCHAR(100),
    linkedin VARCHAR(500),
    education VARCHAR(255),
    currentStatus VARCHAR(100),
    field VARCHAR(100),
    expertiseLevel VARCHAR(100),
    experience TEXT,
    englishLevel VARCHAR(50),
    skills JSON,
    notes TEXT,
    voiceNote MEDIUMBLOB,
    voiceNoteName VARCHAR(255),
    voiceNoteType VARCHAR(100),
    videoUrl VARCHAR(500),
    status ENUM('New', 'Reviewing', 'Interview', 'Offered', 'Hired', 'Rejected', 'Archived') DEFAULT 'New',
    reviewedBy VARCHAR(36),
    reviewedAt DATETIME,
    internalNotes TEXT,
    tenantId VARCHAR(36) NOT NULL,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_tenantId (tenantId),
    INDEX idx_email (email),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS crm_users (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255),
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role ENUM('SUPER_ADMIN', 'ADMIN', 'MANAGER', 'VIEWER') DEFAULT 'VIEWER',
    status ENUM('Active', 'Inactive', 'Invite', 'Deleted') DEFAULT 'Inactive',
    lastLogin DATETIME,
    image VARCHAR(500),
    isOnline BOOLEAN DEFAULT FALSE,
    tenantId VARCHAR(36),
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_tenantId (tenantId),
    INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS tenants (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    logo VARCHAR(500),
    plan VARCHAR(50) DEFAULT 'free',
    maxUsers INT DEFAULT 5,
    active BOOLEAN DEFAULT TRUE,
    settings JSON,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert Elite Partners tenant
INSERT INTO tenants (id, name, slug, plan, maxUsers, active) VALUES
('clx_elite_partners_001', 'Elite Partners', 'elite-partners', 'enterprise', 50, TRUE);

-- Insert users with bcrypt passwords
-- Passwords are hashed with bcrypt (cost factor 10)
-- admin@elite.com / adelite@1
INSERT INTO crm_users (id, name, email, password, role, status, tenantId) VALUES
('clx_superadmin_001', 'Super Admin', 'superadmin@admin.com', '$2a$10$superadmin_hashed_password_here', 'SUPER_ADMIN', 'Active', NULL),
('clx_admin_001', 'Elite Admin', 'admin@elite.com', '$2a$10$admin_hashed_password_here', 'ADMIN', 'Active', 'clx_elite_partners_001'),
('clx_manager_001', 'Gaser', 'gasergamal93@gmail.com', '$2a$10$gaser_hashed_password_here', 'MANAGER', 'Active', 'clx_elite_partners_001'),
('clx_manager_002', 'Shahd', 'Shahdhanyyy456@gmail.com', '$2a$10$shahd_hashed_password_here', 'MANAGER', 'Active', 'clx_elite_partners_001');
```

### Step 5: Upload Video Upload PHP Script

1. Connect to your server via **File Manager** or **FTP**
2. Navigate to `/public_html/`
3. Upload these files:

**upload-video.php** (already pushed to GitHub):
```php
<?php
/**
 * Video Upload Handler for Elite Partners Careers
 * Place this file in the root of elitepartnersus.com on Hostinger
 */

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method not allowed']);
    exit;
}

$uploadDir = __DIR__ . '/uploads/videos/';
$maxFileSize = 100 * 1024 * 1024; // 100MB
$allowedTypes = ['video/mp4', 'video/quicktime', 'video/x-msvideo', 'video/webm'];
$allowedExtensions = ['mp4', 'mov', 'avi', 'webm'];

if (!file_exists($uploadDir)) {
    mkdir($uploadDir, 0755, true);
}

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
    echo json_encode(['success' => false, 'error' => $errorMessages[$errorCode] ?? 'Unknown upload error']);
    exit;
}

$file = $_FILES['video'];
$email = isset($_POST['email']) ? filter_var($_POST['email'], FILTER_SANITIZE_EMAIL) : 'unknown';

if ($file['size'] > $maxFileSize) {
    echo json_encode(['success' => false, 'error' => 'File too large. Maximum 100MB allowed.']);
    exit;
}

$finfo = new finfo(FILEINFO_MIME_TYPE);
$mimeType = $finfo->file($file['tmp_name']);

if (!in_array($mimeType, $allowedTypes)) {
    echo json_encode(['success' => false, 'error' => 'Invalid file type. Only MP4, MOV, AVI, WEBM allowed.']);
    exit;
}

$extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
if (!in_array($extension, $allowedExtensions)) {
    echo json_encode(['success' => false, 'error' => 'Invalid file extension.']);
    exit;
}

$emailHash = substr(md5($email), 0, 8);
$timestamp = date('Ymd_His');
$randomStr = bin2hex(random_bytes(4));
$newFilename = "video_{$timestamp}_{$emailHash}_{$randomStr}.{$extension}";
$destination = $uploadDir . $newFilename;

if (move_uploaded_file($file['tmp_name'], $destination)) {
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
```

### Step 6: Create Uploads Folder

1. In File Manager, create folder: `/public_html/uploads/videos/`
2. Set permissions to **755**

### Step 7: Update PHP Settings (for large uploads)

1. Go to hPanel → Hosting → PHP Configuration
2. Update these values:
   ```
   upload_max_filesize = 100M
   post_max_size = 100M
   max_execution_time = 300
   max_input_time = 300
   memory_limit = 256M
   ```

---

## 🚀 VERCEL DEPLOYMENT

### Step 1: Push CRM Code to GitHub

Your CRM is already set up. Make sure to push to GitHub:

```bash
cd /home/z/my-project
git add .
git commit -m "Add hiring module and update for production"
git push origin main
```

### Step 2: Create Vercel Project

1. Go to https://vercel.com
2. Click **Add New** → **Project**
3. Import from GitHub: Select your CRM repository
4. Configure:
   - **Framework Preset**: Next.js
   - **Root Directory**: ./
   - **Build Command**: `bun run build`
   - **Output Directory**: `.next`

### Step 3: Set Environment Variables in Vercel

Go to **Settings** → **Environment Variables** and add:

```env
# Database (MySQL on Hostinger)
DATABASE_URL="mysql://DB_USER:DB_PASSWORD@DB_HOST:3306/DB_NAME?sslaccept=invalid"

# NextAuth
NEXTAUTH_URL="https://crm.elitepartnersus.com"
NEXTAUTH_SECRET="elite2026nextauthSecretKey!xK9mP3qZ78901234"

# Session
SESSION_SECRET="elite2026superSecretKey!xK9mP3qZ12345678"

# JWT
JWT_SECRET="elite2026jwtSecretKey!xK9mP3qZ78901234"

# Email (Mailjet SMTP)
SMTP_HOST="in-v3.mailjet.com"
SMTP_PORT="587"
SMTP_SECURE="false"
SMTP_SENDER="sales@elitepartnersus.com"
SMTP_USER="1f0d9eec0f3b93b228ddda5c9aa1d852"
SMTP_PASS="2b271be60f5992e9dbb89e9b60a3cdf1"

# Hostinger
HOSTINGER_UPLOAD_URL="https://elitepartnersus.com/upload-video.php"
HOSTINGER_UPLOAD_SECRET="elite_upload_2026_xK9"

# CRM URL
NEXT_PUBLIC_CRM_URL="https://crm.elitepartnersus.com"

# Signup
NEXT_PUBLIC_SIGNUP_ENABLED="false"
```

### Step 4: Update Prisma for MySQL

The Prisma schema needs to be updated for MySQL. In Vercel, the schema will be:

```prisma
datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}
```

### Step 5: Deploy

Click **Deploy** and wait for build to complete.

### Step 6: Add Custom Domain

1. Go to **Settings** → **Domains**
2. Add: `crm.elitepartnersus.com`
3. Update DNS on Hostinger:
   - Type: CNAME
   - Name: crm
   - Value: cname.vercel-dns.com

---

## 🔑 ENVIRONMENT VARIABLES SUMMARY

### Required for CRM (Vercel)

| Variable | Value | Description |
|----------|-------|-------------|
| `DATABASE_URL` | `mysql://user:pass@host:3306/db` | MySQL connection string |
| `NEXTAUTH_URL` | `https://crm.elitepartnersus.com` | Your CRM domain |
| `NEXTAUTH_SECRET` | `elite2026nextauthSecretKey!xK9mP3qZ78901234` | NextAuth secret |
| `SESSION_SECRET` | `elite2026superSecretKey!xK9mP3qZ12345678` | Iron-session secret |
| `JWT_SECRET` | `elite2026jwtSecretKey!xK9mP3qZ78901234` | JWT signing secret |
| `SMTP_HOST` | `in-v3.mailjet.com` | Mailjet SMTP host |
| `SMTP_PORT` | `587` | SMTP port |
| `SMTP_USER` | `1f0d9eec0f3b93b228ddda5c9aa1d852` | Mailjet API key |
| `SMTP_PASS` | `2b271be60f5992e9dbb89e9b60a3cdf1` | Mailjet secret key |
| `SMTP_SENDER` | `sales@elitepartnersus.com` | Sender email |
| `NEXT_PUBLIC_CRM_URL` | `https://crm.elitepartnersus.com` | Public CRM URL |

---

## 📱 USER CREDENTIALS

| Name | Email | Role | Password |
|------|-------|------|----------|
| Super Admin | superadmin@admin.com | SUPER_ADMIN | super@superadmin |
| Elite Admin | admin@elite.com | ADMIN | adelite@1 |
| Gaser | gasergamal93@gmail.com | MANAGER | Gaser@elite1 |
| Shahd | Shahdhanyyy456@gmail.com | MANAGER | shahdhany@elite1 |

---

## ✅ POST-DEPLOYMENT CHECKLIST

- [ ] Test login with all user accounts
- [ ] Test careers form submission from elitepartnersus.com
- [ ] Verify applications appear in CRM hiring section
- [ ] Test video upload (upload a test video)
- [ ] Test email notifications
- [ ] Check database connectivity

---

## 🔧 TROUBLESHOOTING

### Database Connection Issues
1. Verify Remote MySQL is enabled on Hostinger
2. Check if the database host is correct
3. Ensure SSL is properly configured (or disabled for testing)

### Video Upload Issues
1. Check PHP upload limits in Hostinger
2. Verify uploads/videos folder has 755 permissions
3. Check error logs in Hostinger

### CORS Issues
The PHP script includes `Access-Control-Allow-Origin: *` header.
For production, you may want to restrict this to your CRM domain.
