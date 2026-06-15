// src/config/firebase.js
const admin = require('firebase-admin');

const projectId = process.env.FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_PRIVATE_KEY;

let initialized = false;

if (!projectId || !clientEmail || !privateKey) {
  console.error(
    '\n=======================================================\n' +
    'CRITICAL ERROR: Missing Firebase Admin SDK Credentials.\n' +
    'Please set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, \n' +
    'and FIREBASE_PRIVATE_KEY in backend/.env to enable Google Login.\n' +
    '=======================================================\n'
  );
  process.exit(1); // Force server to crash so missing config is obvious
}

try {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId,
      clientEmail,
      privateKey: privateKey.replace(/\\n/g, '\n'),
    }),
  });
  initialized = true;
  console.log('Firebase Admin SDK initialized successfully.');
} catch (err) {
  console.error('Firebase Admin SDK initialization error:', err);
}

module.exports = { admin, isInitialized: () => initialized };
