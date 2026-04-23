# Elite Partners - Hostinger Setup Guide

## Quick Setup (5 Steps)

### Step 1: Create MySQL Database
1. Login to Hostinger hPanel
2. Go to **Hosting** → Select `elitepartnersus.com`
3. Scroll to **Databases** → Click **Create New Database**
4. Fill in:
   - Database Name: (auto-generated, note it down)
   - Username: (auto-generated, note it down)
   - Password: (create a strong password, note it down)
   - Charset: **utf8mb4**
5. Click **Create**

### Step 2: Enable Remote MySQL
1. In Database section, find **Remote MySQL**
2. Add: `0.0.0.0/0` (allows all connections for testing)
3. Or add Vercel IPs for production

### Step 3: Run SQL Schema
1. Go to **phpMyAdmin** from hPanel
2. Select your database on the left
3. Click **SQL** tab at the top
4. Open `database-schema.sql` file
5. Copy ALL content and paste in the SQL box
6. Click **Go**

### Step 4: Upload PHP Files
Using File Manager or FTP, upload these files:

```
/public_html/
├── upload-video.php          ← Upload this file
└── uploads/
    ├── .htaccess             ← Rename from uploads-htaccess
    └── videos/               ← Create this folder (permissions: 755)
```

**Steps:**
1. Open **File Manager** in hPanel
2. Go to `/public_html/`
3. Upload `upload-video.php`
4. Create folder `uploads`
5. Inside uploads, create folder `videos`
6. Upload `uploads-htaccess` and rename to `.htaccess`

### Step 5: Update PHP Settings
1. In hPanel, go to **PHP Configuration**
2. Update these values:
   ```
   upload_max_filesize = 100M
   post_max_size = 100M
   max_execution_time = 300
   max_input_time = 300
   memory_limit = 256M
   ```
3. Click **Save**

---

## Database Connection Info

After creating the database, note down these values for Vercel:

| Setting | Where to Find | Example |
|---------|---------------|---------|
| DB_HOST | hPanel → Databases → MySQL Hostname | `srv1234.hstgr.io` |
| DB_NAME | Database name you created | `u123456789_elite` |
| DB_USER | Username you created | `u123456789_elite` |
| DB_PASSWORD | Password you set | `YourPassword123!` |

---

## Vercel Environment Variables

Add these to Vercel → Settings → Environment Variables:

```
DATABASE_URL=mysql://DB_USER:DB_PASSWORD@DB_HOST:3306/DB_NAME?sslaccept=invalid
```

Replace the values with your actual database info.

---

## Test the Setup

### Test Video Upload
After uploading the files, test with this curl command:

```bash
curl -X POST https://elitepartnersus.com/upload-video.php \
  -F "video=@test.mp4" \
  -F "email=test@example.com"
```

Expected response:
```json
{"success":true,"url":"https://elitepartnersus.com/uploads/videos/video_...mp4","filename":"video_...mp4","size":12345}
```

### Test Careers Form
1. Go to https://elitepartnersus.com/careers.html
2. Fill out and submit the form
3. Check CRM at https://crm.elitepartnersus.com/hiring

---

## Troubleshooting

### "Failed to save file"
- Check `uploads/videos/` folder has 755 permissions
- Make sure .htaccess doesn't block uploads

### "Database connection failed"
- Verify Remote MySQL is enabled
- Check DATABASE_URL format in Vercel
- Try with `sslaccept=invalid` for testing

### "File too large"
- Update PHP Configuration settings
- Check Hostinger's max upload limits

### CORS errors
- The upload-video.php already has CORS headers
- Make sure the CRM domain matches

---

## Files Included

| File | Purpose |
|------|---------|
| `database-schema.sql` | Run in phpMyAdmin |
| `upload-video.php` | Upload to `/public_html/` |
| `uploads-htaccess` | Rename to `.htaccess`, upload to `/public_html/uploads/` |
| `README.md` | This guide |
