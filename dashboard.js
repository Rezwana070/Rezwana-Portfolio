// dashboard.js

import { auth, getPortfolioDoc, updatePortfolioDoc, uploadFile } from './firebase.js';
import { onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/9.6.1/firebase-auth.js';

let currentPortfolioData = {};

document.addEventListener('DOMContentLoaded', async () => {
    // Check authentication state
    onAuthStateChanged(auth, (user) => {
        if (!user) {
            // If the user is not logged in, redirect to the login page.
            window.location.href = 'login.html';
        } else {
            // User is logged in, load data
            loadDashboardData();
        }
    });
});

const loadDashboardData = async () => {
    try {
        const docSnap = await getPortfolioDoc();
        if (docSnap.exists()) {
            currentPortfolioData = docSnap.data();
            document.getElementById('aboutText').value = currentPortfolioData.aboutText || '';
            // You might want to display current profile pic or CV link here too
        }
    } catch (error) {
        console.error("Error loading dashboard data:", error);
        alert("Error loading data.");
    }
};

window.saveAbout = async () => {
    const aboutText = document.getElementById('aboutText').value;
    try {
        await updatePortfolioDoc({ aboutText: aboutText });
        alert("About section updated successfully!");
    } catch (error) {
        console.error("Error saving about text:", error);
        alert("Error saving about text.");
    }
};

window.uploadPhoto = async () => {
    const profileImgInput = document.getElementById('profileImg');
    const file = profileImgInput.files[0];
    if (!file) {
        alert("Please select an image to upload.");
        return;
    }

    try {
        const imageUrl = await uploadFile(file, 'profile/profile.jpg');
        await updatePortfolioDoc({ profilePic: imageUrl });
        alert("Profile picture uploaded successfully!");
    } catch (error) {
        console.error("Error uploading profile picture:", error);
        alert("Error uploading profile picture.");
    }
};

window.uploadCV = async () => {
    const cvFileInput = document.getElementById('cvFile');
    const file = cvFileInput.files[0];
    if (!file) {
        alert("Please select a CV file to upload.");
        return;
    }

    if (file.type !== 'application/pdf') {
        alert("Please upload a PDF file for your CV.");
        return;
    }

    try {
        const cvUrl = await uploadFile(file, 'cv/resume.pdf');
        await updatePortfolioDoc({ cvUrl: cvUrl });
        alert("CV uploaded successfully!");
    } catch (error) {
        console.error("Error uploading CV:", error);
        alert("Error uploading CV.");
    }
};
