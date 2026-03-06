# Hostinger Deployment Guide for Elite CRM

This guide explains how to deploy Elite CRM to Hostinger shared hosting.

## Overview

Elite CRM can be deployed to Hostinger as a static site using the **demo mode** (FakeRest data provider). This mode requires no backend server - all data is stored in-memory and resets on page reload, making it perfect for demonstrations and testing.

## Prerequisites

- A Hostinger shared hosting account
- Node.js 22+ installed locally (for building)
- FTP access or File Manager access in Hostinger hPanel

## Build Process

### 1. Install Dependencies

```bash
npm install
```

### 2. Build for Production (Demo Mode)

```bash
npm run build:demo
```

This command creates a `dist/` folder containing:
- `index.html` - Main application entry point
- All JavaScript bundles (with hashed filenames)
- CSS files
- Static assets (images, fonts, icons)
- `manifest.json` - PWA manifest
- `auth-callback.html` - Authentication callback page

The demo build uses the FakeRest data provider, which:
- Requires no Supabase backend
- Generates sample data automatically
- Resets all data on page reload
- Works entirely client-side

## Deployment Steps

### Option 1: Using Hostinger File Manager

1. Log in to your Hostinger hPanel
2. Navigate to **Websites** → **Your Domain** → **File Manager**
3. Go to the `public_html` folder (or your desired subdirectory)
4. Delete existing files (optional, for clean deployment)
5. Upload all files from the `dist/` folder:
   - Click **Upload** → **Select Files**
   - Select all files from your local `dist/` folder
   - Wait for upload to complete
6. Upload the `.htaccess` file (ensure it's not hidden)
7. Test your deployment by visiting your domain

### Option 2: Using FTP

1. Connect to your Hostinger server via FTP using credentials from hPanel:
   - Host: Your domain or server IP
   - Username: Your FTP username
   - Password: Your FTP password
   - Port: 21 (or 22 for SFTP)

2. Navigate to `public_html` or your target directory

3. Upload all files from the `dist/` folder:
   ```bash
   # Example using lftp
   lftp -u username,password yourdomain.com
   cd public_html
   mput -O . dist/*
   ```

4. Ensure `.htaccess` is uploaded (it may be hidden by default)

## Important Configuration

### .htaccess File

The `.htaccess` file in `public/` is automatically copied to `dist/` during build. It configures Apache for Single Page Application (SPA) routing:

```apache
RewriteEngine On
RewriteBase /
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.html [L]
```

**Verify it's present:** If routing doesn't work (404 errors on page refresh), check that `.htaccess` exists on the server.

### Base Path Configuration

Both `vite.config.ts` and `vite.demo.config.ts` are already configured with:

```typescript
base: './'
```

This ensures all assets use relative paths, which is essential for Hostinger shared hosting where the app might be in a subdirectory.

## Subdirectory Deployment

If deploying to a subdirectory (e.g., `yourdomain.com/crm/`):

1. Update `vite.demo.config.ts`:
   ```typescript
   base: '/crm/'
   ```

2. Update `public/.htaccess`:
   ```apache
   RewriteBase /crm/
   ```

3. Rebuild and upload to the `public_html/crm/` directory

## Post-Deployment Verification

1. **Homepage loads**: Visit your domain and verify the Elite CRM login page appears
2. **Login works**: Sign in with demo credentials (any email/password works in demo mode)
3. **Navigation works**: Click between Contacts, Companies, Deals, Tasks
4. **Page refresh works**: Refresh the browser on any route - should not show 404
5. **Assets load**: Check that logos and icons display correctly
6. **Mobile responsive**: Test on mobile device or browser dev tools

## Troubleshooting

### 404 Errors on Page Refresh

**Cause**: Apache not routing to index.html

**Solution**:
1. Verify `.htaccess` file exists on server
2. Check Apache `mod_rewrite` is enabled (contact Hostinger support if unsure)
3. Try adding this to `.htaccess`:
   ```apache
   Options +FollowSymLinks
   RewriteEngine On
   ```

### Assets Not Loading (404)

**Cause**: Incorrect base path

**Solution**:
1. Check browser DevTools Network tab for failed requests
2. Verify `base: './'` in Vite config for root deployment
3. For subdirectory, use `base: '/subdirectory/'`

### White Screen After Login

**Cause**: JavaScript errors or build issues

**Solution**:
1. Check browser console for errors
2. Verify `npm run build:demo` completed without errors
3. Try clearing browser cache and cookies

### CORS Errors

**Cause**: FakeRest shouldn't cause CORS issues, but if using Supabase:

**Solution**: Ensure Supabase project allows your domain in **Authentication** → **URL Configuration**

## Switching to Production (Supabase Backend)

To use real data with Supabase instead of demo mode:

1. Set up Supabase project (see main README.md)
2. Configure environment variables in `.env`:
   ```
   VITE_SUPABASE_URL=your-project-url
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```
3. Build with: `npm run build` (not `build:demo`)
4. Deploy to a hosting service that supports serverless functions or keep backend separate

**Note**: Hostinger shared hosting cannot run the Supabase backend locally. Use Supabase Cloud for production data.

## Performance Optimization

The build output is already optimized:
- JavaScript is minified and split into chunks
- CSS is extracted and minified
- Assets have hashed filenames for caching
- Gzip compression enabled via `.htaccess`

For further optimization, consider:
- Enabling Cloudflare (available in Hostinger)
- Using a CDN for static assets
- Lazy loading routes (already implemented)

## Maintenance

### Updating the Deployment

1. Make code changes locally
2. Test with `npm run dev:demo`
3. Rebuild with `npm run build:demo`
4. Re-upload all files from `dist/` folder

### Demo Data

The demo data is generated fresh on each page load. To customize:

1. Edit data generators in `src/components/atomic-crm/providers/fakerest/dataGenerator/`
2. Rebuild and redeploy

## Support

- Elite CRM Documentation: See `doc/` directory
- Hostinger Support: https://www.hostinger.com/support
- GitHub Issues: https://github.com/marmelab/elite-crm/issues
