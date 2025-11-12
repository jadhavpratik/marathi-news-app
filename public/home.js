// public/home.js

async function loadAndDisplayNews() {
    try {
        const res = await fetch("/api/news");
        if (!res.ok) throw new Error("Failed to fetch news.");
        
        const news = await res.json();
        const container = document.getElementById("newsContainer");
        container.innerHTML = ""; // Clear existing content

        if (news.length === 0) {
            container.innerHTML = '<p class="info-msg">No news posts found.</p>';
            return;
        }

        news.forEach((item) => {
            const div = document.createElement("div");
            div.className = "news-card";
            div.innerHTML = `
                ${item.image_url ? `<img src="${item.image_url}" alt="${item.title}">` : ''} 
                <h3>${item.title}</h3>
                <p>${item.description}</p>
                <small>📅 ${item.date || 'No Date'}</small>
            `;
            container.appendChild(div);
        });
    } catch (error) {
        console.error("Failed to load news:", error);
        document.getElementById("newsContainer").innerHTML = "<p class='error-msg'>Failed to load news. Please check server connection.</p>";
    }
}

// Redirect to login page
document.getElementById("loginBtn").onclick = () => {
    window.location.href = "login.html";
};

document.addEventListener("DOMContentLoaded", loadAndDisplayNews);