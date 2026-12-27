/**
 * NEXITECINEMA - CONFIGURATION
 * Apni Firebase keys, Admin UID aur TMDB key niche paste karein.
 */
window.NEXITE_CONFIG = {
  APP_NAME: "Nexitecinema",
  APP_TAGLINE: "Stream & Download Licensed HD Cinema",
  TELEGRAM_URL: "https://t.me/mahipalparihar",
  INSTAGRAM_URL: "https://instagram.com/nexiteofficial",
  CONTACT_EMAIL: "support@nexitecinema.in",

  // 1. TMDB v3 API Key (Daily trending metadata ke liye - optional)
  TMDB_API_KEY: "00495216b43e792bb46b7287294feb51",
  TMDB_REGION: "IN",
  TMDB_LANGUAGE: "en-US",
  
  // YouTube Data API v3 Key (Free Official Full Hindi & South Movies ke liye)
  YOUTUBE_API_KEY: "AIzaSyA3kdD6LXXRCayaqEN6a33h-277Ii78YBU",
  YOUTUBE_CHANNELS: [
    { name: "Goldmines", id: "UCyoXW-Dse7fURq30EWl_CUA", tag: "South" },
    { name: "Shemaroo Movies", id: "UCBOmfqgTZi7yDp4-3Lr_3lA", tag: "Hindi" },
    { name: "Rajshri", id: "UCEKWXRsfUHkan-D_ljU8Asw", tag: "Hindi" }
  ],
  
  // 2. Firebase Web App Config (Required: Login, Watchlist, Movies & Requests)
  FIREBASE: {
    apiKey: "AIzaSyCJdFHq5nBkPnD-TT2TPpP7q-dBdtgC_zM",
    authDomain: "nexitecinema.firebaseapp.com",
    projectId: "nexitecinema",
    storageBucket: "nexitecinema.firebasestorage.app",
    messagingSenderId: "688328586179",
    appId: "1:688328586179:web:6df04554b41634092a8376"
  },

  // 3. Admin UID (Firebase Console -> Authentication -> Users se apna Google UID copy karein)
  // Note: Asli security Firestore Rules mein verify hoti hai; ye sirf UI button dikhane ke liye hai.
  ADMIN_UIDS: [
    "cgTJvyZ8G0eLeEdnHh1ajwRiq3i1"
  ]
};
