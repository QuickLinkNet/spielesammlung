-- Härtung: eskalierende Konto-Sperre + IP-Drossel für Anmeldeversuche. SQLite-3.7-kompatibel.

ALTER TABLE users ADD COLUMN lock_level INTEGER NOT NULL DEFAULT 0;

CREATE TABLE login_attempts (
    ip TEXT NOT NULL,
    attempted_at INTEGER NOT NULL
);
CREATE INDEX login_attempts_ip ON login_attempts (ip, attempted_at);

CREATE INDEX sessions_user ON sessions (user_id);
CREATE INDEX rooms_status ON rooms (status, updated_at);
