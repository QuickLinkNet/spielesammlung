-- Sticker-Album: welche Sticker jedes Kind schon hat (und wie oft).
CREATE TABLE user_stickers (
    user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    sticker_id TEXT NOT NULL,
    count INTEGER NOT NULL DEFAULT 1,
    first_at INTEGER NOT NULL,
    PRIMARY KEY (user_id, sticker_id)
);
