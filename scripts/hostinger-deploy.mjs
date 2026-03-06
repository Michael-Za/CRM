#!/usr/bin/env node
/**
 * Hostinger Deployment Script for Atomic CRM Demo Mode
 *
 * This script prepares and deploys the Atomic CRM application in demo mode
 * to Hostinger hosting via FTP/SFTP.
 *
 * Prerequisites:
 * - HOSTINGER_HOST: FTP/SFTP server hostname
 * - HOSTINGER_USERNAME: FTP username
 * - HOSTINGER_PASSWORD: FTP password (or use SSH key for SFTP)
 * - HOSTINGER_REMOTE_PATH: Remote path on the server (e.g., /public_html)
 *
 * Usage:
 *   npm run hostinger:deploy
 *
 * Or with environment variables:
 *   HOSTINGER_HOST=ftp.example.com HOSTINGER_USERNAME=user HOSTINGER_PASSWORD=pass npm run hostinger:deploy
 */

import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const DEPLOY_ENV = {
    host: process.env.HOSTINGER_HOST,
    username: process.env.HOSTINGER_USERNAME,
    password: process.env.HOSTINGER_PASSWORD,
    remotePath: process.env.HOSTINGER_REMOTE_PATH || '/public_html',
};

// Validate environment variables
const validateEnv = () => {
    const missing = [];
    if (!DEPLOY_ENV.host) missing.push('HOSTINGER_HOST');
    if (!DEPLOY_ENV.username) missing.push('HOSTINGER_USERNAME');
    if (!DEPLOY_ENV.password) missing.push('HOSTINGER_PASSWORD');

    if (missing.length > 0) {
        console.error('❌ Missing required environment variables:');
        missing.forEach((env) => console.error(`   - ${env}`));
        console.error('\nPlease set these environment variables and try again.');
        console.error('\nExample:');
        console.error('  HOSTINGER_HOST=ftp.yourdomain.com HOSTINGER_USERNAME=youruser HOSTINGER_PASSWORD=yourpass npm run hostinger:deploy');
        process.exit(1);
    }
};

// Build the demo application
const buildApp = () => {
    console.log('🔨 Building Atomic CRM in demo mode...');
    try {
        execSync('npm run build:demo', { stdio: 'inherit' });
        console.log('✅ Build completed successfully\n');
    } catch (error) {
        console.error('❌ Build failed:', error.message);
        process.exit(1);
    }
};

// Copy .htaccess to dist folder
const copyHtaccess = () => {
    console.log('📄 Copying .htaccess to dist folder...');
    const htaccessSource = path.join(process.cwd(), '.htaccess');
    const htaccessDest = path.join(process.cwd(), 'dist', '.htaccess');

    if (!fs.existsSync(htaccessSource)) {
        console.error('❌ .htaccess file not found in project root');
        process.exit(1);
    }

    try {
        fs.copyFileSync(htaccessSource, htaccessDest);
        console.log('✅ .htaccess copied successfully\n');
    } catch (error) {
        console.error('❌ Failed to copy .htaccess:', error.message);
        process.exit(1);
    }
};

// Generate deployment instructions
const generateInstructions = () => {
    console.log('📦 Deployment Package Ready!\n');
    console.log('═'.repeat(60));
    console.log('MANUAL DEPLOYMENT INSTRUCTIONS');
    console.log('═'.repeat(60));
    console.log();
    console.log('Option 1: FTP Upload (FileZilla, Cyberduck, etc.)');
    console.log('─'.repeat(60));
    console.log('1. Open your FTP client');
    console.log(`2. Connect to: ${DEPLOY_ENV.host || '<your-hostinger-host>'}`);
    console.log(`3. Username: ${DEPLOY_ENV.username || '<your-username>'}`);
    console.log(`4. Password: ${DEPLOY_ENV.password ? '********' : '<your-password>'}`);
    console.log(`5. Navigate to: ${DEPLOY_ENV.remotePath}`);
    console.log(`6. Upload all files from: ${path.join(process.cwd(), 'dist')}`);
    console.log();
    console.log('Option 2: Using lftp command line:');
    console.log('─'.repeat(60));
    console.log(`lftp -u ${DEPLOY_ENV.username || 'USERNAME'},${DEPLOY_ENV.password ? 'PASSWORD' : 'PASSWORD'} ${DEPLOY_ENV.host || 'HOST'} <<EOF`);
    console.log(`set ssl:verify-certificate no`);
    console.log(`mirror -R ${path.join(process.cwd(), 'dist')} ${DEPLOY_ENV.remotePath}`);
    console.log(`bye`);
    console.log(`EOF`);
    console.log();
    console.log('Option 3: Using cURL FTP:');
    console.log('─'.repeat(60));
    console.log(`# For individual files (repeat for all files in dist/):`);
    console.log(`curl -T dist/index.html ftp://${DEPLOY_ENV.host || 'HOST'}${DEPLOY_ENV.remotePath}/ --user ${DEPLOY_ENV.username || 'USERNAME'}:${DEPLOY_ENV.password ? 'PASSWORD' : 'PASSWORD'}`);
    console.log();
    console.log('═'.repeat(60));
    console.log('DEMO MODE FEATURES');
    console.log('═'.repeat(60));
    console.log('✓ FakeRest data provider (no backend required)');
    console.log('✓ Auto-generated demo data');
    console.log('✓ All CRM features functional');
    console.log('✓ Data resets on page reload');
    console.log();
    console.log('═'.repeat(60));
    console.log('IMPORTANT NOTES');
    console.log('═'.repeat(60));
    console.log('• The .htaccess file is included for Apache SPA routing');
    console.log('• Ensure your Hostinger plan supports .htaccess files');
    console.log('• All data is temporary and resets on browser refresh');
    console.log('• For production use, configure Supabase backend');
    console.log();
};

// Main deployment flow
const main = () => {
    console.log('🚀 Atomic CRM - Hostinger Deployment\n');

    // Check if we should show instructions only
    const showOnlyInstructions = process.argv.includes('--instructions');

    if (!showOnlyInstructions) {
        validateEnv();
        buildApp();
    } else {
        console.log('ℹ️  Showing deployment instructions only (skipping build)\n');
    }

    copyHtaccess();
    generateInstructions();

    console.log('✨ Done! Your deployment package is ready in the dist/ folder.\n');
};

main();
