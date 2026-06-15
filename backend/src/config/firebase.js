// src/config/firebase.js

const { initializeApp, cert, getApps } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');

const projectId = process.env.FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_PRIVATE_KEY;

let initialized = false;
let auth = null;

if (!projectId || !clientEmail || !privateKey) {
  console.error(
    '\n=======================================================\n' +
    'CRITICAL ERROR: Missing Firebase Admin SDK Credentials.\n' +
    'Please set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL,\n' +
    'and FIREBASE_PRIVATE_KEY in backend/.env\n' +
    '=======================================================\n'
  );

  process.exit(1);
}

try {
  let app;

  if (getApps().length === 0) {
    app = initializeApp({
      credential: cert({
        projectId,
        clientEmail,
        privateKey: privateKey.replace(/\\n/g, '\n'),
      }),
    });
  } else {
    app = getApps()[0];
  }

  auth = getAuth(app);

  initialized = true;

  console.log('✅ Firebase Admin SDK initialized successfully');
} catch (err) {
  console.error('Firebase Admin SDK initialization error:', err);
}

module.exports = {
  auth,
  isInitialized: () => initialized,
};