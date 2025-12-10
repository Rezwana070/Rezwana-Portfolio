/**
 * =================================================================
 *  Admin Panel JavaScript
 * =================================================================
 *
 *  This script manages the admin panel, handling:
 *  1. User Authentication: Ensures only logged-in users can access the page.
 *  2. Data Loading: Fetches the current portfolio data from Firestore.
 *  3. UI Management: Handles adding/removing skills and projects.
 *  4. File Uploads: Manages uploading images and CVs to Firebase Storage.
 *  5. Data Saving: Collects all form data and saves it to Firestore.
 *
 *  -----------------------------------------------------------------
 *  IMPORTANT: FIREBASE SETUP
 *  -----------------------------------------------------------------
 *  1. Config: Make sure your `firebase.js` has the correct Firebase project configuration.
 *  2. Firestore Rules: For this to work, you need to set up Firestore security rules.
 *     Only authenticated users should be able to read and write to the 'portfolio' collection.
 *     Example Rules:
 *
 *     rules_version = '2';
 *     service cloud.firestore {
 *       match /databases/{database}/documents {
 *         match /portfolio/{docId} {
 *           allow read: if true; // Public can read
 *           allow write: if request.auth != null && request.auth.uid == '<ADMIN_UID>';
 *         }
 *       }
 *     }
 *
 *     For storage, you would have similar rules.
 *     service firebase.storage {
 *        match /b/{bucket}/o {
 *          match /{allPaths=**} {
 *             allow read: if true;
 *             allow write: if request.auth != null;
 *          }
 *        }
 *     }
 */

import { auth, getPortfolioDoc, updatePortfolioDoc, uploadFile } from './firebase.js';
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/9.6.1/firebase-auth.js"; // Keep this import for signOut and onAuthStateChanged

