import express from "express";

export default function (dbPromise, requireAuth) {
    const router = express.Router();

    // GET all news (Public route)
    router.get("/", async (req, res) => {
        try {
            const db = await dbPromise;
            // Fetch all news, latest first
            const rows = await db.all("SELECT * FROM news ORDER BY id DESC");
            res.json(rows);
        } catch (error) {
            console.error("GET News Error:", error);
            res.status(500).json({ message: "Failed to fetch news." });
        }
    });

    // POST add news (Protected route)
    router.post("/", requireAuth, async (req, res) => {
        const db = await dbPromise;
        const { title, image_url, description } = req.body;
        const date = new Date().toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' });

        try {
            await db.run(
                "INSERT INTO news (title, description, image_url, date) VALUES (?, ?, ?, ?)",
                [title, description, image_url, date]
            );
            res.json({ success: true, message: "News added successfully!" });
        } catch (error) {
            console.error("POST News Error:", error);
            res.status(500).json({ success: false, message: "Failed to add news" });
        }
    });

    // DELETE a post (Protected route)
    router.delete("/:id", requireAuth, async (req, res) => {
        try {
            const db = await dbPromise;
            const { id } = req.params;
            await db.run("DELETE FROM news WHERE id = ?", [id]);
            res.json({ success: true, message: "Post deleted successfully!" });
        } catch (error) {
            console.error("DELETE News Error:", error);
            res.status(500).json({ success: false, message: "Failed to delete post" });
        }
    });

    return router;
}