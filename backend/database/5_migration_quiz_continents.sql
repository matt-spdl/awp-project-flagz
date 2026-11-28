-- Only for a database created before quizzes were filtered by continent.
-- (A new database created with 4_schema_quizzes.sql already has the "continents" column.)
USE awp_assessment;

ALTER TABLE quiz_attempts RENAME COLUMN regions TO continents;
