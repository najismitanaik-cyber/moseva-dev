// src/config.js
export const DEV_API_URL = 'http://localhost:5000/api/v1'; // Change to http://10.0.2.2:5000/api/v1 for Android Emulator
export const PROD_API_URL = 'https://moseva-backend-98662134377.us-central1.run.app/api/v1';
export const API_URL = typeof __DEV__ !== 'undefined' && __DEV__ ? DEV_API_URL : PROD_API_URL;
