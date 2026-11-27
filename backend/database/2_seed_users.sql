USE awp_assessment;

INSERT INTO users (username, display_name, password_hash, role)
VALUES
  (
    'admin',
    'Administrator',
    '$2b$12$5MDtep2Q68pcLisPN5nX5e.GEgFG3uHgb/.rNfaYiU1rPbtDNv/uK',
    'admin'
  ),
  (
    'user',
    'Regular User',
    '$2b$12$WKNVI5H2mwxyXO41AbySl.SsNo2jWjLm8udYiFedPgnKhpdcujM1K',
    'user'
  );
