/**
 * ============================================================
 * NEXITECINEMA - MAIN CONFIGURATION FILE (SIRF YEHI EDIT KAREIN)
 * ============================================================
 * Niche diye gaye fields mein apni keys paste karein:
 * 1. TMDB_API_KEY  -> Free key yahan se lein: https://www.themoviedb.org/settings/api
 * 2. FIREBASE      -> Firebase Console -> Project Settings -> Your Apps -> Web App Config
 * 3. ADMIN_EMAILS  -> Apna Gmail dalein jisse aap Admin Panel (admin.html) kholenge
 * 4. ADMIN_PIN     -> Quick backup PIN (agar Firebase setup nahi kiya ho)
 */

window.NEXITE_CONFIG = {
  // 1. APP BRANDING
  APP_NAME: "Nexitecinema",
  APP_TAGLINE: "Daily New Movies • Watch Online & Download HD",
  LOGO_URL: "",
  ANNOUNCEMENT_TEXT: "Daily new trending movies auto-update hoti hain! Watchlist aur 1-tap HD download ab live hai.",
  TELEGRAM_URL: "https://t.me/mahipalparihar",
  INSTAGRAM_URL: "https://instagram.com/nexiteofficial",
  CONTACT_EMAIL: "support@nexitecinema.in",

  // 2. TMDB API KEY (Daily Automatic New Movies ke liye)
  // Apni TMDB v3 API Key quotes ke andar paste karein (e.g. "a1b2c3d4e5...")
  TMDB_API_KEY: "",
  TMDB_REGION: "IN",
  TMDB_LANGUAGE: "en-US",

  // 3. FIREBASE CONFIGURATION (Real Login + Cloud Movies + Admin Sync ke liye)
  // Firebase Console se copy karke yahan paste karein:
  FIREBASE: {
    apiKey: "AIzaSyCJdFHq5nBkPnD-TT2TPpP7q-dBdtgC_zM",
    authDomain: "http://nexitecinema.firebaseapp.com",
    projectId: "nexitecinema",
    storageBucket: "http://nexitecinema.firebasestorage.app",
    messagingSenderId: "688328586179",
    appId: "1:688328586179:web:6df04554b41634092a8376"
  },

  // 4. ADMIN ACCESS SETTINGS
  // Yahan apna Gmail dalein (small letters mein) jo admin.html access kar sake
  ADMIN_EMAILS: [
    "pariharmahipal02@gmail.com"
  ],
  // Local/Fallback Admin PIN (Jab tak Firebase setup na ho, is PIN se admin panel test kar sakte hain)
  ADMIN_PIN: "Mahipal@2008"
};

/**
 * Built-in Starter Movies (Open-Source / Public Domain Full Playable & Downloadable Movies)
 * Ye isliye hain taki bina API key dale bhi aapka app turant 100% play aur download karke dikhaye.
 * Admin Panel se aap inhe edit/delete kar sakte hain aur nayi movies jod sakte hain.
 */
window.NEXITE_STARTER_MOVIES = [
  {
    id: "nx-sintel",
    tmdbId: "45745",
    title: "Sintel",
    year: "2026",
    rating: "8.4",
    duration: "15 min",
    language: "English / Hindi Sub",
    category: "Action",
    genres: ["Action", "Fantasy", "Animation"],
    featured: true,
    poster: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/Sintel_poster.jpg/500px-Sintel_poster.jpg",
    backdrop: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/Sintel_movie_still.jpg/1280px-Sintel_movie_still.jpg",
    overview: "Ek akeli yodha Sintel ek khatarnak safar par nikalti hai apne khoye hue baby dragon Scales ko dhundhne ke liye. High-action cinematic short feature jo online stream aur full HD download ke liye ready hai.",
    streamUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4",
    trailerKey: "eRsGyueVLvQ",
    downloads: {
      "480p": { url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4", size: "120 MB" },
      "720p": { url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4", size: "245 MB" },
      "1080p": { url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4", size: "480 MB" }
    }
  },
  {
    id: "nx-tears-of-steel",
    tmdbId: "130392",
    title: "Tears of Steel",
    year: "2026",
    rating: "8.1",
    duration: "12 min",
    language: "English",
    category: "Sci-Fi",
    genres: ["Sci-Fi", "Action", "Thriller"],
    featured: true,
    poster: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Tears_of_Steel_poster.jpg/500px-Tears_of_Steel_poster.jpg",
    backdrop: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/63/Tears_of_Steel_still.jpg/1280px-Tears_of_Steel_still.jpg",
    overview: "Future Amsterdam mein warriors aur scientists ki ek team ek purane crucial event ko recreate karti hai taki duniya ko destructive robots se bachaya ja sake.",
    streamUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
    trailerKey: "R6MlUcmOul8",
    downloads: {
      "480p": { url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4", size: "110 MB" },
      "720p": { url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4", size: "215 MB" },
      "1080p": { url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4", size: "420 MB" }
    }
  },
  {
    id: "nx-big-buck-bunny",
    tmdbId: "10378",
    title: "Big Buck Bunny",
    year: "2025",
    rating: "7.9",
    duration: "10 min",
    language: "Hindi / English",
    category: "Comedy",
    genres: ["Comedy", "Animation", "Family"],
    featured: true,
    poster: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Big_buck_bunny_poster_big.jpg/500px-Big_buck_bunny_poster_big.jpg",
    backdrop: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/70/Big.Buck.Bunny.-.Opening.Screen.png/1280px-Big.Buck.Bunny.-.Opening.Screen.png",
    overview: "Ek masoom aur giant rabbit jab teen shararti jungle rodents se pareshan ho jata hai, toh woh unhe sabak sikhane ke liye ek hilarious masterplan banata hai.",
    streamUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    trailerKey: "aqz-KE-bpKQ",
    downloads: {
      "480p": { url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4", size: "95 MB" },
      "720p": { url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4", size: "158 MB" },
      "1080p": { url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4", size: "310 MB" }
    }
  },
  {
    id: "nx-elephants-dream",
    tmdbId: "14552",
    title: "Elephants Dream",
    year: "2025",
    rating: "7.6",
    duration: "11 min",
    language: "English",
    category: "Thriller",
    genres: ["Sci-Fi", "Thriller", "Animation"],
    featured: false,
    poster: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Elephants_Dream_s5_both.jpg/500px-Elephants_Dream_s5_both.jpg",
    backdrop: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Elephants_Dream_s5_both.jpg/1280px-Elephants_Dream_s5_both.jpg",
    overview: "Proog aur Emo ek ajeeb aur giant mechanical world ke andar explore karte hain jahan reality aur imagination ke beech ki line khatam hone lagti hai.",
    streamUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
    trailerKey: "TLkA0RELQ1g",
    downloads: {
      "480p": { url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4", size: "88 MB" },
      "720p": { url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4", size: "165 MB" },
      "1080p": { url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4", size: "340 MB" }
    }
  }
];
