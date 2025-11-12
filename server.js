import express from "express";
import sqlite3 from "sqlite3";
import { open } from "sqlite";
import path from "path";
import bodyParser from "body-parser";
import session from "express-session";
import { fileURLToPath } from "url";
import newsRouter from "./newsRouter.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Database setup
let dbPromise;
(async () => {
    dbPromise = open({
        filename: "./news.db",
        driver: sqlite3.Database,
    });
    const db = await dbPromise;

    // Create News table
    await db.exec(`
        CREATE TABLE IF NOT EXISTS news (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT,
            description TEXT,
            image_url TEXT,
            date TEXT
        )
    `);

    // Create Users table
    await db.exec(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT,
            password TEXT
        )
    `);

    // Default admin: username admin, password 12345
    const admin = await db.get("SELECT * FROM users WHERE username = ?", ["admin"]);
    if (!admin) {
        await db.run("INSERT INTO users (username, password) VALUES (?, ?)", ["admin", "12345"]);
        console.log("✅ Default admin user created → username: admin, password: 12345");
    }
})();

// Middleware
app.use(express.static(path.join(__dirname, "public")));
app.use(bodyParser.json());
app.use(
    session({
        secret: "supersecretkey", // A secret string for session signing
        resave: false,
        saveUninitialized: true,
        cookie: { maxAge: 1000 * 60 * 60 * 24 } // 24-hour session
    })
);

// Auth Middleware Check
export const requireAuth = (req, res, next) => {
    if (req.session.user) {
        next();
    } else {
        res.status(403).json({ success: false, message: "Unauthorized. Please log in." });
    }
};

// --- Routes ---

// Login route
app.post("/login", async (req, res) => {
    const db = await dbPromise;
    const { username, password } = req.body;
    
    // WARNING: This is a simple authentication for demonstration. 
    // In a real app, use hashing (like bcrypt) for passwords.
    const user = await db.get("SELECT * FROM users WHERE username = ? AND password = ?", [
        username,
        password,
    ]);

    if (user) {
        req.session.user = user;
        res.json({ success: true });
    } else {
        res.json({ success: false, message: "Invalid username or password" });
    }
});

// News API routes
app.use("/api/news", newsRouter(dbPromise, requireAuth));

// Default route
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// Start server
app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));