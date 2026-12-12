
const API_URL = "http://localhost:5000/api/auth";

// Redirect user according to their role
function redirectUser(role) {
    if (role === "admin") {
        window.location.href = "admin/dashboard.html";
    } else if (role === "instructor") {
        window.location.href = "instructor/dashboard.html";
    } else {
        window.location.href = "student/dashboard.html";
    }
}

// Display messages
function showMessage(element, message, type) {
    element.innerHTML = `
        <div class="alert alert-${type}" role="alert">
            ${message}
        </div>
    `;
}

// LOGIN FORM
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const messageBox = document.getElementById("loginMessage");
        const button = loginForm.querySelector("button[type='submit']");

        messageBox.innerHTML = "";
        button.disabled = true;
        button.textContent = "Logging in...";

        try {
            const response = await fetch(`${API_URL}/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email,
                    password
                })
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Login failed");
            }

            localStorage.setItem("token", data.token);
            localStorage.setItem("user", JSON.stringify(data.user));

            showMessage(
                messageBox,
                "Login successful! Redirecting...",
                "success"
            );

            setTimeout(() => {
                redirectUser(data.user.role);
            }, 1000);

        } catch (error) {
            showMessage(messageBox, error.message, "danger");
        } finally {
            button.disabled = false;
            button.textContent = "Login";
        }
    });
}


// REGISTER FORM
const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async function (e) {
        e.preventDefault();

        const fullName = document.getElementById("fullName").value.trim();
        const email = document.getElementById("registerEmail").value.trim();
        const password = document.getElementById("registerPassword").value;
        const role = document.getElementById("role").value;

        const messageBox = document.getElementById("registerMessage");
        const button = registerForm.querySelector("button[type='submit']");

        messageBox.innerHTML = "";
        button.disabled = true;
        button.textContent = "Creating Account...";

        try {
            const response = await fetch(`${API_URL}/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    fullName,
                    email,
                    password,
                    role
                })
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Registration failed");
            }

            localStorage.setItem("token", data.token);
            localStorage.setItem("user", JSON.stringify(data.user));

            showMessage(
                messageBox,
                "Account created successfully! Redirecting...",
                "success"
            );

            setTimeout(() => {
                redirectUser(data.user.role);
            }, 1000);

        } catch (error) {
            showMessage(messageBox, error.message, "danger");
        } finally {
            button.disabled = false;
            button.textContent = "Create Account";
        }
    });
}
