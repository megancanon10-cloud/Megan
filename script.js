```javascript
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
  setPersistence,
  browserLocalPersistence
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

/* =====================================
   FIREBASE CONFIGURATION
===================================== */

const firebaseConfig = {
  apiKey: "AIzaSyA_qdVCtlAkMmM01qUCrGjDnP2zcSUcqQA",
  authDomain: "megan-49976.firebaseapp.com",
  projectId: "megan-49976",
  storageBucket: "megan-49976.firebasestorage.app",
  messagingSenderId: "940921706994",
  appId: "1:940921706994:web:fe631391c78f8418fe336b"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account"
});

/* =====================================
   WEBSITE REDIRECT
===================================== */

const REDIRECT_URL =
  "https://sites.google.com/view/megancanon/home";

/* =====================================
   HTML ELEMENTS
===================================== */

const authForm = document.getElementById("authForm");

const signupTab = document.getElementById("signupTab");
const signinTab = document.getElementById("signinTab");

const formTitle = document.getElementById("formTitle");
const formSubtitle = document.getElementById("formSubtitle");

const nameField = document.getElementById("nameField");
const confirmField = document.getElementById("confirmField");

const fullName = document.getElementById("fullName");
const email = document.getElementById("email");
const password = document.getElementById("password");
const confirmPassword = document.getElementById("confirmPassword");

const submitBtn = document.getElementById("submitBtn");
const googleBtn = document.getElementById("googleBtn");
const message = document.getElementById("message");

let currentMode = "signup";
let isProcessing = false;

/* =====================================
   MESSAGES
===================================== */

function showMessage(text, type = "error") {
  message.textContent = text;
  message.className = `message show ${type}`;
}

function clearMessage() {
  message.textContent = "";
  message.className = "message";
}

/* =====================================
   LOADING STATE
===================================== */

function setLoading(loading) {
  isProcessing = loading;

  submitBtn.disabled = loading;
  googleBtn.disabled = loading;
  signupTab.disabled = loading;
  signinTab.disabled = loading;

  if (loading) {
    submitBtn.textContent = "PLEASE WAIT...";
    googleBtn.textContent = "Please wait...";
  } else {
    submitBtn.textContent =
      currentMode === "signup" ? "CREATE ACCOUNT" : "SIGN IN";

    googleBtn.innerHTML = `
      <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="">
      Continue with Google
    `;
  }
}

/* =====================================
   REDIRECT FUNCTION
===================================== */

function redirectUser() {
  window.location.replace(REDIRECT_URL);
}

/* =====================================
   SWITCH SIGN UP / SIGN IN
===================================== */

function switchMode(mode) {
  if (isProcessing) return;

  currentMode = mode;
  clearMessage();

  const isSignup = mode === "signup";

  signupTab.classList.toggle("active", isSignup);
  signinTab.classList.toggle("active", !isSignup);

  nameField.classList.toggle("hidden", !isSignup);
  confirmField.classList.toggle("hidden", !isSignup);

  fullName.required = isSignup;
  confirmPassword.required = isSignup;

  password.autocomplete = isSignup
    ? "new-password"
    : "current-password";

  formTitle.textContent = isSignup
    ? "Create an account"
    : "Welcome back";

  formSubtitle.textContent = isSignup
    ? "Join Maisoné and discover your signature style."
    : "Sign in to continue your Maisoné experience.";

  submitBtn.textContent = isSignup
    ? "CREATE ACCOUNT"
    : "SIGN IN";

  authForm.reset();
}

signupTab.addEventListener("click", () => switchMode("signup"));
signinTab.addEventListener("click", () => switchMode("signin"));

/* =====================================
   SHOW / HIDE PASSWORD
===================================== */

document.querySelectorAll(".toggle-password").forEach(button => {
  button.addEventListener("click", () => {
    const target = document.getElementById(button.dataset.target);

    if (!target) return;

    const show = target.type === "password";

    target.type = show ? "text" : "password";
    button.textContent = show ? "HIDE" : "SHOW";
  });
});

/* =====================================
   FIREBASE ERROR MESSAGES
===================================== */

function getFriendlyError(code) {
  const errors = {
    "auth/email-already-in-use":
      "An account already exists with this email. Please sign in.",

    "auth/invalid-email":
      "Please enter a valid email address.",

    "auth/weak-password":
      "Your password must contain at least 6 characters.",

    "auth/user-not-found":
      "No account was found with this email.",

    "auth/wrong-password":
      "Incorrect password. Please try again.",

    "auth/invalid-credential":
      "Your email or password is incorrect.",

    "auth/popup-closed-by-user":
      "Google sign-in was cancelled.",

    "auth/popup-blocked":
      "Your browser blocked the Google sign-in popup.",

    "auth/unauthorized-domain":
      "This domain is not authorized in Firebase Authentication.",

    "auth/network-request-failed":
      "Please check your internet connection.",

    "auth/too-many-requests":
      "Too many attempts. Please try again later."
  };

  return errors[code] || "Something went wrong. Please try again.";
}

/* =====================================
   EMAIL SIGN UP AND SIGN IN
===================================== */

authForm.addEventListener("submit", async event => {
  event.preventDefault();

  if (isProcessing) return;

  clearMessage();

  const userEmail = email.value.trim();
  const userPassword = password.value;
  const userName = fullName.value.trim();
  const confirmValue = confirmPassword.value;

  if (!userEmail || !userPassword) {
    showMessage("Please complete the required fields.");
    return;
  }

  if (currentMode === "signup") {
    if (!userName) {
      showMessage("Please enter your full name.");
      fullName.focus();
      return;
    }

    if (userPassword.length < 6) {
      showMessage("Password must contain at least 6 characters.");
      password.focus();
      return;
    }

    if (userPassword !== confirmValue) {
      showMessage("Your passwords do not match.");
      confirmPassword.focus();
      return;
    }
  }

  try {
    setLoading(true);

    if (currentMode === "signup") {

      // CREATE ACCOUNT
      const credential = await createUserWithEmailAndPassword(
        auth,
        userEmail,
        userPassword
      );

      // SAVE USER NAME
      await updateProfile(credential.user, {
        displayName: userName
      });

      showMessage(
        "Your account has been created successfully! Redirecting...",
        "success"
      );

    } else {

      // SIGN IN
      await signInWithEmailAndPassword(
        auth,
        userEmail,
        userPassword
      );

      showMessage(
        "Welcome back to Maisoné! Redirecting...",
        "success"
      );
    }

    // REDIRECT AFTER SUCCESSFUL AUTHENTICATION
    redirectUser();

  } catch (error) {
    console.error("Email authentication error:", error);

    showMessage(getFriendlyError(error.code));
    setLoading(false);
  }
});

/* =====================================
   GOOGLE SIGN IN
===================================== */

googleBtn.addEventListener("click", async () => {
  if (isProcessing) return;

  clearMessage();

  try {
    setLoading(true);

    // GOOGLE AUTHENTICATION
    await signInWithPopup(auth, googleProvider);

    showMessage(
      "Google authentication successful! Redirecting...",
      "success"
    );

    // REDIRECT AFTER GOOGLE LOGIN
    redirectUser();

  } catch (error) {
    console.error("Google authentication error:", error);

    showMessage(getFriendlyError(error.code));
    setLoading(false);
  }
});

/* =====================================
   INITIALIZE FIREBASE SESSION
===================================== */

async function initializeAuthentication() {
  try {
    await setPersistence(auth, browserLocalPersistence);
  } catch (error) {
    console.error("Firebase session error:", error);
    showMessage("Unable to initialize your login session.");
  }
}

initializeAuthentication();
```
