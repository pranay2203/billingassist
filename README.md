# Billing Assistant

This is a modern, full-stack billing web application built with Next.js and Firebase. It is a web-based conversion of a traditional Java Swing desktop application, designed to be a fully functional, real-world project.

## Features

- **Secure Authentication**: Email & password login using Firebase Authentication.
- **Dynamic Inventory**: Product inventory managed in Firestore, fetched in real-time.
- **Shopping Cart**: Full cart functionality including adding, removing, and quantity validation.
- **Advanced Billing**: Complex discount logic for different customer types and special offers.
- **Bill Persistence**: All generated bills are saved securely to Firestore.
- **Modern UI/UX**: A clean, responsive, and aesthetically pleasing interface built with ShadCN UI and Tailwind CSS.
- **Server-Side Rendering**: Leverages Next.js for performance and SEO benefits.

## Tech Stack

- **Framework**: Next.js
- **Backend**: Firebase (Authentication, Firestore)
- **Styling**: Tailwind CSS
- **UI Components**: ShadCN UI
- **Deployment**: Firebase Hosting

## Firebase Setup

Before running the application, you need to set up a Firebase project.

1.  **Create a Firebase Project**: Go to the [Firebase Console](https://console.firebase.google.com/) and create a new project.
2.  **Enable Authentication**: In your new project, go to the "Authentication" section, click "Get Started", and enable the "Email/Password" sign-in provider.
3.  **Create Firestore Database**: Go to the "Firestore Database" section and create a new database. Start in **production mode**.
4.  **Get Firebase Config**: In your project settings, find your web app's Firebase configuration snippet. It will look like this:
    ```javascript
    const firebaseConfig = {
      apiKey: "AIza...",
      authDomain: "your-project-id.firebaseapp.com",
      projectId: "your-project-id",
      storageBucket: "your-project-id.appspot.com",
      messagingSenderId: "...",
      appId: "1:...",
      measurementId: "G-..."
    };
    ```
5.  **Configure Environment**: Copy the configuration object and paste it into the `src/lib/firebase.ts` file, replacing the placeholder.

## Firestore Setup

### 1. Security Rules

For the application to work correctly, you must update your Firestore security rules. Go to the "Firestore Database" -> "Rules" tab in the Firebase Console and paste the content from the `firestore.rules` file in this project.

### 2. Seeding Products

The application needs product data in the `products` collection. We have provided sample data and a script to help you seed your database.

To seed the data:
1.  Ensure you have `tsx` installed (`npm install -g tsx`).
2.  Run the seeding script from your terminal:
    ```bash
    npx tsx scripts/seed.ts
    ```
    This will populate your `products` collection with the initial data. You'll need to update `src/lib/firebase.ts` with your credentials before running the script.

## Running Locally

1.  **Install Dependencies**:
    ```bash
    npm install
    ```
2.  **Run the Development Server**:
    ```bash
    npm run dev
    ```
    The application will be available at `http://localhost:9002`.

## User Credentials

To log in, you must first create a user in the Firebase Authentication console. Or you can implement a sign-up feature.

For a quick start, go to the "Authentication" -> "Users" tab in your Firebase Console and add a new user with an email and password. You can then use these credentials to log in to the application.

## Deployment

This Next.js application is configured for deployment to Firebase Hosting.

1.  **Install Firebase CLI**:
    ```bash
    npm install -g firebase-tools
    ```
2.  **Login to Firebase**:
    ```bash
    firebase login
    ```
3.  **Configure Project**: Open the `.firebaserc` file and replace `<YOUR_FIREBASE_PROJECT_ID>` with your actual Firebase project ID.

4.  **Deploy**:
    ```bash
    firebase deploy --only hosting
    ```
This command will build the Next.js application and deploy it to Firebase Hosting, automatically setting up the necessary cloud functions for server-side rendering.
