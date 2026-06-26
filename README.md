# LeadFlow - Lead Management & Email Tracking System

LeadFlow is a production-ready, highly responsive Lead Management and Email Tracking System built using **React (Vite)**, **Tailwind CSS**, and **Firebase Firestore**.

This application features a gorgeous user-facing Lead Capture Form (with full field validation and submission state handling) and a real-time admin Dashboard displaying lead metrics, email analytics, and a searchable lead database.

---

## Features

- 📝 **Lead Capture Form**: User-friendly form validating name, email, phone number, and requirements.
- 📊 **Interactive Admin Dashboard**: Quick-glance metrics for total leads, emails sent/opened, and click rates.
- ⚡ **Firestore Live Sync**: Utilizes real-time listeners (`onSnapshot`) to reflect new submissions on the dashboard instantly.
- ✉️ **EmailJS Autoresponder**: Automatically sends a personalized email notification to the user upon submission.
- 🌐 **Graceful Fallbacks**: Works out of the box in "Demo Mode" (saving leads to browser `localStorage` and logging emails to console) if credentials aren't configured yet.
- 📱 **Responsive Design**: Designed with modern mobile-first Tailwind styling, featuring glassmorphism and gradient accents.

---

## Getting Started

### 1. Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (v18+ recommended).

### 2. Installation
Clone or download the codebase, navigate to the directory, and install dependencies:
```bash
npm install
```

### 3. Environment Configuration
Create a `.env` file in the root of the project (you can copy the provided `.env.example`):
```bash
cp .env.example .env
```
Fill in the configuration details as explained below.

---

## Third-Party Integrations Setup

### A. Firebase Firestore Setup
1. Go to the [Firebase Console](https://console.firebase.google.com/).
2. Click **Add Project** and follow the steps.
3. In the project dashboard, click on the **Web icon (</>)** to register a web app. Copy the credentials.
4. Open the left sidebar, click **Build > Firestore Database**, and click **Create Database**.
5. Select a location and start in **Test Mode** (or configure production rules to allow write/read access).
6. Create a collection named `leads`.
7. Paste your Firebase credentials into the `.env` file:
   ```env
   VITE_FIREBASE_API_KEY=your_api_key_here
   VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain_here
   VITE_FIREBASE_PROJECT_ID=your_project_id_here
   VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket_here
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id_here
   VITE_FIREBASE_APP_ID=your_app_id_here
   ```

### B. EmailJS Setup (Optional Autoresponder)
If you want to send automated, personalized confirmation emails upon form submission:
1. Register/Login at [EmailJS](https://www.emailjs.com/).
2. In the **Email Services** tab, click **Add New Service** (e.g., Gmail, Outlook) and connect your email account. Note your **Service ID**.
3. In the **Email Templates** tab, click **Create New Template**.
4. Set up the template content using the variables below:
   ```text
   Hi {{name}},

   Thank you for contacting us.

   We received your requirement:
   "{{requirement}}"

   Our team will contact you shortly.

   Regards,
   Team
   ```
5. Save the template and note the **Template ID**.
6. Go to **Account** or **Developer** settings to copy your **Public Key**.
7. Paste these credentials into the `.env` file:
   ```env
   VITE_EMAILJS_SERVICE_ID=your_service_id_here
   VITE_EMAILJS_TEMPLATE_ID=your_template_id_here
   VITE_EMAILJS_PUBLIC_KEY=your_public_key_here
   ```

*Note: If these environment variables are left blank, the application will default to Demo Mode, logging the simulated email template parameters in your browser's dev console.*

---

## Local Development

Start the Vite development server locally:
```bash
npm run dev
```
Open your browser and navigate to the printed URL (typically `http://localhost:5173`).

---

## Production Build & Vercel Deployment

### Build Locally
To verify the build compiles correctly:
```bash
npm run build
```

### Deploying on Vercel
1. Push your code to a Git repository (GitHub, GitLab, or Bitbucket).
2. Go to the [Vercel Dashboard](https://vercel.com/) and click **Add New > Project**.
3. Import your project repository.
4. Expand the **Environment Variables** section and add all the keys from your `.env` file:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
   - `VITE_EMAILJS_SERVICE_ID` (Optional)
   - `VITE_EMAILJS_TEMPLATE_ID` (Optional)
   - `VITE_EMAILJS_PUBLIC_KEY` (Optional)
5. Click **Deploy**. Vercel will automatically build the static assets and host the application.
