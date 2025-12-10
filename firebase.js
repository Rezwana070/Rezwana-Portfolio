// --- Firebase Configuration and Initialization ---

// Modular/functional imports for Firebase v9+
import { initializeApp } from 'https://www.gstatic.com/firebasejs/9.6.1/firebase-app.js';
import { getAuth, signInWithEmailAndPassword } from 'https://www.gstatic.com/firebasejs/9.6.1/firebase-auth.js';
import { getFirestore, doc, getDoc, setDoc } from 'https://www.gstatic.com/firebasejs/9.6.1/firebase-firestore.js';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'https://www.gstatic.com/firebasejs/9.6.1/firebase-storage.js';


/**
 * ------------------------------------------------------------------
 * TODO: REPLACE WITH YOUR FIREBASE CONFIG
 * ------------------------------------------------------------------
 * Paste your Firebase project's configuration object here.
 * You can find this in your Firebase project settings under "General".
 */
export const firebaseConfig = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: ""
};

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Export Firebase services directly
export const auth = getAuth(app);
export const firestore = getFirestore(app);
export const storage = getStorage(app);

/**
 * Global login function for login.html
 */
window.login = async () => {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
        await signInWithEmailAndPassword(auth, email, password);
        window.location.href = 'admin.html'; // Redirect to admin panel on successful login
    } catch (error) {
        let msg = "Login Failed: ";
        if (error.code === 'auth/user-not-found') {
            msg += "No user found with this email.";
        } else if (error.code === 'auth/wrong-password') {
            msg += "Incorrect password.";
        } else {
            msg += error.message;
        }
        alert(msg);
    }
};

/**
 * ------------------------------------------------------------------
 * Helper Functions (assuming firestore and storage are initialized)
 * ------------------------------------------------------------------
 */

/**
 * Retrieves the main portfolio document from Firestore.
 * @returns {Promise<DocumentSnapshot>} A promise that resolves to the document snapshot.
 */
export async function getPortfolioDoc() {
    if (!firestore) {
        throw new Error("Firestore is not initialized.");
    }
    const portfolioDocRef = doc(firestore, 'portfolio', 'main');
    return await getDoc(portfolioDocRef);
}

/**
 * Updates the main portfolio document in Firestore.
 * @param {object} data - The data object to write to the document.
 * @returns {Promise<void>} A promise that resolves when the write is complete.
 */
export async function updatePortfolioDoc(data) {
    if (!firestore) {
        throw new Error("Firestore is not initialized.");
    }
    const portfolioDocRef = doc(firestore, 'portfolio', 'main');
    return await setDoc(portfolioDocRef, data, { merge: true }); // Use merge to avoid overwriting all fields
}

/**
 * Uploads a file to Firebase Storage and returns its public URL.
 * @param {File} file - The file object to upload.
 * @param {string} path - The path in Firebase Storage where the file should be saved (e.g., 'images/profile.jpg').
 * @returns {Promise<string>} A promise that resolves to the public download URL of the file.
 */
export async function uploadFile(file, path) {
    if (!storage) {
        throw new Error("Firebase Storage is not initialized.");
    }
    const storageRef = ref(storage, path);
    await uploadBytes(storageRef, file);
    return await getDownloadURL(storageRef);
}