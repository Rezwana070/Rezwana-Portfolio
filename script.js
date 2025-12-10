// script.js

// Import Firebase services from the CDN
import { firestore, storage } from './firebase.js'; // Assuming firebase.js exports firestore and storage
import { doc, onSnapshot } from 'https://www.gstatic.com/firebasejs/9.6.1/firebase-firestore.js';
import { ref, getDownloadURL } from 'https://www.gstatic.com/firebasejs/9.6.1/firebase-storage.js';

document.addEventListener('DOMContentLoaded', () => {
    // QR Code Generator is loaded from CDN in index.html
    new QRCode(document.getElementById("qrcode"), {
        text: "https://your-portfolio-link.netlify.app",
        width: 150,
        height: 150,
    });

    // Image Slider Logic
    let index = 0;
    setInterval(() => {
        index++;
        const slider = document.getElementById("slider");
        slider.style.transform = `translateX(-${index * 100}%)`;

        if (index >= 2) { // Assuming 3 images, so 0, 1, 2
            setTimeout(() => {
                slider.style.transition = "none";
                index = 0;
                slider.style.transform = "translateX(0)";
                // Re-enable transition after a short delay to avoid flickering
                setTimeout(() => slider.style.transition = "all 0.7s", 100);
            }, 700); // Duration of the CSS transition
        }
    }, 3000);

    // Firebase Firestore Real-time Listener for About Text and other data
    const portfolioDocRef = doc(firestore, "portfolio", "main");
    onSnapshot(portfolioDocRef, (docSnap) => {
        if (docSnap.exists()) {
            const data = docSnap.data();
            
            // Update About Text
            const aboutElement = document.getElementById('aboutText');
            if (aboutElement) {
                aboutElement.textContent = data.aboutText || 'Loading about text...';
            }

            // Update Profile Picture
            const profilePicElement = document.getElementById('profilePic');
            if (profilePicElement) {
                profilePicElement.src = data.profilePic || 'assets/profile-placeholder.jpg';
            }

            // Update other fields as needed
            // Example for name, tagline, etc.
            const nameElement = document.getElementById('name');
            if (nameElement) {
                nameElement.textContent = data.name || 'Your Name';
            }
            const taglineElement = document.getElementById('tagline');
            if (taglineElement) {
                taglineElement.textContent = data.tagline || 'Your Tagline';
            }

        } else {
            console.log("No 'main' document found in 'portfolio' collection. Displaying placeholders.");
        }
    }, (error) => {
        console.error("Error listening to portfolio document:", error);
    });
});
