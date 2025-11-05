// src/config/firebase.ts
import {
  initializeApp,
  cert,
  getApps,
  ServiceAccount,
} from "firebase-admin/app";
import config from "./config.js";

export const firebaseAdminInit = () => {
  if (!getApps().length) {
    const firebaseConfig: ServiceAccount = {
      projectId: config.firebase.project_id,
      privateKey: config.firebase.private_key,
      clientEmail: config.firebase.client_email,
    };

    initializeApp({
      credential: cert(firebaseConfig),
    });

    console.log("🔥 Firebase Admin initialized");
  }
};
