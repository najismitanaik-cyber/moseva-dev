// src/config/firebase.js
const admin = require('firebase-admin');

const projectId = process.env.FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
const privateKey = process.env.FIREBASE_PRIVATE_KEY;

let initialized = false;

try {
  if (projectId && clientEmail && privateKey) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId,
        clientEmail,
        privateKey: privateKey.replace(/\\n/g, '\n'),
      }),
    });
    initialized = true;
    console.log('Firebase Admin SDK initialized successfully.');
  } else {
    // Fallback mode for testing/local environment if variables are not yet defined
    admin.initializeApp({
      projectId: projectId || 'moseva-dev-firebase-mock',
    });
    console.log('Firebase Admin SDK initialized in fallback/mock mode.');
  }
} catch (err) {
  console.error('Firebase Admin SDK initialization error:', err);
}

module.exports = { admin, isInitialized: () => initialized };
