// Allowed users and passwords
const validUsers = {
    "Imtiyaaz_HR": "Imtiyaaz77_HRM",
    "Yaseen_HR": "Yaseen69_HRM",
    "Yondela_HR": "Yondela55_HRM"
};

// Get form elements
const usernameInput = document.querySelector("input[name='uname']");
const passwordInput = document.querySelector("input[name='psw']");
const loginButton = document.querySelector(".login-button");
const showPasswordCheckbox = document.getElementById("showPassword");

// LOGIN BUTTON LOGIC
loginButton.addEventListener("click", function (event) {
    event.preventDefault(); // stop link redirect

    const username = usernameInput.value.trim();
    const password = passwordInput.value.trim();

    if (validUsers[username] && validUsers[username] === password) {
        alert("Login successful!");
        window.location.href = "index.html";
    } else {
        alert("Invalid username or password. Please try again.");
    }
});

// SHOW / HIDE PASSWORD
showPasswordCheckbox.addEventListener("change", function () {
    passwordInput.type = this.checked ? "text" : "password";
});

// CANCEL BUTTON CLEARS FIELDS
document.querySelector(".cancelbtn").addEventListener("click", () => {
    usernameInput.value = "";
    passwordInput.value = "";
});
