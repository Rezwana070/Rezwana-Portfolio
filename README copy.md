# Rezwana's Portfolio - A Dynamic Portfolio with Firebase

This project is a modern, responsive, and dynamic portfolio website built with HTML, Tailwind CSS, and vanilla JavaScript. It uses Firebase for backend services, including authentication, a real-time database (Firestore), and file storage. The admin panel allows for easy content management without touching the code.

## Features

-   **Modern & Responsive Design**: Clean UI built with Tailwind CSS.
-   **Dynamic Content**: Portfolio content is loaded from Firestore.
-   **Admin Panel**: A secure admin panel to manage all content, including profile information, skills, projects, CV, and images.
-   **Firebase Integration**: Uses Firebase for Auth, Firestore, and Storage.
-   **Dark/Light Mode**: Theme can be toggled by the user.
-   **Easy Deployment**: Ready to be deployed on services like Netlify.

---

## Step-by-Step Setup Guide

Follow these steps to get your own version of this portfolio running.

### 1. Create a Firebase Project

First, you need a Firebase project to act as the backend.

1.  Go to the [Firebase Console](https://console.firebase.google.com/).
2.  Click **"Add project"** and give it a name (e.g., "my-portfolio").
3.  Once the project is created, navigate to the project dashboard.
4.  On the dashboard, click the web icon (`</>`) to add a web app to your project.
5.  Register the app with a nickname. You don't need to set up Firebase Hosting at this stage.

### 2. Enable Firebase Services

You need to enable Authentication, Firestore, and Storage.

-   **Authentication**:
    1.  In the Firebase Console, go to **Authentication** (in the left-hand menu).
    2.  Click the **"Get started"** button.
    3.  Under the **"Sign-in method"** tab, select **"Email/Password"** and enable it.

-   **Firestore Database**:
    1.  Go to **Firestore Database**.
    2.  Click **"Create database"**.
    3.  Choose to start in **"Production mode"**. You will update the security rules later.
    4.  Select a location for your database.

-   **Storage**:
    1.  Go to **Storage**.
    2.  Click **"Get started"**.
    3.  Follow the prompts to set up your storage bucket, using the default security rules for now.

### 3. Configure Firestore and Security Rules (Admin Write Access)

You need a `portfolio` collection with a `main` document for the data. The admin panel can create this for you, but you must set the security rules first.

1.  In Firestore, go to the **"Rules"** tab.
2.  Paste the following rules. This allows anyone to read the portfolio, but only a specific authenticated admin user can write to it.

    ```
    rules_version = '2';
    service cloud.firestore {
      match /databases/{database}/documents {
        // Allow public read access to portfolio data
        match /portfolio/main {
          allow read: if true;
          // IMPORTANT: Replace '<ADMIN_UID>' with the actual User ID (UID) of your admin user.
          // You can find the UID in the Firebase Console under Authentication -> Users.
          allow write: if request.auth != null && request.auth.uid == '<ADMIN_UID>';
        }
      }
    }
    ```
3.  **How to get your `<ADMIN_UID>`:**
    -   Go to the [Firebase Console](https://console.firebase.google.com/).
    -   Navigate to **Authentication** from the left menu.
    -   Go to the **"Users"** tab.
    -   Find the email of your admin user. The **User UID** is listed next to it. Copy this UID and paste it into the Firestore rule above.
4.  Click **"Publish"**.

### 4. Configure Storage Security Rules

Similarly, update your Storage rules to allow public reads (so images can be seen) but only authenticated writes.

1. In Storage, go to the **"Rules"** tab.
2. Paste the following rules:

    ```
    rules_version = '2';
    service firebase.storage {
      match /b/{bucket}/o {
        match /{allPaths=**} {
            // Allow public read access
            allow read: if true; 
            // Allow writes only if the user is authenticated
            allow write: if request.auth != null;
        }
      }
    }
    ```
3. Click **"Publish"**.

### 5. Get and Add Your `firebaseConfig`

Now, connect your local project to your Firebase project.

1.  In the Firebase Console, go to **Project Settings** (click the gear icon).
2.  In the **"General"** tab, scroll down to the "Your apps" section.
3.  You'll see your web app. Click on **"Config"** to view your `firebaseConfig` object.
4.  Copy this entire object.
5.  In your local project, open the `firebase.js` file and **paste your config object** into the `firebaseConfig` constant, replacing the placeholder values.

### 6. Create Your Admin User

To log into the admin panel, you need a user account.

1.  In the Firebase Console, go to **Authentication**.
2.  Go to the **"Users"** tab and click **"Add user"**.
3.  Enter your email and a secure password. This will be your login for the admin panel.

### 7. Run the Project Locally

To see the website on your local machine, you need to serve the files through a web server due to JavaScript module usage.

1.  If you have [Visual Studio Code](https://code.visualstudio.com/), install the **"Live Server"** extension.
    -   Right-click on `index.html` and choose **"Open with Live Server"**.
2.  Alternatively, you can use any simple static server. If you have Node.js installed:
    -   Open your terminal in the project directory.
    -   Run `npx http-server`.
    -   Open your browser to the URL it provides (usually `http://localhost:8080`).

### 8. Test the Admin Flow

1.  Navigate to `login.html` (e.g., `http://localhost:8080/login.html`).
2.  Log in with the admin credentials you created in Step 6.
3.  You should be redirected to `admin.html`.
4.  Try uploading a profile picture, adding a skill, and creating a project.
5.  Click **"Save All Changes"**. The page should show a success message.
6.  Navigate back to `index.html`. You should see all your new content loaded!

---

## Deployment



This project is a static site that can be deployed to any modern static hosting provider. Here are instructions for two popular options: Netlify and Vercel.



### Option 1: Deploying to Netlify



Netlify is an excellent choice for deploying static sites.



1.  **Push your Project to GitHub**:

    -   Create a new repository on [GitHub](https://github.com/).

    -   Initialize a git repository in your local project folder (`git init`).

    -   Add, commit, and push your code to the GitHub repository.



2.  **Create a Site on Netlify**:

    -   Sign up for a [Netlify](https://www.netlify.com/) account.

    -   From your dashboard, click **"Add new site" -> "Import an existing project"**.

    -   Connect to GitHub and authorize Netlify.

    -   Select the repository for your portfolio.



3.  **Configure Build Settings**:

    -   **Build command**: Leave this blank, as there is no build step for this project.

    -   **Publish directory**: Leave this as the root of your project (or wherever your `index.html` is).

    -   Click **"Deploy site"**. Netlify will now build and deploy your site.



4.  **Add Your Live URL to Firebase**:

    - For security, go to your Firebase project's **Authentication -> Settings -> Authorized domains** and add your new Netlify URL (e.g., `your-site-name.netlify.app`).



### Option 2: Deploying to Vercel (Optional)



Vercel is another excellent platform for static site deployment.



1.  **Push your Project to GitHub**:

    -   Follow the same steps as for Netlify to get your project onto GitHub.



2.  **Create a Site on Vercel**:

    -   Sign up for a [Vercel](https://vercel.com/) account.

    -   From your dashboard, click **"Add New... -> Project"**.

    -   Import your project from the GitHub repository.



3.  **Configure Project**:

    -   Vercel will automatically detect that this is a static site with no framework.

    -   You don't need to change any build settings. Just click **"Deploy"**.



4.  **Add Your Live URL to Firebase**:

    -   Just like with Netlify, add your new Vercel URL to your Firebase project's list of authorized domains.



---



## Troubleshooting



-   **CORS Errors**: If you see a CORS error in the browser console when fetching data, it's almost always a Firebase setup issue. Double-check that your domain is authorized in the Firebase Console under **Authentication -> Settings -> Authorized domains**. `localhost` is usually authorized by default for testing.



-   **Storage/Firestore Rule Errors**: If you get "permission denied" errors when uploading files or saving data, review your security rules in the Firebase Console (see Steps 3 and 4). Ensure authenticated users have write access.



-   **404 Not Found**: If you see 404 errors for your JavaScript or CSS files, make sure the paths in your HTML files are correct and that the files are in the right folders.
