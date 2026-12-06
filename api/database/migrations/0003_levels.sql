-- Stufe je Kind und Spiel ("Stufe wächst mit"): die Spiele schlagen sie nach jeder Runde neu vor.
CREATE TABLE user_levels (
    user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    game_id TEXT NOT NULL,
    level TEXT NOT NULL,
    updated_at INTEGER NOT NULL,
    PRIMARY KEY (user_id, game_id)
);
