// Replace the following with your Firebase project configuration.
// You can find this in Firebase Console → Project Settings → Your apps (Web).
// Example:
// const firebaseConfig = {
//   apiKey: "AIza...",
//   authDomain: "your-project.firebaseapp.com",
//   projectId: "your-project",
//   storageBucket: "your-project.appspot.com",
//   messagingSenderId: "1234567890",
//   appId: "1:1234567890:web:abcdef",
// };
// Then save this file.

const firebaseConfig = {
  apiKey: "AIzaSyB7m6VmN6kwh5NT6mtfFUnwIgXDCr3-1jA",
  authDomain: "dhun-gi-7b235.firebaseapp.com",
  projectId: "dhun-gi-7b235",
  storageBucket: "dhun-gi-7b235.firebasestorage.app",
  messagingSenderId: "865758139563",
  appId: "1:865758139563:web:d33d60c28b049fe36553ee",
  measurementId: "G-P2RLW3YBGG"
};

if(!firebaseConfig || !firebaseConfig.apiKey){
  console.warn('firebase-config.js: Please paste your Firebase config into firebaseConfig object.');
}
