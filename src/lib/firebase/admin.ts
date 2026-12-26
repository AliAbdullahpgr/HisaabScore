import "server-only";

import { initializeApp, getApps, cert, App } from "firebase-admin/app";
import { getFirestore, Firestore } from "firebase-admin/firestore";
import { getAuth, Auth } from "firebase-admin/auth";

let adminApp: App | undefined;
let adminDb: Firestore | undefined;
let adminAuth: Auth | undefined;

function usingEmulators(): boolean {
  return Boolean(
    process.env.FIRESTORE_EMULATOR_HOST ||
      process.env.FIREBASE_AUTH_EMULATOR_HOST ||
      process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === "true"
  );
}

function ensureEmulatorHosts() {
  if (process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR !== "true") {
    return;
  }
  if (!process.env.FIRESTORE_EMULATOR_HOST) {
    process.env.FIRESTORE_EMULATOR_HOST = "127.0.0.1:8080";
  }
  if (!process.env.FIREBASE_AUTH_EMULATOR_HOST) {
    process.env.FIREBASE_AUTH_EMULATOR_HOST = "127.0.0.1:9099";
  }
}

function initializeAdminApp() {
  if (adminApp && adminDb && adminAuth) {
    return { adminApp, adminDb, adminAuth };
  }

  ensureEmulatorHosts();

  const existingApps = getApps();
  if (
    existingApps.length > 0 &&
    existingApps.some((app) => app.name === "[DEFAULT]")
  ) {
    adminApp = existingApps.find((app) => app.name === "[DEFAULT]")!;
    adminDb = getFirestore(adminApp);
    adminAuth = getAuth(adminApp);
    return { adminApp, adminDb, adminAuth };
  }

  const projectId =
    process.env.FIREBASE_PROJECT_ID ||
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||
    "hisaabscore";

  if (usingEmulators()) {
    adminApp = initializeApp({ projectId });
  } else if (
    process.env.FIREBASE_PROJECT_ID &&
    process.env.FIREBASE_CLIENT_EMAIL &&
    process.env.FIREBASE_PRIVATE_KEY
  ) {
    adminApp = initializeApp({
      credential: cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
      }),
    });
  } else {
    return { adminApp: undefined, adminDb: undefined, adminAuth: undefined };
  }

  adminDb = getFirestore(adminApp);
  adminAuth = getAuth(adminApp);

  return { adminApp, adminDb, adminAuth };
}

function requireAdminDb(): Firestore {
  const { adminDb: db } = initializeAdminApp();
  if (!db) {
    throw new Error("Firebase Admin is not configured");
  }
  return db;
}

function requireAdminAuth(): Auth {
  const { adminAuth: auth } = initializeAdminApp();
  if (!auth) {
    throw new Error("Firebase Admin is not configured");
  }
  return auth;
}

export { adminApp, adminDb, adminAuth, requireAdminDb, requireAdminAuth };
