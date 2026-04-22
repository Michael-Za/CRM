-- =====================================================
-- ELITE PARTNERS CRM - MySQL DATABASE SCHEMA
-- Run this in phpMyAdmin on Hostinger
-- =====================================================

-- Create hiring_applications table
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
    skills TEXT,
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

-- Create contact_submissions table (for contact form)
CREATE TABLE IF NOT EXISTS contact_submissions (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    company VARCHAR(255),
    service VARCHAR(255),
    message TEXT,
    source VARCHAR(50) DEFAULT 'website',
    tenantId VARCHAR(36) NOT NULL,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_tenantId (tenantId),
    INDEX idx_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =====================================================
-- DONE! Your database is ready.
-- =====================================================
