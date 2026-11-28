USE awp_assessment;

-- One row = one quiz played (or being played) by a user.
CREATE TABLE quiz_attempts (
    id CHAR(36) NOT NULL PRIMARY KEY DEFAULT (UUID()),
    user_id CHAR(36) NOT NULL,
    -- Only one type for now, but the column allows adding other quiz types later.
    quiz_type VARCHAR(50) NOT NULL DEFAULT 'flag_choice',
    status ENUM('in_progress', 'completed') NOT NULL DEFAULT 'in_progress',
    -- Percentage of correct answers (0 to 100) among the questions already answered.
    score TINYINT UNSIGNED NOT NULL DEFAULT 0,
    -- Index (starting at 0) of the next question to answer.
    -- When the quiz is completed, it is equal to total_questions.
    current_question_index INT UNSIGNED NOT NULL DEFAULT 0,
    total_questions INT UNSIGNED NOT NULL,
    -- Configuration chosen by the user
    continents JSON NULL,             -- e.g. ["Europe", "Asia"], NULL = all continents
    focus_undiscovered BOOLEAN NOT NULL DEFAULT FALSE,
    -- Questions generated at creation (with the correct answers)
    questions JSON NOT NULL,
    -- Answers given by the user, in order: [{ question_index, choice_id, is_correct, answered_at }]
    answers JSON NOT NULL,
    last_answered_at DATETIME NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,
        
    CONSTRAINT fk_quiz_attempts_user
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,

    INDEX idx_quiz_attempts_user_created (user_id, created_at)
);

-- Countries a user has found (answered correctly).
-- A country is removed from this table if the user gets it wrong later.
CREATE TABLE user_mastered_countries (
    user_id CHAR(36) NOT NULL,
    country_id CHAR(36) NOT NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (user_id, country_id),

    CONSTRAINT fk_mastered_user
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_mastered_country
        FOREIGN KEY (country_id) REFERENCES countries(c_id) ON DELETE CASCADE
);
