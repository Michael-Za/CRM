# Hostinger Deployment Guide for Atomic CRM

This guide explains how to deploy Atomic CRM in demo mode to Hostinger hosting.

## Overview

When deployed in demo mode, Atomic CRM:
- Uses FakeRest data provider (no backend/database required)
- Runs entirely in the browser
- Auto-generates realistic demo data
- Resets all data on page reload
- Works with any static hosting provider

## Quick Start

### Option 1: Using Make commands

```bash
# Build for Hostinger (includes .htaccess)
make hostinger-build

# Show deployment instructions
make hostinger-instructions

# Full deployment (requires FTP credentials)
make hostinger-deploy
```

### Option 2: Using npm scripts

```bash
# Build for Hostinger
npm run build:demo

# Show deployment instructions
npm run hostinger:instructions

# Deploy (requires environment variables)
HOSTINGER_HOST=ftp.yourdomain.com \
HOSTINGER_USERNAME=youruser \
HOSTINGER_PASSWORD=yourpass \
npm run hostinger:deploy
```

## Manual Deployment Steps

### 1. Build the Application

```bash
npm run build:demo
```

This creates a `dist/` folder with all necessary files.

### 2. Verify the Build

Check that the `dist/` folder contains:
- `index.html` - Main entry point
- `assets/` - CSS and JS files
- `appIcon/` - Application icons
- `favicon.ico` - Favicon
- `manifest.json` - PWA manifest
- `.htaccess` - Apache configuration for SPA routing

### 3. Upload to Hostinger

#### Using FileZilla or Cyberduck:

1. Open your FTP client
2. Connect to your Hostinger FTP server:
   - Host: `ftp.yourdomain.com` (or your server's IP)
   - Username: Your Hostinger username
   - Password: Your Hostinger password
   - Port: 21 (FTP) or 22 (SFTP)
3. Navigate to `/public_html` (or your document root)
4. Upload all files from the `dist/` folder

#### Using command line (lftp):

```bash
lftp -u USERNAME,PASSWORD ftp.yourdomain.com <<EOF
set ssl:verify-certificate no
mirror -R dist /public_html
bye
EOF
```

## Configuration Details

### .htaccess File

The `.htaccess` file is crucial for proper SPA routing. It ensures that:

1. **All routes serve index.html** - Required for client-side routing
2. **Static assets are served directly** - CSS, JS, images load correctly
3. **Gzip compression is enabled** - Better performance
4. **Caching headers are set** - Faster subsequent loads
5. **Security headers are added** - X-Frame-Options, X-XSS-Protection, etc.

### Demo Mode Configuration

The demo mode is automatically configured via `vite.demo.config.ts`:

- `VITE_IS_DEMO=true` - Enables demo mode
- `VITE_SUPABASE_URL` - Set to a dummy URL (not used in demo)
- `VITE_SB_PUBLISHABLE_KEY` - Set to a dummy key (not used in demo)

### Data Provider

In demo mode, the application uses:
- `ra-data-fakerest` - In-memory REST API simulation
- Auto-generated data from `src/components/atomic-crm/providers/fakerest/dataProvider.ts`

## Environment Variables for Deployment

For automated deployment, set these environment variables:

| Variable | Description | Required |
|----------|-------------|----------|
| `HOSTINGER_HOST` | FTP/SFTP server hostname | Yes |
| `HOSTINGER_USERNAME` | FTP username | Yes |
| `HOSTINGER_PASSWORD` | FTP password | Yes |
| `HOSTINGER_REMOTE_PATH` | Remote path (default: `/public_html`) | No |

### Setting Environment Variables

**Linux/macOS:**
```bash
export HOSTINGER_HOST=ftp.yourdomain.com
export HOSTINGER_USERNAME=youruser
export HOSTINGER_PASSWORD=yourpass
make hostinger-deploy
```

**Windows (PowerShell):**
```powershell
$env:HOSTINGER_HOST="ftp.yourdomain.com"
$env:HOSTINGER_USERNAME="youruser"
$env:HOSTINGER_PASSWORD="yourpass"
npm run hostinger:deploy
```

**Windows (CMD):**
```cmd
set HOSTINGER_HOST=ftp.yourdomain.com
set HOSTINGER_USERNAME=youruser
set HOSTINGER_PASSWORD=yourpass
npm run hostinger:deploy
```

## Troubleshooting

### 404 Errors on Page Refresh

**Problem:** Refreshing a page like `/contacts` returns a 404 error.

**Solution:** Ensure the `.htaccess` file is uploaded to the root of your hosting. The file contains Apache rewrite rules that redirect all requests to `index.html`.

### Assets Not Loading (CSS/JS)

**Problem:** The page loads but appears unstyled or broken.

**Solution:** 
1. Check browser console for 404 errors on assets
2. Verify that all files in `dist/assets/` were uploaded
3. Ensure the `.htaccess` file is present

### Demo Data Not Persisting

**Problem:** Data disappears on page refresh.

**Explanation:** This is expected behavior in demo mode. The FakeRest data provider stores everything in memory and resets on each page load.

### FTP Connection Issues

**Problem:** Cannot connect to Hostinger FTP.

**Solution:**
1. Use the hostname from your Hostinger control panel (often includes server name)
2. Try SFTP (port 22) instead of FTP (port 21)
3. Check if your IP is allowed in Hostinger's FTP settings
4. Verify credentials in Hostinger hPanel

## Production Deployment

For a production deployment with real data persistence:

1. **Set up Supabase:**
   - Create a Supabase project
   - Run migrations: `npx supabase db push`
   - Deploy Edge Functions: `npx supabase functions deploy`

2. **Configure Environment Variables:**
   ```bash
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SB_PUBLISHABLE_KEY=your-anon-key
   VITE_IS_DEMO=false
   ```

3. **Build for Production:**
   ```bash
   npm run build
   ```

4. **Deploy:**
   ```bash
   # Copy dist contents to Hostinger via FTP
   ```

## Security Considerations

### Demo Mode
- No authentication required (auto-login)
- All data is public and temporary
- Suitable for demos and testing only

### Production Mode
- Requires Supabase backend
- Supports authentication (email, OAuth)
- Data persists in PostgreSQL database
- Row Level Security (RLS) policies enforced

## Performance Optimization

The `.htaccess` file includes:

1. **Gzip Compression** - Reduces transfer size
2. **Browser Caching** - Static assets cached for 1 year
3. **Security Headers** - XSS and clickjacking protection

## Support

For issues specific to:
- **Hostinger hosting:** Contact Hostinger support
- **Atomic CRM:** Check the GitHub repository
- **Build process:** Review Vite documentation

## License

This deployment configuration follows the same license as Atomic CRM.
