const fallbackConfig = {
  projectId: "hisaabscore",
  appId: "1:818345881555:web:1b789186f60222ea7c0926",
  apiKey: "AIzaSyCv5g4d29uFslxt3ddsNZbuHKIDQM4x88o",
  authDomain: "hisaabscore.firebaseapp.com",
  measurementId: "",
  messagingSenderId: "818345881555",
  storageBucket: "hisaabscore.appspot.com",
};

export const firebaseConfig = {
  projectId:
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || fallbackConfig.projectId,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || fallbackConfig.appId,
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || fallbackConfig.apiKey,
  authDomain:
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || fallbackConfig.authDomain,
  measurementId: fallbackConfig.measurementId,
  messagingSenderId:
    process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ||
    fallbackConfig.messagingSenderId,
  storageBucket:
    process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ||
    fallbackConfig.storageBucket,
};
