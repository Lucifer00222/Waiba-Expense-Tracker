/* ==========================================================================
   script.js — Shared Helpers, Navigation, Auth Bar & Contact Form
   Loaded on all 5 HTML pages.
   ========================================================================== */

const STORAGE_KEYS = {
    USERS: "pet_users",
    CURRENT_USER: "pet_currentUser",
    EXPENSES: "pet_expenses",
    REMEMBER_EMAIL: "pet_rememberEmail"
};

/* ---------- localStorage Helper Functions ---------- */

function getFromStorage(key) {
    const rawData = localStorage.getItem(key);
    return rawData ? JSON.parse(rawData) : [];
}

function saveToStorage(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function getCurrentUser() {
    const rawUser = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return rawUser ? JSON.parse(rawUser) : null;
}

function logoutUser() {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    window.location.href = "login.html";
}

function formatNPR(amount) {
    return `Rs. ${Number(amount).toFixed(2)}`;
}

/* ---------- Shared Navbar Setup ---------- */

function setupNavbar() {
    const menuToggle = document.getElementById("menu-toggle");
    const navLinks = document.getElementById("nav-links");

    if (menuToggle && navLinks) {
        menuToggle.addEventListener("click", () => {
            navLinks.classList.toggle("show");
            const isOpen = navLinks.classList.contains("show");
            menuToggle.setAttribute("aria-expanded", String(isOpen));
        });
    }

    // Highlight active page link using querySelectorAll
    const currentPage = window.location.pathname.split("/").pop() || "index.html";
    const allNavLinks = document.querySelectorAll("#nav-links a");

    allNavLinks.forEach((link) => {
        const href = link.getAttribute("href");
        if (href === currentPage) {
            link.classList.add("active");
        } else {
            link.classList.remove("active");
        }
    });

    // Update navbar auth item safely using createElement and textContent
    const authNavItem = document.getElementById("auth-nav-item");
    const currentUser = getCurrentUser();

    if (authNavItem && currentUser) {
        authNavItem.innerHTML = "";

        const userLabel = document.createElement("span");
        userLabel.className = "nav-user";
        userLabel.textContent = `Hi, ${currentUser.name}`;

        const logoutBtn = document.createElement("button");
        logoutBtn.type = "button";
        logoutBtn.className = "btn btn-danger btn-small";
        logoutBtn.textContent = "Logout";
        logoutBtn.addEventListener("click", logoutUser);

        authNavItem.appendChild(userLabel);
        authNavItem.appendChild(logoutBtn);
    }
}

/* ---------- Contact Form Handler (contact.html only) ---------- */

function setupContactForm() {
    const contactForm = document.getElementById("contact-form");
    if (!contactForm) {
        return;
    }

    const messageBox = document.getElementById("contact-message");

    contactForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const fullName = document.getElementById("contact-name").value.trim();
        const email = document.getElementById("contact-email").value.trim();
        const feedback = document.getElementById("contact-text").value.trim();
        const acknowledge = document.getElementById("contact-ack").checked;

        const selectedReply = document.querySelector('input[name="reply-method"]:checked');
        const replyMethod = selectedReply ? selectedReply.value : "Email";

        if (fullName.length < 2 || !email.includes("@") || feedback.length < 10) {
            messageBox.className = "alert alert-error";
            messageBox.innerText = "Please enter a valid name, email, and message (at least 10 characters).";
            return;
        }

        if (!acknowledge) {
            messageBox.className = "alert alert-error";
            messageBox.innerText = "Please confirm that you understand this is a local demo form.";
            return;
        }

        messageBox.className = "alert alert-success";
        messageBox.innerText = `Thank you, ${fullName}! Your message was validated locally (preferred reply: ${replyMethod}). Note: no real email was sent because this is a front-end student project.`;
        contactForm.reset();
    });
}

document.addEventListener("DOMContentLoaded", () => {
    setupNavbar();
    setupContactForm();
});
