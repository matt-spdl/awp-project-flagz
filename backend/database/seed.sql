USE awp_assessment;

INSERT INTO users (username, display_name, password_hash, role)
VALUES
  (
    'admin',
    'Administrator',
    '$2b$12$IpF9.MHkeNCRBADm4.WONuSGkhU84SHl5w7NCOxuMBu.b/dTjOsUy',
    'admin'
  ),
  (
    'user',
    'Regular User',
    '$2b$12$r6FGyMmowwjWKYTTYHlQaudACyBupjGKrmsH2V0NDmKxo72eae106',
    'user'
  );
