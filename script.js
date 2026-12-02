
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxsN8YNMmoCJPqH2Jdhra5r8N51GI-HFlCL9HX4R5Q0mdZqM8sX0Dg0RL0NydDnXHen1Q/exec";



const themeToggle = document.getElementById("toggle");

let currentTheme = localStorage.getItem("portfolio-theme") || "light";

document.body.classList.toggle("dark-mode", currentTheme === "dark");

function updateThemeButton() {
    if (!themeToggle) return;

    themeToggle.textContent =
        document.body.classList.contains("dark-mode")
            ? "Light Mode"
            : "Dark Mode";
}

updateThemeButton();

if (themeToggle) {
    themeToggle.addEventListener("click", function () {
        document.body.classList.toggle("dark-mode");

        const isDark = document.body.classList.contains("dark-mode");

        localStorage.setItem(
            "portfolio-theme",
            isDark ? "dark" : "light"
        );

        updateThemeButton();
    });
}



const words = [
    "Applied Computing Student",
    "Web Developer",
    "Programmer",
    "Technology Enthusiast",
    "Aspiring Full-Stack Developer"
];

const typingElement = document.getElementById("typing");

if (typingElement) {
    let wordIndex = 0;
    let characterIndex = 0;
    let deleting = false;

    function typeEffect() {
        const currentWord = words[wordIndex];

        if (deleting) {
            characterIndex--;
        } else {
            characterIndex++;
        }

        typingElement.textContent =
            currentWord.substring(0, characterIndex);

        let speed = deleting ? 50 : 100;

        if (!deleting && characterIndex === currentWord.length) {
            deleting = true;
            speed = 1500;
        } else if (deleting && characterIndex === 0) {
            deleting = false;
            wordIndex = (wordIndex + 1) % words.length;
            speed = 500;
        }

        setTimeout(typeEffect, speed);
    }

    typeEffect();
}


async function sendToBackend(data) {
    const response = await fetch(SCRIPT_URL, {
        method: "POST",
        headers: {
            "Content-Type": "text/plain;charset=utf-8"
        },
        body: JSON.stringify(data)
    });

    if (!response.ok) {
        throw new Error("Server returned HTTP " + response.status);
    }

    return await response.json();
}



const contactForm = document.querySelector(".contact-form");

if (contactForm) {
    contactForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const subject = document.getElementById("subject").value.trim();
        const message = document.getElementById("message").value.trim();

        if (!name || !email || !subject || !message) {
            alert("Please fill in all fields.");
            return;
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {
            alert("Please enter a valid email address.");
            return;
        }

        const submitButton = contactForm.querySelector(
            'button[type="submit"]'
        );

        submitButton.disabled = true;
        submitButton.textContent = "Sending...";

        try {
            const result = await sendToBackend({
                action: "submit",
                name: name,
                email: email,
                subject: subject,
                message: message
            });

            if (!result.success) {
                throw new Error(result.message || "Message could not be sent.");
            }

            alert("Your message has been sent successfully!");
            contactForm.reset();

        } catch (error) {
            console.error("Contact form error:", error);

            alert(
                "We could not confirm that your message was sent. " +
                "Please try again. Error: " + error.message
            );

        } finally {
            submitButton.disabled = false;
            submitButton.textContent = "Send Message →";
        }
    });
}



const adminSection = document.getElementById("admin-section");
const adminLoginForm = document.getElementById("admin-login-form");
const adminLogin = document.getElementById("admin-login");
const adminDashboard = document.getElementById("admin-dashboard");
const adminLogout = document.getElementById("admin-logout");
const loginError = document.getElementById("login-error");

const openAdmin = document.getElementById("open-admin");

if (adminSection) {
    adminSection.hidden = true;
}

if (openAdmin) {
    openAdmin.addEventListener("click", function (event) {
        event.preventDefault();

        adminSection.hidden = false;
        adminLogin.hidden = false;
        adminDashboard.hidden = true;

        adminSection.scrollIntoView({
            behavior: "smooth"
        });
    });
}


if (adminLoginForm) {
    adminLoginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const password =
            document.getElementById("admin-password").value;

        const loginButton = adminLoginForm.querySelector(
            'button[type="submit"]'
        );

        loginButton.disabled = true;
        loginButton.textContent = "Checking...";

        loginError.textContent = "";

        try {
            const result = await sendToBackend({
                action: "login",
                password: password
            });

            if (!result.success) {
                throw new Error(result.message || "Login failed.");
            }

            sessionStorage.setItem("admin-token", result.token);

            adminLogin.hidden = true;
            adminDashboard.hidden = false;

            adminLoginForm.reset();

            await loadResponses();

        } catch (error) {
            console.error("Login error:", error);
            loginError.textContent = error.message;

        } finally {
            loginButton.disabled = false;
            loginButton.textContent = "Login to Dashboard";
        }
    });
}


async function loadResponses() {
    const token = sessionStorage.getItem("admin-token");

    const responsesList = document.getElementById("responses-list");
    const totalMessages = document.getElementById("total-messages");

    if (!token || !responsesList) return;

    responsesList.textContent = "Loading messages...";

    try {
        const result = await sendToBackend({
            action: "getResponses",
            token: token
        });

        if (!result.success) {
            if (result.message && result.message.includes("session")) {
                sessionStorage.removeItem("admin-token");
            }

            throw new Error(result.message || "Unable to retrieve messages.");
        }

        const responses = result.responses || [];

        totalMessages.textContent = responses.length;

        responsesList.replaceChildren();

        if (responses.length === 0) {
            const emptyMessage = document.createElement("p");
            emptyMessage.textContent = "No messages received yet.";
            responsesList.appendChild(emptyMessage);
            return;
        }

        responses.forEach(function (response) {
            const card = document.createElement("div");
            card.className = "response-card";

            const name = document.createElement("h4");
            name.textContent = response.name;

            const email = document.createElement("p");
            email.textContent = "Email: " + response.email;

            const subject = document.createElement("p");
            subject.textContent = "Subject: " + response.subject;

            const message = document.createElement("p");
            message.textContent = "Message: " + response.message;

            const timestamp = document.createElement("small");

            const date = new Date(response.timestamp);

            timestamp.textContent = isNaN(date.getTime())
                ? "Date unavailable"
                : "Received: " + date.toLocaleString();

            card.append(name, email, subject, message, timestamp);

            responsesList.appendChild(card);
        });

    } catch (error) {
        console.error("Response retrieval error:", error);
        responsesList.textContent = error.message;
    }
}


if (adminLogout) {
    adminLogout.addEventListener("click", function () {
        sessionStorage.removeItem("admin-token");

        adminDashboard.hidden = true;
        adminLogin.hidden = false;

        if (adminSection) {
            adminSection.hidden = true;
        }

        if (loginError) {
            loginError.textContent = "";
        }
    });
}
