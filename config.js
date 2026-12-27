/**
 * NEXITECINEMA - MAIN CONFIGURATION
 */
window.NEXITE_CONFIG = {
  APP_NAME: "Nexitecinema",
  APP_TAGLINE: "Stream & Download HD Movies",
  LOGO_URL: "",
  TELEGRAM_URL: "https://t.me/mahipalparihar",
  INSTAGRAM_URL: "https://instagram.com/nexiteofficial",
  CONTACT_EMAIL: "support@nexitecinema.in",

  // 1. Free TMDB v3 API Key (for daily automatic movie updates): https://www.themoviedb.org/settings/api
  TMDB_API_KEY: "",
  TMDB_REGION: "IN",
  TMDB_LANGUAGE: "en-US",

  // 2. Firebase Web App Config (for real cloud Login & Admin sync)
  FIREBASE: {
    apiKey: "",
    authDomain: "",
    projectId: "",
    storageBucket: "",
    messagingSenderId: "",
    appId: ""
  },

  // 3. Admin Panel Access (admin.html)
  ADMIN_EMAILS: [
    "admin@nexitecinema.in"
  ],
  ADMIN_PIN: "2026"
};

window.NEXITE_CATALOG = [
  {
    id: "nx-sintel",
    tmdbId: "45745",
    title: "Sintel",
    year: "2026",
    rating: "8.6",
    duration: "15 min",
    language: "English • Hindi Sub",
    category: "Action",
    genres: ["Action", "Fantasy", "Animation"],
    featured: true,
    poster: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8f/Sintel_poster.jpg/500px-Sintel_poster.jpg",
    backdrop: "https://upload.wikimedia.org/wikipedia/commons/thumb/3/3c/Sintel_movie_still.jpg/1280px-Sintel_movie_still.jpg",
    overview: "A lone warrior embarks on a perilous quest across frozen peaks and ancient temples to rescue a young dragon she once cared for.",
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
    rating: "8.3",
    duration: "12 min",
    language: "English",
    category: "Sci-Fi",
    genres: ["Sci-Fi", "Action", "Thriller"],
    featured: true,
    poster: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/53/Tears_of_Steel_poster.jpg/500px-Tears_of_Steel_poster.jpg",
    backdrop: "https://upload.wikimedia.org/wikipedia/commons/thumb/6/63/Tears_of_Steel_still.jpg/1280px-Tears_of_Steel_still.jpg",
    overview: "In a dystopian future Amsterdam, a squad of warriors and scientists attempt to recreate a pivotal moment from the past to stop rogue machines.",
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
    rating: "8.0",
    duration: "10 min",
    language: "Dual Audio",
    category: "Comedy",
    genres: ["Comedy", "Animation", "Family"],
    featured: true,
    poster: "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Big_buck_bunny_poster_big.jpg/500px-Big_buck_bunny_poster_big.jpg",
    backdrop: "https://upload.wikimedia.org/wikipedia/commons/thumb/7/70/Big.Buck.Bunny.-.Opening.Screen.png/1280px-Big.Buck.Bunny.-.Opening.Screen.png",
    overview: "When three mischievous forest rodents push a gentle giant rabbit too far, he hatches an unforgettable series of comic traps.",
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
    rating: "7.8",
    duration: "11 min",
    language: "English",
    category: "Thriller",
    genres: ["Sci-Fi", "Thriller", "Animation"],
    featured: false,
    poster: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Elephants_Dream_s5_both.jpg/500px-Elephants_Dream_s5_both.jpg",
    backdrop: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Elephants_Dream_s5_both.jpg/1280px-Elephants_Dream_s5_both.jpg",
    overview: "Two travellers explore an infinite, surreal mechanical world where perception and reality collide at every turn.",
    streamUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
    trailerKey: "TLkA0RELQ1g",
    downloads: {
      "480p": { url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4", size: "88 MB" },
      "720p": { url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4", size: "165 MB" },
      "1080p": { url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4", size: "340 MB" }
    }
  },
  {
    id: "nx-subaru-outback",
    tmdbId: "",
    title: "Highway Drift: Street Pursuit",
    year: "2026",
    rating: "8.1",
    duration: "10 min",
    language: "Hindi • English",
    category: "Action",
    genres: ["Action", "Thriller"],
    featured: false,
    poster: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=500&q=80",
    backdrop: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?auto=format&fit=crop&w=1280&q=80",
    overview: "High-speed mountain roads and precision night driving come together in this adrenaline-packed automotive showcase in crisp HD.",
    streamUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4",
    trailerKey: "",
    downloads: {
      "480p": { url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4", size: "48 MB" },
      "720p": { url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4", size: "96 MB" },
      "1080p": { url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4", size: "180 MB" }
    }
  },
  {
    id: "nx-volkswagen-gt",
    tmdbId: "",
    title: "Midnight Velocity",
    year: "2026",
    rating: "7.9",
    duration: "10 min",
    language: "English",
    category: "Action",
    genres: ["Action", "Crime"],
    featured: false,
    poster: "https://images.unsplash.com/photo-1542282088-fe8426682b8f?auto=format&fit=crop&w=500&q=80",
    backdrop: "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=1280&q=80",
    overview: "Follow an underground driver navigating neon-lit highways and razor-sharp corners in a full-throttle racing short.",
    streamUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4",
    trailerKey: "",
    downloads: {
      "480p": { url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4", size: "45 MB" },
      "720p": { url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4", size: "92 MB" },
      "1080p": { url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/VolkswagenGTIReview.mp4", size: "172 MB" }
    }
  }
];
