// public/admin.js

document.addEventListener("DOMContentLoaded", () => {
    loadManagePosts();
});

// --- Function to Load and Display Posts for Management ---
async function loadManagePosts() {
    try {
        const res = await fetch("/api/news");
        if (!res.ok) throw new Error("Failed to load posts for management.");

        const posts = await res.json();
        const container = document.getElementById("manageContainer");
        container.innerHTML = "";

        if (posts.length === 0) {
            container.innerHTML = '<p class="info-msg">No posts to manage.</p>';
            return;
        }

        posts.forEach((item) => {
            const div = document.createElement("div");
            div.className = "admin-card";
            div.innerHTML = `
                <h4>${item.title}</h4>
                <small>${item.date}</small>
                <button class="delete-btn" data-id="${item.id}">Delete</button>
            `;
            container.appendChild(div);
        });

        // Add event listeners for delete buttons
        container.querySelectorAll('.delete-btn').forEach(button => {
            button.addEventListener('click', handleDelete);
        });

    } catch (error) {
        console.error("Error loading manage posts:", error);
        document.getElementById("manageContainer").innerHTML = "<p class='error-msg'>Could not load posts. Log in might be required.</p>";
    }
}

// --- Function to Handle Post Deletion ---
async function handleDelete(e) {
    const postId = e.target.getAttribute('data-id');
    if (!confirm(`Are you sure you want to delete post ID ${postId}?`)) {
        return;
    }

    try {
        const res = await fetch(`/api/news/${postId}`, {
            method: 'DELETE',
        });

        const data = await res.json();

        if (res.status === 403) {
            alert("Session expired. Please log in again.");
            window.location.href = "login.html";
        } else if (res.ok && data.success) {
            alert("Post deleted successfully!");
            loadManagePosts(); // Refresh the list
        } else {
            alert(`Failed to delete post: ${data.message || res.statusText}`);
        }
    } catch (error) {
        console.error("Delete failed:", error);
        alert("An error occurred during deletion.");
    }
}

// --- Function to Handle Post Addition (Form Submission) ---
document.getElementById("newsForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const title = document.getElementById("title").value;
    const image_url = document.getElementById("image").value;
    const description = document.getElementById("description").value;

    const res = await fetch("/api/news", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, image_url, description }),
    });

    const data = await res.json();

    if (res.status === 403) {
        alert("Session expired. Please log in again.");
        window.location.href = "login.html";
    } else if (data.success) {
        alert("✅ News added successfully!");
        document.getElementById("newsForm").reset(); // Clear the form
        loadManagePosts(); // Refresh management list instantly
        window.location.href = "index.html"; // Redirect to see the new post
    } else {
        alert("❌ Failed to add news: " + (data.message || "Unknown error"));
    }
});