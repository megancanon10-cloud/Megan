```javascript
import { initializeApp } from
"https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile,
  onAuthStateChanged,
  setPersistence,
  browserLocalPersistence
} from
"https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";


/* FIREBASE CONFIG */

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

const provider = new GoogleAuthProvider();
provider.setCustomParameters({
  prompt: "select_account"
});


/* REDIRECT URL */

// Replace with your actual Google Sites landing page URL.

const REDIRECT_URL = "HOME_PAGE_URL";


/* ELEMENTS */

const form = document.getElementById("authForm");
const signupTab = document.getElementById("signupTab");
const signinTab = document.getElementById("signinTab");

const title = document.getElementById("formTitle");
const subtitle = document.getElementById("formSubtitle");

const nameField = document.getElementById("nameField");
const confirmField = document.getElementById("confirmField");

const fullName = document.getElementById("fullName");
const email = document.getElementById("email");
const password = document.getElementById("password");
const confirmPassword = document.getElementById("confirmPassword");

const submitBtn = document.getElementById("submitBtn");
const googleBtn = document.getElementById("googleBtn");
const message = document.getElementById("message");

let mode = "signup";
let busy = false;


/* PERSISTENCE */

await setPersistence(auth, browserLocalPersistence);


/* AUTH STATE */

onAuthStateChanged(auth, user => {
  if (user && !busy) {
    window.location.replace(REDIRECT_URL);
  }
});


/* MODE SWITCH */

function switchMode(nextMode) {
  mode = nextMode;
  clearMessage();

  const signup = mode === "signup";

  signupTab.classList.toggle("active", signup);
  signinTab.classList.toggle("active", !signup);

  nameField.classList.toggle("hidden", !signup);
  confirmField.classList.toggle("hidden", !signup);

  fullName.required = signup;
  confirmPassword.required = signup;

  password.autocomplete = signup
    ? "new-password"
    : "current-password";

  title.textContent = signup
    ? "Create your account"
    : "Welcome back";

  subtitle.textContent = signup
    ? "Join Maisoné and discover a more personal way to style."
    : "Sign in to continue your Maisoné experience.";

  submitBtn.textContent = signup
    ? "CREATE ACCOUNT"
    : "SIGN IN";
}

signupTab.addEventListener("click", () => switchMode("signup"));
signinTab.addEventListener("click", () => switchMode("signin"));


/* PASSWORD VISIBILITY */

document.querySelectorAll(".toggle").forEach(button => {
  button.addEventListener("click", () => {
    const input = document.getElementById(button.dataset.target);
    const visible = input.type === "password";

    input.type = visible ? "text" : "password";
    button.textContent = visible ? "HIDE" : "SHOW";
  });
});


/* MESSAGES */

function showMessage(text, type = "error") {
  message.textContent = text;
  message.className = `message ${type}`;
}

function clearMessage() {
  message.textContent = "";
  message.className = "message";
}


/* LOADING */

function setLoading(loading, text) {
  submitBtn.disabled = loading;
  googleBtn.disabled = loading;

  if (loading) {
    submitBtn.textContent = text || "PLEASE WAIT...";
  } else {
    submitBtn.textContent =
      mode === "signup" ? "CREATE ACCOUNT" : "SIGN IN";
  }
}


/* ERROR HANDLING */

function getErrorMessage(error) {
  const errors = {
    "auth/email-already-in-use":
      "This email already has an account. Please sign in instead.",

    "auth/invalid-email":
      "Please enter a valid email address.",

    "auth/weak-password":
      "Your password must contain at least 6 characters.",

    "auth/user-not-found":
      "No account was found with this email.",

    "auth/invalid-credential":
      "Incorrect email or password.",

    "auth/wrong-password":
      "Incorrect password. Please try again.",

    "auth/popup-closed-by-user":
      "Google sign-in was cancelled.",

    "auth/popup-blocked":
      "Your browser blocked the Google popup. Allow popups and try again.",

    "auth/unauthorized-domain":
      "This domain is not authorized in Firebase.",

    "auth/network-request-failed":
      "Network error. Check your internet connection.",

    "auth/too-many-requests":
      "Too many attempts. Please try again later.",

    "auth/operation-not-allowed":
      "This sign-in method is not enabled in Firebase.",

    "auth/account-exists-with-different-credential":
      "An account already exists with this email using another sign-in method."
  };

  return errors[error.code] || "Something went wrong. Please try again.";
}


/* EMAIL AUTHENTICATION */

form.addEventListener("submit", async event => {
  event.preventDefault();

  if (busy) return;

  clearMessage();

  const userEmail = email.value.trim();
  const userPassword = password.value;

  busy = true;
  setLoading(true);

  try {
    if (mode === "signup") {
      const name = fullName.value.trim();

      if (!name) {
        throw new Error("Please enter your full name.");
      }

      if (userPassword.length < 6) {
        throw new Error("Password must contain at least 6 characters.");
      }

      if (userPassword !== confirmPassword.value) {
        throw new Error("Your passwords do not match.");
      }

      const credential = await createUserWithEmailAndPassword(
        auth,
        userEmail,
        userPassword
      );

      await updateProfile(credential.user, {
        displayName: name
      });

      showMessage(
        "Account created successfully! Redirecting...",
        "success"
      );

    } else {
      await signInWithEmailAndPassword(
        auth,
        userEmail,
        userPassword
      );

      showMessage(
        "Welcome back! Redirecting...",
        "success"
      );
    }

    window.location.replace(REDIRECT_URL);

  } catch (error) {
    busy = false;

    const customError =
      error.message.startsWith("Please") ||
      error.message.startsWith("Password") ||
      error.message.startsWith("Your passwords");

    showMessage(
      customError ? error.message : getErrorMessage(error),
      "error"
    );

    setLoading(false);
  }
});


/* GOOGLE AUTHENTICATION */

googleBtn.addEventListener("click", async () => {
  if (busy) return;

  clearMessage();
  busy = true;

  setLoading(true, "CONNECTING TO GOOGLE...");

  try {
    await signInWithPopup(auth, provider);

    showMessage(
      "Google sign-in successful! Redirecting...",
      "success"
    );

    window.location.replace(REDIRECT_URL);

  } catch (error) {
    busy = false;

    showMessage(getErrorMessage(error), "error");
    setLoading(false);
  }
});
```
