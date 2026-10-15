CREATE DATABASE IF NOT EXISTS awp_assessment
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE awp_assessment;

CREATE TABLE users (
    id CHAR(36) NOT NULL PRIMARY KEY DEFAULT (UUID()),

    username VARCHAR(50) NOT NULL UNIQUE,
    display_name VARCHAR(100) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,

    role ENUM('user', 'admin') NOT NULL DEFAULT 'user',

    auth_token_hash VARCHAR(255) NULL,
    token_expires_at DATETIME NULL,

    failed_login_attempts INT UNSIGNED NOT NULL DEFAULT 0,
    locked_until DATETIME NULL,
    last_login_at DATETIME NULL,

    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT chk_username_length
        CHECK (CHAR_LENGTH(username) >= 3),

    CONSTRAINT chk_display_name_length
        CHECK (CHAR_LENGTH(display_name) >= 3)
);
