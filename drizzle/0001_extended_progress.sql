CREATE TABLE learner_progress_extended (
 user_id TEXT PRIMARY KEY NOT NULL,
 revision INTEGER NOT NULL CHECK (revision >= 1),
 generation TEXT NOT NULL,
 imported_guest INTEGER NOT NULL DEFAULT 0 CHECK (imported_guest IN (0,1)),
 progress TEXT NOT NULL CHECK (json_valid(progress) AND length(progress) <= 262144)
);
INSERT INTO learner_progress_extended SELECT user_id,revision,generation,imported_guest,progress FROM learner_progress;
DROP TABLE learner_progress;
ALTER TABLE learner_progress_extended RENAME TO learner_progress;
