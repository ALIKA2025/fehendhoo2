# Fehendhoo 2.0 — Firebase-enabled Web Starter

This web app is a starter for **Fehendhoo 2.0** — a community portal with Google Sign-In, shared feed, voting, complaints, openings, finance, and rules stored in **Firebase Firestore**.

## Files
- `index.html` — main UI
- `style.css` — styling
- `firebase-config.js` — **IMPORTANT**: paste your Firebase config here
- `app-firebase.js` — app logic (auth + Firestore)
- `README.md` — this file
- `.gitignore`

## Setup (step-by-step from your phone)
1. Create a Firebase project:
   - Open **Firebase Console** → **Add project** → give it a name.
2. Enable Firestore:
   - In Firebase Console → **Build** → **Firestore Database** → Create database (start in test mode for now).
3. Enable Authentication:
   - In Firebase Console → **Build** → **Authentication** → **Sign-in method** → enable **Google** provider.
4. Register a Web app:
   - In Project Settings → **Apps** → Add app → choose **</> Web** → give it a nickname (e.g., fehendhoo-web).
   - Firebase will show you a config object. Copy that object and paste it into `firebase-config.js` replacing the placeholder.
5. (Optional) Deploy:
   - Upload files to a GitHub repo and enable **GitHub Pages** (Settings → Pages) to serve the app.
   - Or host on any static host.

## Firestore structure (collections)
- `threads` — documents with fields: title, content, category, created (ms), authorUid, authorName, up, down
- `complaints` — title, text, created, authorUid, authorName
- `openings` — title, date, details (optional)
- `finance` — year, item, amount
- `rules` — id, title, text

## Important security notes
- When testing, you can start Firestore in **test mode**, but before going live set up security rules to restrict writes to authenticated users and implement moderation flows.
- Example starter rule (replace project-specific details in console):
  ```
  rules_version = '2';
  service cloud.firestore {
    match /databases/{database}/documents {
      match /{document=**} {
        allow read: if true;
        allow write: if request.auth != null;
      }
    }
  }
  ```

## Next steps I can do for you
- Add moderation UI (approve/reject posts).
- Add resident verification (require ID number) before allowing posts.
- Add export/import and export printable financial reports.
