const path = require("path");
const sqlite3 = require("sqlite3").verbose();
const bcrypt = require("bcryptjs");

const dbPath =
  process.env.DB_PATH || path.join(__dirname, "..", "data.sqlite");
const db = new sqlite3.Database(dbPath);
let readyPromise;

function initDb() {
  if (readyPromise) return readyPromise;

  readyPromise = new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run(
        `CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          username TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL
        );`,
        (err) => err && reject(err)
      );

      db.run(
        `CREATE TABLE IF NOT EXISTS tasks (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          description TEXT DEFAULT '',
          status TEXT DEFAULT 'pending',
          owner_id INTEGER NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY(owner_id) REFERENCES users(id)
        );`,
        (err) => err && reject(err)
      );

      const seedPassword = bcrypt.hashSync("password", 10);
      db.get("SELECT COUNT(*) as count FROM users;", (err, row) => {
        if (err) {
          console.error("Failed to read users table", err);
          reject(err);
          return;
        }
        if (row.count === 0) {
          db.run(
            "INSERT INTO users (username, password_hash) VALUES (?, ?);",
            ["demo", seedPassword],
            (insertErr) => {
              if (insertErr) {
                console.error("Failed to seed default user", insertErr);
                reject(insertErr);
              } else {
                console.log(
                  "Seeded default user -> username: demo, password: password"
                );
                resolve();
              }
            }
          );
        } else {
          resolve();
        }
      });
    });
  });

  return readyPromise;
}

module.exports = { db, initDb };