document.addEventListener('DOMContentLoaded', async () => {
    
    // Check authentication state
    onAuthStateChanged(auth, (user) => {
        if (!user) {
            // If the user is not logged in, redirect to the login page.
            window.location.href = 'login.html';
        }
    });

    const adminForm = document.getElementById('adminForm');
    if (!adminForm) return; // Stop if not on admin page (i.e., we are on login.html)

    // --- DOM Elements ---
    const logoutButton = document.getElementById('logoutButton');
    const saveAllBtn = document.getElementById('saveAllBtn');
    const successMessage = document.getElementById('successMessage');
    const errorMessage = document.getElementById('errorMessage');

    // --- Logout ---
    logoutButton.addEventListener('click', async () => {
        try {
            await signOut(auth);
            // Redirection handled by onAuthStateChanged
        } catch (error) {
            console.error("Logout Failed:", error);
            alert("Logout failed. Please try again.");
        }
    });

    // --- Load Data ---
    const loadData = async () => {
        const docSnap = await getPortfolioDoc();
        if (!docSnap.exists()) return;

        const data = docSnap.data();
        
        // Populate simple fields
        document.getElementById('name').value = data.name || '';
        document.getElementById('tagline').value = data.tagline || '';
        document.getElementById('aboutText').value = data.aboutText || '';
        document.getElementById('email').value = data.email || '';
        document.getElementById('linkedin').value = data.linkedin || '';
        document.getElementById('qrLink').value = data.qrLink || '';
        
        // Profile picture and CV link
        document.getElementById('profilePicPreview').src = data.profilePic || 'assets/profile-placeholder.jpg';
        if (data.cvUrl) {
            document.getElementById('currentCvLink').href = data.cvUrl;
            document.getElementById('currentCvLink').textContent = "View Current CV";
        }
        
        // Populate skills and projects
        (data.skills || []).forEach(addSkillTag);
        (data.projects || []).forEach(addProjectForm);
    };

    // --- Skills Management ---
    const skillList = document.getElementById('skillList');
    const addSkillBtn = document.getElementById('addSkillBtn');
    
    const addSkillTag = (skillText) => {
        const tag = document.createElement('div');
        tag.className = 'skill-tag flex items-center bg-gray-200 text-sm px-3 py-1 rounded-full';
        tag.innerHTML = `<span>${skillText}</span><button type="button" class="ml-2 font-bold text-red-500">&times;</button>`;
        tag.querySelector('button').addEventListener('click', () => tag.remove());
        skillList.appendChild(tag);
    };

    addSkillBtn.addEventListener('click', () => {
        const input = document.getElementById('newSkill');
        if (input.value.trim()) {
            addSkillTag(input.value.trim());
            input.value = '';
        }
    });

    // --- Project Management ---
    const projectRepeater = document.getElementById('projectRepeater');
    const addProjectBtn = document.getElementById('addProjectBtn');

    const addProjectForm = (project = {}) => {
        const form = document.createElement('div');
        form.className = 'project-item border p-4 rounded-md space-y-3';
        form.innerHTML = `
            <input type="text" class="w-full p-2 border rounded" placeholder="Project Title" value="${project.title || ''}">
            <textarea class="w-full p-2 border rounded" placeholder="Description">${project.description || ''}</textarea>
            <img src="${project.imageUrl || 'assets/profile-placeholder.jpg'}" class="w-24 h-24 object-cover rounded">
            <input type="file" class="project-image-file" accept="image/*">
            <input type="url" class="w-full p-2 border rounded" placeholder="Project Link" value="${project.url || ''}">
            <button type="button" class="remove-project bg-red-500 text-white px-3 py-1 rounded">Remove</button>
        `;
        form.querySelector('.remove-project').addEventListener('click', () => form.remove());
        projectRepeater.appendChild(form);
    };
    
    addProjectBtn.addEventListener('click', () => addProjectForm());

    // --- Save All Logic ---
    saveAllBtn.addEventListener('click', async (e) => {
        e.preventDefault();
        saveAllBtn.disabled = true;
        saveAllBtn.textContent = 'Saving...';
        successMessage.classList.add('hidden');
        errorMessage.classList.add('hidden');

        try {
            // --- File Uploads ---
            const profilePicFile = document.getElementById('profilePicFile').files[0];
            const cvFile = document.getElementById('cvFile').files[0];
            
            let profilePicUrl = document.getElementById('profilePicPreview').src;
            if (profilePicFile) {
                profilePicUrl = await uploadFile(profilePicFile, 'profile.jpg');
            }
            
            let cvUrl = document.getElementById('currentCvLink').href;
            if (cvFile) {
                if (cvFile.type !== 'application/pdf') {
                    throw new Error("CV must be a PDF file.");
                }
                cvUrl = await uploadFile(cvFile, `cv/${cvFile.name}`);
            }

            // --- Project Uploads and Data Gathering ---
            const projects = [];
            const projectItems = document.querySelectorAll('.project-item');
            for (const item of projectItems) {
                let imageUrl = item.querySelector('img').src;
                const projectImageFile = item.querySelector('.project-image-file').files[0];
                if (projectImageFile) {
                    const timestamp = Date.now();
                    imageUrl = await uploadFile(projectImageFile, `projects/${timestamp}-${projectImageFile.name}`);
                }
                projects.push({
                    title: item.querySelector('input[type="text"]').value,
                    description: item.querySelector('textarea').value,
                    imageUrl: imageUrl,
                    url: item.querySelector('input[type="url"]').value,
                });
            }

            // --- Consolidate All Data ---
            const finalData = {
                name: document.getElementById('name').value,
                tagline: document.getElementById('tagline').value,
                aboutText: document.getElementById('aboutText').value,
                email: document.getElementById('email').value,
                linkedin: document.getElementById('linkedin').value,
                qrLink: document.getElementById('qrLink').value,
                profilePic: profilePicUrl,
                cvUrl: cvUrl,
                skills: Array.from(document.querySelectorAll('.skill-tag span')).map(s => s.textContent),
                projects: projects,
            };

            await updatePortfolioDoc(finalData);

            successMessage.textContent = 'Portfolio updated successfully!';
            successMessage.classList.remove('hidden');

        } catch (error) {
            errorMessage.textContent = `An error occurred: ${error.message}`;
            errorMessage.classList.remove('hidden');
        } finally {
            saveAllBtn.disabled = false;
            saveAllBtn.textContent = 'Save All Changes';
        }
    });

    // --- Initial Data Load ---
    loadData();
});