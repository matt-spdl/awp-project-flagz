USE awp_assessment;

-- Fixed ids so other seeds (quizzes...) can reference these users
INSERT INTO users (id, username, display_name, password_hash, role)
VALUES
  (
    '00000000-0000-4000-8000-000000000001',
    'admin',
    'Administrator',
    '$2b$12$5MDtep2Q68pcLisPN5nX5e.GEgFG3uHgb/.rNfaYiU1rPbtDNv/uK',
    'admin'
  ),
  (
    '00000000-0000-4000-8000-000000000002',
    'user',
    'Regular User',
    '$2b$12$WKNVI5H2mwxyXO41AbySl.SsNo2jWjLm8udYiFedPgnKhpdcujM1K',
    'user'
  );
