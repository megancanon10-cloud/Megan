
import { initializeApp } from
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
  setPersistence,
  browserLocalPersistence
} from
  "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

/* =====================================
   FIREBASE CONFIGURATION
===================================== */

const firebaseConfig = {
  apiKey: "AIzaSyDTLKJd9wcY7-qQVXWCdcOurlPiIm8iCSs",
  authDomain: "megan-2-c7c38.firebaseapp.com",
  projectId: "megan-2-c7c38",
  storageBucket: "megan-2-c7c38.firebasestorage.app",
  messagingSenderId: "920378247452",
  appId: "1:920378247452:web:d65baea9bf2d814fbe12d9",
  measurementId: "G-LN3L6ZY18M"
};

/* =====================================
   INITIALIZE FIREBASE
===================================== */

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: "select_account"
});

/* =====================================
   SETTINGS
===================================== */

// Redirect after successful registration/login
const REDIRECT_URL =
  "https://sites.google.com/view/megancanon/home";

// Set up persistent login
await setPersistence(auth, browserLocalPersistence);

/* =====================================
   HTML ELEMENTS
===================================== */

const signupForm = document.getElementById("signupForm");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const confirmPasswordInput =
  document.getElementById("confirmPassword");

const signupBtn = document.getElementById("signupBtn");
const googleBtn = document.getElementById("googleBtn");
const message = document.getElementById("message");
const loginLink = document.getElementById("loginLink");
const heading = document.querySelector(".heading h2");
const headingText = document.querySelector(".heading p");

let isLoginMode = false;

/* =====================================
   MESSAGE HANDLER
===================================== */

function showMessage(text, type = "error") {
  message.textContent = text;
  message.className = `message ${type}`;
}

function clearMessage() {
  message.textContent = "";
  message.className = "message";
}

/* =====================================
   LOADING HANDLER
===================================== */

function setLoading(button, loading, originalText) {
  button.disabled = loading;
  button.textContent = loading ? "PLEASE WAIT..." : originalText;
}

/* =====================================
   FIREBASE ERROR HANDLER
===================================== */

function getErrorMessage(error) {
  switch (error.code) {

    case "auth/email-already-in-use":
      return "This email is already registered. Please sign in.";

    case "auth/invalid-email":
      return "Please enter a valid email address.";

    case "auth/weak-password":
      return "Your password must contain at least 6 characters.";

    case "auth/user-not-found":
    case "auth/invalid-credential":
    case "auth/wrong-password":
      return "Incorrect email or password. Please try again.";

    case "auth/popup-closed-by-user":
      return "Google sign-in was cancelled.";

    case "auth/popup-blocked":
      return "Your browser blocked the Google sign-in popup.";

    case "auth/network-request-failed":
      return "Network error. Please check your internet connection.";

    case "auth/unauthorized-domain":
      return "This website domain is not authorized in Firebase.";

    default:
      console.error("Firebase error:", error);
      return "Something went wrong. Please try again.";
  }
}

/* =====================================
   REDIRECT HANDLER
===================================== */

function redirectUser() {
  showMessage("Authentication successful! Redirecting...", "success");

  setTimeout(() => {
    window.location.replace(REDIRECT_URL);
  }, 900);
}

/* =====================================
   EMAIL SIGN UP / SIGN IN
===================================== */

signupForm.addEventListener("submit", async (event) => {

  event.preventDefault();
  clearMessage();

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const confirmPassword = confirmPasswordInput.value;

  if (!isLoginMode && password !== confirmPassword) {
    showMessage("Passwords do not match.");
    return;
  }

  if (!isLoginMode && !name) {
    showMessage("Please enter your full name.");
    return;
  }

  setLoading(
    signupBtn,
    true,
    isLoginMode ? "SIGN IN" : "CREATE ACCOUNT"
  );

  try {

    if (isLoginMode) {

      // EXISTING USER LOGIN
      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

    } else {

      // CREATE NEW ACCOUNT
      const userCredential =
        await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );

      // Save user's display name
      await updateProfile(userCredential.user, {
        displayName: name
      });

    }

    redirectUser();

  } catch (error) {

    showMessage(getErrorMessage(error));

    setLoading(
      signupBtn,
      false,
      isLoginMode ? "SIGN IN" : "CREATE ACCOUNT"
    );

  }

});

/* =====================================
   GOOGLE SIGN IN
===================================== */

googleBtn.addEventListener("click", async () => {

  clearMessage();

  setLoading(googleBtn, true, "Sign up with Google");

  try {

    // Google authentication
    await signInWithPopup(auth, googleProvider);

    // Redirect after successful Google authentication
    redirectUser();

  } catch (error) {

    showMessage(getErrorMessage(error));

    setLoading(
      googleBtn,
      false,
      "Sign up with Google"
    );

  }

});

/* =====================================
   SWITCH SIGN UP / SIGN IN
===================================== */

loginLink.addEventListener("click", (event) => {

  event.preventDefault();

  isLoginMode = !isLoginMode;

  clearMessage();

  if (isLoginMode) {

    heading.textContent = "Welcome Back";
    headingText.textContent =
      "Sign in to continue your fashion journey.";

    nameInput.parentElement.style.display = "none";
    confirmPasswordInput.parentElement.style.display = "none";

    passwordInput.setAttribute("autocomplete", "current-password");

    signupBtn.textContent = "SIGN IN";
    loginLink.textContent = "Create Account";

  } else {

    heading.textContent = "Create Your Account";
    headingText.textContent =
      "Join us and discover your own expression of style.";

    nameInput.parentElement.style.display = "block";
    confirmPasswordInput.parentElement.style.display = "block";

    passwordInput.setAttribute("autocomplete", "new-password");

    signupBtn.textContent = "CREATE ACCOUNT";
    loginLink.textContent = "Sign In";

  }

});
