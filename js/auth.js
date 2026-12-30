/* ==========================================================================
   auth.js — User Registration, Login, Session Handling & Logout
   Loaded on login.html only.
   Note: Uses localStorage for academic demonstration only.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
    const authFormsPanel = document.getElementById("auth-forms-panel");
    const loggedInPanel = document.getElementById("logged-in-panel");
    const welcomeUserText = document.getElementById("welcome-user-text");
    const panelLogoutBtn = document.getElementById("panel-logout-btn");

    const tabLogin = document.getElementById("tab-login");
    const tabRegister = document.getElementById("tab-register");
    const loginForm = document.getElementById("login-form");
    const registerForm = document.getElementById("register-form");

    const loginEmailInput = document.getElementById("login-email");
    const loginPasswordInput = document.getElementById("login-password");
    const showLoginPassword = document.getElementById("show-login-password");
    const rememberEmail = document.getElementById("remember-email");

    const loginMessage = document.getElementById("login-message");
    const registerMessage = document.getElementById("register-message");

    // Check if user is already logged in
    const existingUser = getCurrentUser();
    if (existingUser) {
        authFormsPanel.classList.add("hidden");
        loggedInPanel.classList.remove("hidden");
        welcomeUserText.textContent = `You are logged in as ${existingUser.name} (${existingUser.email}).`;
    }

    // Load remembered email if saved
    const savedEmail = localStorage.getItem(STORAGE_KEYS.REMEMBER_EMAIL);
    if (savedEmail && loginEmailInput) {
        loginEmailInput.value = savedEmail;
        rememberEmail.checked = true;
    }

    // Helper to display inline status messages
    function showMessage(targetElement, text, type) {
        targetElement.className = `alert alert-${type}`;
        targetElement.innerText = text;
    }

    // Switch between Login and Register tabs
    function switchTab(mode) {
        if (mode === "login") {
            tabLogin.classList.add("active");
            tabRegister.classList.remove("active");
            loginForm.classList.remove("hidden");
            registerForm.classList.add("hidden");
            registerMessage.innerText = "";
            registerMessage.className = "";
        } else if (mode === "register") {
            tabRegister.classList.add("active");
            tabLogin.classList.remove("active");
            registerForm.classList.remove("hidden");
            loginForm.classList.add("hidden");
            loginMessage.innerText = "";
            loginMessage.className = "";
        }
    }

    tabLogin.addEventListener("click", () => {
        if (!tabLogin.classList.contains("active")) {
            switchTab("login");
        }
    });

    tabRegister.addEventListener("click", () => {
        if (!tabRegister.classList.contains("active")) {
            switchTab("register");
        }
    });

    // Show / Hide password toggle
    showLoginPassword.addEventListener("change", () => {
        loginPasswordInput.type = showLoginPassword.checked ? "text" : "password";
    });

    // Logout from logged-in panel
    if (panelLogoutBtn) {
        panelLogoutBtn.addEventListener("click", logoutUser);
    }

    // Handle Registration
    registerForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const name = document.getElementById("reg-name").value.trim();
        const email = document.getElementById("reg-email").value.trim().toLowerCase();
        const password = document.getElementById("reg-password").value;
        const confirmPassword = document.getElementById("reg-confirm").value;

        if (name.length < 2) {
            showMessage(registerMessage, "Name must be at least 2 characters long.", "error");
            return;
        }

        if (!email.includes("@") || !email.includes(".")) {
            showMessage(registerMessage, "Please enter a valid email address.", "error");
            return;
        }

        if (password.length < 6) {
            showMessage(registerMessage, "Password must be at least 6 characters long.", "error");
            return;
        }

        if (password !== confirmPassword) {
            showMessage(registerMessage, "Passwords do not match.", "error");
            return;
        }

        const users = getFromStorage(STORAGE_KEYS.USERS);

        // Prevent duplicate email registration using a for loop
        let emailExists = false;
        for (let i = 0; i < users.length; i++) {
            if (users[i].email === email) {
                emailExists = true;
                break;
            }
        }

        if (emailExists) {
            showMessage(registerMessage, "An account with this email already exists.", "error");
            return;
        }

        const newUser = {
            id: `u_${Date.now()}`,
            name: name,
            email: email,
            password: password
        };

        users.push(newUser);
        saveToStorage(STORAGE_KEYS.USERS, users);

        registerForm.reset();
        switchTab("login");
        loginEmailInput.value = email;
        showMessage(loginMessage, "Account created successfully! Please login with your credentials.", "success");
    });

    // Handle Login
    loginForm.addEventListener("submit", (e) => {
        e.preventDefault();

        const email = loginEmailInput.value.trim().toLowerCase();
        const password = loginPasswordInput.value;

        if (email === "" || password === "") {
            showMessage(loginMessage, "Please enter both email and password.", "error");
            return;
        }

        const users = getFromStorage(STORAGE_KEYS.USERS);
        const matchedUsers = users.filter((user) => user.email === email && user.password === password);

        if (matchedUsers.length === 0) {
            showMessage(loginMessage, "Invalid email or password. Please try again.", "error");
            return;
        }

        const foundUser = matchedUsers[0];
        const sessionUser = {
            id: foundUser.id,
            name: foundUser.name,
            email: foundUser.email
        };

        saveToStorage(STORAGE_KEYS.CURRENT_USER, sessionUser);

        if (rememberEmail.checked) {
            localStorage.setItem(STORAGE_KEYS.REMEMBER_EMAIL, email);
        } else {
            localStorage.removeItem(STORAGE_KEYS.REMEMBER_EMAIL);
        }

        showMessage(loginMessage, `Login successful! Welcome, ${sessionUser.name}. Redirecting...`, "success");
        setTimeout(() => {
            window.location.href = "dashboard.html";
        }, 700);
    });
});
