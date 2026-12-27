/**
 * NEXITECINEMA - CORE FRONTEND ENGINE
 * Features:
 * - Automatic Daily TMDB Sync (Trending, Hindi/India, Now Playing) with Date-Stamped Cache
 * - Firebase Firestore Cloud Sync (Admin-added full movies + Branding + Movie Requests)
 * - Smart Merge: Admin Watch/Download links auto-attach to matching TMDB daily movies!
 * - Multi-Source Video Player (MP4, HLS .m3u8, Embed iframe, Official YouTube Trailer)
 * - Direct Multi-Quality Downloader (480p / 720p / 1080p) + Download History
 * - Watchlist, Search, User Auth (Firebase + Instant Local Fallback), PWA Install
 */

(function () {
  const CFG = window.NEXITE_CONFIG || {};
  const TMDB_BASE = "https://api.themoviedb.org/3";
  const TMDB_IMG_W500 = "https://image.tmdb.org/t/p/w500";
  const TMDB_IMG_ORIG = "https://image.tmdb.org/t/p/w1280";

  const LS_CUSTOM_MOVIES = "nx_custom_movies_v2";
  const LS_SETTINGS = "nx_site_settings_v2";
  const LS_WATCHLIST = "nx_watchlist_v2";
  const LS_DOWNLOADS = "nx_downloads_v2";
  const LS_REQUESTS = "nx_requests_v2";
  const LS_TMDB_CACHE = "nx_tmdb_daily_cache_v2";
  const LS_LOCAL_USER = "nx_local_user_v2";

  const GENRE_MAP = {
    28: "Action", 12: "Adventure", 16: "Animation", 35: "Comedy",
    80: "Crime", 18: "Drama", 14: "Fantasy", 27: "Horror",
    10749: "Romance", 878: "Sci-Fi", 53: "Thriller", 10751: "Family"
  };

  let db = null;
  let auth = null;
  let firebaseReady = false;
  let currentUser = null;
  let hlsInstance = null;
  let deferredPrompt = null;

  let customMovies = [];
  let tmdbTrending = [];
  let tmdbHindi = [];
  let tmdbNowPlaying = [];
  let heroSlides = [];
  let heroIndex = 0;
  let heroTimer = null;
  let activeCategory = "all";
  let currentModalMovie = null;

  // ----------------------
  // 1. INITIALIZATION
  // ----------------------
  document.addEventListener("DOMContentLoaded", async () => {
    initFirebaseIfConfigured();
    applyBranding(loadLocalSettings());
    setupEventListeners();
    registerServiceWorker();
    renderSkeletons();

    // Load starter + local/cloud movies & branding
    await loadCloudSettings();
    await loadCustomMovies();
    await loadDailyTmdbFeeds(false);

    renderHero();
    renderAllSections();
    restoreAuthState();
    updateProfileStats();
  });

  function initFirebaseIfConfigured() {
    try {
      const fb = CFG.FIREBASE;
      if (fb && fb.apiKey && fb.projectId && window.firebase) {
        if (!firebase.apps.length) {
          firebase.initializeApp(fb);
        }
        db = firebase.firestore();
        auth = firebase.auth();
        firebaseReady = true;
      }
    } catch (e) {
      console.warn("Firebase init skipped (Demo Mode):", e);
      firebaseReady = false;
    }
  }

  function loadLocalSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(LS_SETTINGS) || "{}");
      return Object.assign({}, CFG, saved);
    } catch {
      return CFG;
    }
  }

  async function loadCloudSettings() {
    if (!firebaseReady) return;
    try {
      const doc = await db.collection("settings").doc("branding").get();
      if (doc.exists) {
        const merged = Object.assign({}, CFG, doc.data());
        localStorage.setItem(LS_SETTINGS, JSON.stringify(doc.data()));
        applyBranding(merged);
      }
    } catch (e) {
      console.warn("Settings fetch fallback:", e.message);
    }
  }

  function applyBranding(s) {
    const appName = s.APP_NAME || "Nexitecinema";
    document.title = appName + " — Watch Online & Download HD Movies";
    const logo = s.LOGO_URL || "assets/logo.svg";
    const siteLogo = document.getElementById("siteLogoImg");
    const footerLogo = document.getElementById("footerLogoImg");
    if (siteLogo) siteLogo.src = logo;
    if (footerLogo) footerLogo.src = logo;

    const ann = document.getElementById("announcementText");
    if (ann && s.ANNOUNCEMENT_TEXT) ann.textContent = s.ANNOUNCEMENT_TEXT;

    const fBrand = document.getElementById("footerBrandText");
    if (fBrand) fBrand.textContent = appName;

    const fTg = document.getElementById("footerTelegram");
    if (fTg && s.TELEGRAM_URL) fTg.href = s.TELEGRAM_URL;

    const fIg = document.getElementById("footerInstagram");
    if (fIg && s.INSTAGRAM_URL) fIg.href = s.INSTAGRAM_URL;
  }

  // ----------------------
  // 2. LOAD CUSTOM & STARTER MOVIES
  // ----------------------
  async function loadCustomMovies() {
    let localList = [];
    try {
      localList = JSON.parse(localStorage.getItem(LS_CUSTOM_MOVIES) || "[]");
    } catch {
      localList = [];
    }

    if (firebaseReady) {
      try {
        const snap = await db.collection("movies").orderBy("createdAt", "desc").get();
        const cloudMovies = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        if (cloudMovies.length > 0) {
          customMovies = cloudMovies;
          localStorage.setItem(LS_CUSTOM_MOVIES, JSON.stringify(cloudMovies));
          return;
        }
      } catch (e) {
        console.warn("Firestore movies read fallback:", e.message);
      }
    }

    if (localList.length > 0) {
      customMovies = localList;
    } else {
      customMovies = (window.NEXITE_STARTER_MOVIES || []).map(m => ({ ...m }));
    }
  }

  // ----------------------
  // 3. AUTOMATIC DAILY TMDB ENGINE
  // ----------------------
  function getTodayStamp() {
    const now = new Date();
    return now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
  }

  async function loadDailyTmdbFeeds(forceRefresh) {
    const today = getTodayStamp();
    const apiKey = (CFG.TMDB_API_KEY || "").trim();
    const statusEl = document.getElementById("dailySyncStatus");

    if (!apiKey) {
      if (statusEl) {
        statusEl.innerHTML = `Starter Mode • <strong>Add TMDB API Key in config.js</strong> for Daily Auto-Feed`;
      }
      tmdbTrending = [];
      tmdbHindi = [];
      tmdbNowPlaying = [];
      return;
    }

    // Check daily cache first (auto-refreshes every new calendar day!)
    if (!forceRefresh) {
      try {
        const cached = JSON.parse(localStorage.getItem(LS_TMDB_CACHE) || "null");
        if (cached && cached.date === today && cached.trending && cached.trending.length > 0) {
          tmdbTrending = mergeWithCustomLinks(cached.trending);
          tmdbHindi = mergeWithCustomLinks(cached.hindi || []);
          tmdbNowPlaying = mergeWithCustomLinks(cached.nowPlaying || []);
          if (statusEl) {
            statusEl.innerHTML = `Daily Auto-Sync Active • Updated <strong>${today}</strong>`;
          }
          return;
        }
      } catch {}
    }

    try {
      const region = CFG.TMDB_REGION || "IN";
      const lang = CFG.TMDB_LANGUAGE || "en-US";
      const [trendRes, hindiRes, nowRes] = await Promise.all([
        fetch(`${TMDB_BASE}/trending/movie/day?api_key=${apiKey}&language=${lang}`),
        fetch(`${TMDB_BASE}/discover/movie?api_key=${apiKey}&with_original_language=hi&sort_by=popularity.desc&region=${region}`),
        fetch(`${TMDB_BASE}/movie/now_playing?api_key=${apiKey}&language=${lang}&region=${region}`)
      ]);

      const [trendJson, hindiJson, nowJson] = await Promise.all([
        trendRes.json(), hindiRes.json(), nowRes.json()
      ]);

      const normTrend = (trendJson.results || []).slice(0, 12).map(normalizeTmdbMovie);
      const normHindi = (hindiJson.results || []).slice(0, 12).map(m => normalizeTmdbMovie(m, "Hindi"));
      const normNow = (nowJson.results || []).slice(0, 12).map(normalizeTmdbMovie);

      localStorage.setItem(LS_TMDB_CACHE, JSON.stringify({
        date: today,
        trending: normTrend,
        hindi: normHindi,
        nowPlaying: normNow
      }));

      tmdbTrending = mergeWithCustomLinks(normTrend);
      tmdbHindi = mergeWithCustomLinks(normHindi);
      tmdbNowPlaying = mergeWithCustomLinks(normNow);

      if (statusEl) {
        statusEl.innerHTML = `Daily Auto-Sync Active • Freshly Synced <strong>${today}</strong>`;
      }
      if (forceRefresh) showToast("Today's fresh movies synced!", "success");
    } catch (err) {
      console.error("TMDB fetch failed:", err);
      if (statusEl) {
        statusEl.textContent = "TMDB Sync Error — Check API Key or Internet";
      }
    }
  }

  function normalizeTmdbMovie(m, forcedLang) {
    const genres = (m.genre_ids || []).map(id => GENRE_MAP[id]).filter(Boolean);
    const isHindi = forcedLang === "Hindi" || m.original_language === "hi";
    return {
      id: "tmdb-" + m.id,
      tmdbId: String(m.id),
      title: m.title || m.original_title || "Untitled",
      year: (m.release_date || "").slice(0, 4) || "2026",
      rating: m.vote_average ? Number(m.vote_average).toFixed(1) : "7.5",
      language: isHindi ? "Hindi" : (m.original_language || "EN").toUpperCase(),
      category: isHindi ? "Hindi" : (genres[0] || "Trending"),
      genres: isHindi ? ["Hindi", ...genres] : genres,
      poster: m.poster_path ? TMDB_IMG_W500 + m.poster_path : "assets/icon-512.png",
      backdrop: m.backdrop_path ? TMDB_IMG_ORIG + m.backdrop_path : (m.poster_path ? TMDB_IMG_W500 + m.poster_path : "assets/icon-512.png"),
      overview: m.overview || "Synopsis jald update kiya jayega.",
      streamUrl: "",
      trailerKey: "",
      downloads: {},
      source: "tmdb"
    };
  }

  function mergeWithCustomLinks(list) {
    return list.map(item => {
      const match = customMovies.find(c => c.tmdbId && String(c.tmdbId) === String(item.tmdbId));
      if (!match) return item;
      return {
        ...item,
        streamUrl: match.streamUrl || item.streamUrl,
        downloads: match.downloads || item.downloads,
        trailerKey: match.trailerKey || item.trailerKey,
        duration: match.duration || item.duration
      };
    });
  }

  window.forceDailyRefresh = async function () {
    showToast("Refreshing today's latest movies...");
    await loadCustomMovies();
    await loadDailyTmdbFeeds(true);
    renderHero();
    renderAllSections();
  };

  // ----------------------
  // 4. RENDERING UI
  // ----------------------
  function renderSkeletons() {
    const skel = Array(6).fill(`
      <div class="skeleton-card">
        <div class="skeleton-box" style="aspect-ratio:2/3;"></div>
        <div style="padding:10px;">
          <div class="skeleton-box" style="height:14px; border-radius:4px; margin-bottom:8px;"></div>
          <div class="skeleton-box" style="height:10px; width:60%; border-radius:4px;"></div>
        </div>
      </div>
    `).join("");
    ["downloadableGrid", "trendingGrid"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = skel;
    });
  }

  function renderHero() {
    const featuredCustom = customMovies.filter(m => m.featured);
    const pool = [...featuredCustom, ...tmdbTrending.slice(0, 4)];
    heroSlides = pool.length ? pool.slice(0, 5) : customMovies.slice(0, 3);
    if (!heroSlides.length) return;

    heroIndex = 0;
    updateHeroSlide(0);

    const dotsWrap = document.getElementById("heroDots");
    dotsWrap.innerHTML = heroSlides.map((_, idx) =>
      `<button class="hero-dot ${idx === 0 ? "active" : ""}" aria-label="Slide ${idx + 1}" onclick="goHeroSlide(${idx})"></button>`
    ).join("");

    if (heroTimer) clearInterval(heroTimer);
    heroTimer = setInterval(() => {
      heroIndex = (heroIndex + 1) % heroSlides.length;
      updateHeroSlide(heroIndex);
    }, 5500);
  }

  window.goHeroSlide = function (idx) {
    heroIndex = idx;
    updateHeroSlide(idx);
  };

  function updateHeroSlide(idx) {
    const m = heroSlides[idx];
    if (!m) return;
    document.getElementById("heroBackdrop").src = m.backdrop || m.poster;
    document.getElementById("heroTitle").textContent = m.title;
    document.getElementById("heroDesc").textContent = m.overview;
    const hasDownload = hasAnyDownload(m);
    document.getElementById("heroTag").textContent = hasDownload ? "FULL HD • WATCH & DOWNLOAD" : "DAILY TRENDING";
    document.getElementById("heroMeta").textContent = `★ ${m.rating} • ${m.year} • ${m.language}`;

    document.getElementById("heroWatchBtn").onclick = () => openMovieModal(m, true);
    document.getElementById("heroDownloadBtn").onclick = () => openMovieModal(m, false, true);

    document.querySelectorAll(".hero-dot").forEach((d, i) => {
      d.classList.toggle("active", i === idx);
    });
  }

  function hasAnyDownload(m) {
    if (!m || !m.downloads) return false;
    return Object.values(m.downloads).some(d => d && d.url);
  }

  function matchesCategory(m) {
    if (activeCategory === "all") return true;
    if (activeCategory === "downloadable") return hasAnyDownload(m) || Boolean(m.streamUrl);
    const hay = [m.category, m.language, ...(m.genres || [])].join(" ").toLowerCase();
    return hay.includes(activeCategory.toLowerCase());
  }

  function renderAllSections() {
    renderGrid("downloadableGrid", customMovies.filter(matchesCategory), "downloadableSection");
    renderGrid("trendingGrid", tmdbTrending.filter(matchesCategory), "trendingSection");
    renderGrid("hindiGrid", tmdbHindi.filter(matchesCategory), "hindiSection");
    renderGrid("nowPlayingGrid", tmdbNowPlaying.filter(matchesCategory), "nowPlayingSection");
  }

  function renderGrid(gridId, movies, sectionId) {
    const grid = document.getElementById(gridId);
    const section = sectionId ? document.getElementById(sectionId) : null;
    if (!grid) return;

    if (!movies || movies.length === 0) {
      if (section && sectionId !== "downloadableSection") {
        section.style.display = "none";
      } else {
        grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><h3>Is category mein abhi movies nahi hain</h3><p>Doosri category select karein ya Admin Panel se nayi movie add karein.</p></div>`;
      }
      return;
    }

    if (section) section.style.display = "block";
    grid.innerHTML = "";
    movies.forEach(movie => {
      grid.appendChild(createMovieCard(movie));
    });
  }

  function createMovieCard(m) {
    const card = document.createElement("article");
    card.className = "movie-card";
    const ready = hasAnyDownload(m) || Boolean(m.streamUrl);

    card.innerHTML = `
      <div class="poster-wrap">
        <img class="poster-img" src="${escapeAttr(m.poster)}" alt="${escapeAttr(m.title)}" loading="lazy" onerror="this.src='assets/icon-512.png'" />
        <div class="card-top-badges">
          <span class="rating-pill">★ ${escapeHtml(m.rating || "7.5")}</span>
          <span class="hd-pill ${ready ? "" : "trailer"}">${ready ? "HD Ready" : "Daily Feed"}</span>
        </div>
      </div>
      <div class="card-body">
        <h3 class="card-title" title="${escapeAttr(m.title)}">${escapeHtml(m.title)}</h3>
        <div class="card-meta">
          <span>${escapeHtml(m.year || "2026")}</span>
          <span>${escapeHtml((m.language || "HD").slice(0, 12))}</span>
        </div>
        <div class="card-actions">
          <button type="button" class="card-mini-btn watch">Play</button>
          <button type="button" class="card-mini-btn dl">Save</button>
        </div>
      </div>
    `;

    card.addEventListener("click", () => openMovieModal(m, false));
    card.querySelector(".watch").addEventListener("click", e => {
      e.stopPropagation();
      openMovieModal(m, true);
    });
    card.querySelector(".dl").addEventListener("click", e => {
      e.stopPropagation();
      openMovieModal(m, false, true);
    });

    return card;
  }

  // ----------------------
  // 5. MOVIE MODAL, VIDEO PLAYER & DOWNLOADER
  // ----------------------
  async function openMovieModal(movie, autoPlay = false, scrollToDownload = false) {
    currentModalMovie = { ...movie };
    document.getElementById("modalMovieTitle").textContent = movie.title;
    document.getElementById("modalMovieOverview").textContent = movie.overview || "No description available.";

    const metaWrap = document.getElementById("modalMovieMeta");
    const tags = [
      `★ ${movie.rating || "7.5"}`,
      movie.year || "2026",
      movie.language || "HD",
      ...(movie.genres || []).slice(0, 3)
    ];
    metaWrap.innerHTML = tags.map(t => `<span class="meta-tag">${escapeHtml(t)}</span>`).join("");

    // Render placeholder in player
    renderPlayerPlaceholder(movie);

    // Fetch YouTube trailer automatically if TMDB movie and no trailerKey yet
    const trailerBtn = document.getElementById("modalTrailerBtn");
    trailerBtn.style.display = "none";
    if (movie.trailerKey) {
      trailerBtn.style.display = "inline-flex";
      trailerBtn.onclick = () => playYoutubeTrailer(movie.trailerKey);
    } else if (movie.tmdbId && CFG.TMDB_API_KEY) {
      fetchTmdbTrailer(movie.tmdbId).then(key => {
        if (key && currentModalMovie && currentModalMovie.id === movie.id) {
          currentModalMovie.trailerKey = key;
          trailerBtn.style.display = "inline-flex";
          trailerBtn.onclick = () => playYoutubeTrailer(key);
        }
      });
    }

    // Buttons
    document.getElementById("modalPlayBtn").onclick = () => startStreamPlayback(currentModalMovie);
    updateWatchlistButtonUI(movie.id);
    document.getElementById("modalWatchlistBtn").onclick = () => toggleWatchlist(currentModalMovie);
    document.getElementById("modalShareBtn").onclick = () => shareMovie(currentModalMovie);

    // Download Links
    renderDownloadOptions(movie);

    openModal("movieModal");

    if (autoPlay) {
      startStreamPlayback(currentModalMovie);
    } else if (scrollToDownload) {
      setTimeout(() => {
        document.getElementById("modalDownloadBox").scrollIntoView({ behavior: "smooth", block: "center" });
      }, 150);
    }
  }

  function renderPlayerPlaceholder(movie) {
    destroyPlayer();
    const container = document.getElementById("playerContainer");
    const hasStream = Boolean(movie.streamUrl);
    container.innerHTML = `
      <div class="player-placeholder">
        <img src="${escapeAttr(movie.backdrop || movie.poster)}" alt="" />
        <div class="player-placeholder-inner">
          <button type="button" class="play-big-btn" id="bigPlayTrigger" aria-label="Play Movie">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 3 20 12 6 21 6 3"/></svg>
          </button>
          <div style="font-size:14px; font-weight:700;">
            ${hasStream ? "Click to Play Full Movie in HD" : "Click to Watch Official Trailer / Preview"}
          </div>
        </div>
      </div>
    `;
    document.getElementById("bigPlayTrigger").onclick = () => startStreamPlayback(currentModalMovie);
  }

  async function startStreamPlayback(movie) {
    destroyPlayer();
    const container = document.getElementById("playerContainer");
    const url = (movie.streamUrl || "").trim();

    if (url) {
      // Case A: Direct MP4 / WebM
      if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(url)) {
        container.innerHTML = `<video id="nxVideoPlayer" controls autoplay playsinline poster="${escapeAttr(movie.backdrop || movie.poster)}" src="${escapeAttr(url)}"></video>`;
        recordHistory(movie, "Watched Online", url);
        return;
      }
      // Case B: HLS .m3u8 stream
      if (/\.m3u8(\?.*)?$/i.test(url)) {
        container.innerHTML = `<video id="nxVideoPlayer" controls autoplay playsinline poster="${escapeAttr(movie.backdrop || movie.poster)}"></video>`;
        const video = document.getElementById("nxVideoPlayer");
        if (window.Hls && Hls.isSupported()) {
          hlsInstance = new Hls();
          hlsInstance.loadSource(url);
          hlsInstance.attachMedia(video);
          hlsInstance.on(Hls.Events.MANIFEST_PARSED, () => video.play().catch(() => {}));
        } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
          video.src = url;
          video.play().catch(() => {});
        }
        recordHistory(movie, "Watched Stream", url);
        return;
      }
      // Case C: Iframe Embed URL
      container.innerHTML = `<iframe src="${escapeAttr(url)}" allowfullscreen allow="autoplay; fullscreen; encrypted-media"></iframe>`;
      recordHistory(movie, "Watched Online", url);
      return;
    }

    // Fallback: Play Official YouTube Trailer if available
    let ytKey = movie.trailerKey;
    if (!ytKey && movie.tmdbId && CFG.TMDB_API_KEY) {
      ytKey = await fetchTmdbTrailer(movie.tmdbId);
    }
    if (ytKey) {
      playYoutubeTrailer(ytKey);
      showToast("Playing official HD trailer. Admin full movie link add kar sakte hain.");
    } else {
      showToast("Stream link abhi add nahi hua hai — aap Request Movie bhej sakte hain!");
    }
  }

  function playYoutubeTrailer(key) {
    destroyPlayer();
    const container = document.getElementById("playerContainer");
    container.innerHTML = `<iframe src="https://www.youtube.com/embed/${encodeURIComponent(key)}?autoplay=1&rel=0" allowfullscreen allow="autoplay; encrypted-media"></iframe>`;
  }

  async function fetchTmdbTrailer(tmdbId) {
    try {
      const res = await fetch(`${TMDB_BASE}/movie/${tmdbId}/videos?api_key=${CFG.TMDB_API_KEY}`);
      const data = await res.json();
      const yt = (data.results || []).find(v => v.site === "YouTube" && (v.type === "Trailer" || v.type === "Teaser"));
      return yt ? yt.key : "";
    } catch {
      return "";
    }
  }

  function destroyPlayer() {
    if (hlsInstance) {
      hlsInstance.destroy();
      hlsInstance = null;
    }
    const container = document.getElementById("playerContainer");
    if (container) container.innerHTML = "";
  }

  window.closeMovieModal = function () {
    destroyPlayer();
    closeModal("movieModal");
  };

  function renderDownloadOptions(movie) {
    const listEl = document.getElementById("modalQualityList");
    const dl = movie.downloads || {};
    const entries = Object.entries(dl).filter(([_, val]) => val && val.url);

    if (entries.length === 0) {
      listEl.innerHTML = `
        <div style="grid-column:1/-1; background:#fff; border:1px dashed var(--border-strong); border-radius:10px; padding:14px; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:10px;">
          <div style="font-size:13px; color:var(--text-secondary);">
            Is daily movie ka direct download link abhi Admin ne upload nahi kiya hai.
          </div>
          <button type="button" class="btn-primary" style="padding:8px 14px; font-size:12.5px;" onclick="quickRequestMovie('${escapeAttr(movie.title)}', '${escapeAttr(movie.year || "2026")}')">
            Request Download Link
          </button>
        </div>
      `;
      return;
    }

    listEl.innerHTML = entries.map(([quality, info]) => `
      <button type="button" class="quality-btn" onclick="triggerMovieDownload('${escapeAttr(quality)}', '${escapeAttr(info.url)}')">
        <div>
          <div class="quality-label">${escapeHtml(quality)} HD</div>
          <div class="quality-size">${escapeHtml(info.size || "Direct Fast Link")}</div>
        </div>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#D71920" stroke-width="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
      </button>
    `).join("");
  }

  window.triggerMovieDownload = function (quality, url) {
    if (!currentModalMovie || !url) return;
    recordHistory(currentModalMovie, `Downloaded (${quality})`, url);
    showToast(`Starting ${quality} download for ${currentModalMovie.title}...`, "success");

    const a = document.createElement("a");
    a.href = url;
    a.target = "_blank";
    a.rel = "noopener";
    a.setAttribute("download", `${currentModalMovie.title.replace(/[^a-z0-9]/gi, "_")}_${quality}.mp4`);
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  window.quickRequestMovie = function (title, year) {
    closeMovieModal();
    document.getElementById("reqMovieName").value = title;
    document.getElementById("reqMovieYear").value = year;
    openModal("requestModal");
  };

  // ----------------------
  // 6. SEARCH, CATEGORY & TABS
  // ----------------------
  function setupEventListeners() {
    // Category chips
    document.querySelectorAll("#categoryBar .chip").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#categoryBar .chip").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        activeCategory = btn.dataset.cat;
        renderAllSections();
      });
    });

    // Search inputs (Desktop + Mobile synced)
    const dInput = document.getElementById("desktopSearchInput");
    const mInput = document.getElementById("mobileSearchInput");
    const dClear = document.getElementById("desktopSearchClear");
    const mClear = document.getElementById("mobileSearchClear");

    let searchTimeout = null;
    function onSearchChange(val) {
      dInput.value = val;
      mInput.value = val;
      dClear.classList.toggle("visible", val.length > 0);
      mClear.classList.toggle("visible", val.length > 0);

      clearTimeout(searchTimeout);
      if (!val.trim()) {
        document.getElementById("searchResultsSection").style.display = "none";
        return;
      }
      searchTimeout = setTimeout(() => runMovieSearch(val.trim()), 320);
    }

    dInput.addEventListener("input", e => onSearchChange(e.target.value));
    mInput.addEventListener("input", e => onSearchChange(e.target.value));
    dClear.addEventListener("click", clearAllSearch);
    mClear.addEventListener("click", clearAllSearch);

    // Close modals on backdrop click
    document.querySelectorAll(".modal-backdrop").forEach(bd => {
      bd.addEventListener("click", e => {
        if (e.target === bd) {
          if (bd.id === "movieModal") closeMovieModal();
          else bd.classList.remove("open");
        }
      });
    });

    // PWA Install Prompt
    window.addEventListener("beforeinstallprompt", e => {
      e.preventDefault();
      deferredPrompt = e;
      const btn = document.getElementById("installPwaBtn");
      if (btn) {
        btn.style.display = "inline-flex";
        btn.onclick = async () => {
          deferredPrompt.prompt();
          await deferredPrompt.userChoice;
          deferredPrompt = null;
          btn.style.display = "none";
        };
      }
    });
  }

  async function runMovieSearch(query) {
    switchTab("home");
    const q = query.toLowerCase();
    const localHits = [...customMovies, ...tmdbTrending, ...tmdbHindi, ...tmdbNowPlaying].filter(m =>
      m.title.toLowerCase().includes(q) ||
      (m.overview || "").toLowerCase().includes(q) ||
      (m.language || "").toLowerCase().includes(q)
    );

    // Deduplicate by id
    const map = new Map();
    localHits.forEach(m => map.set(m.id, m));

    // Also search TMDB live if API key is set
    if (CFG.TMDB_API_KEY) {
      try {
        const res = await fetch(`${TMDB_BASE}/search/movie?api_key=${CFG.TMDB_API_KEY}&query=${encodeURIComponent(query)}`);
        const json = await res.json();
        const tmdbHits = mergeWithCustomLinks((json.results || []).slice(0, 12).map(normalizeTmdbMovie));
        tmdbHits.forEach(m => map.set(m.id, m));
      } catch {}
    }

    const results = Array.from(map.values());
    const sec = document.getElementById("searchResultsSection");
    sec.style.display = "block";
    document.getElementById("searchHeading").textContent = `Search Results for "${query}" (${results.length})`;
    const grid = document.getElementById("searchResultsGrid");

    if (!results.length) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column:1/-1;">
          <h3>"${escapeHtml(query)}" nahi mili</h3>
          <p>Aap is movie ke liye request bhej sakte hain, hum jald add kar denge.</p>
          <button type="button" class="btn-primary" onclick="quickRequestMovie('${escapeAttr(query)}', '2026')">Request This Movie</button>
        </div>
      `;
    } else {
      grid.innerHTML = "";
      results.forEach(m => grid.appendChild(createMovieCard(m)));
    }
    sec.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  window.clearAllSearch = function () {
    document.getElementById("desktopSearchInput").value = "";
    document.getElementById("mobileSearchInput").value = "";
    document.getElementById("desktopSearchClear").classList.remove("visible");
    document.getElementById("mobileSearchClear").classList.remove("visible");
    document.getElementById("searchResultsSection").style.display = "none";
  };

  window.focusMobileSearch = function () {
    switchTab("home");
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => document.getElementById("mobileSearchInput").focus(), 200);
  };

  window.switchTab = function (tabName) {
    document.querySelectorAll(".view-panel").forEach(p => p.classList.remove("active"));
    const panel = document.getElementById("view-" + tabName);
    if (panel) panel.classList.add("active");

    document.querySelectorAll(".bottom-nav-btn").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.tab === tabName);
    });

    if (tabName === "watchlist") renderWatchlistView();
    if (tabName === "downloads") renderDownloadsView();
    if (tabName === "profile") updateProfileStats();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  window.filterFromFooter = function (cat) {
    switchTab("home");
    const chip = document.querySelector(`#categoryBar .chip[data-cat="${cat}"]`);
    if (chip) chip.click();
  };

  // ----------------------
  // 7. WATCHLIST & DOWNLOAD HISTORY
  // ----------------------
  function getWatchlist() {
    try { return JSON.parse(localStorage.getItem(LS_WATCHLIST) || "[]"); }
    catch { return []; }
  }

  function toggleWatchlist(movie) {
    const list = getWatchlist();
    const existsIdx = list.findIndex(m => m.id === movie.id);
    if (existsIdx >= 0) {
      list.splice(existsIdx, 1);
      showToast("Removed from Watchlist");
    } else {
      list.unshift(movie);
      showToast("Saved to Watchlist!", "success");
    }
    localStorage.setItem(LS_WATCHLIST, JSON.stringify(list));
    updateWatchlistButtonUI(movie.id);
    updateProfileStats();
  }

  function updateWatchlistButtonUI(movieId) {
    const btn = document.getElementById("modalWatchlistBtn");
    if (!btn) return;
    const saved = getWatchlist().some(m => m.id === movieId);
    btn.textContent = saved ? "✓ Saved in Watchlist" : "+ Save to Watchlist";
  }

  function renderWatchlistView() {
    const list = getWatchlist();
    const grid = document.getElementById("watchlistGrid");
    const empty = document.getElementById("watchlistEmpty");
    if (!list.length) {
      grid.innerHTML = "";
      empty.style.display = "block";
      return;
    }
    empty.style.display = "none";
    grid.innerHTML = "";
    list.forEach(m => grid.appendChild(createMovieCard(m)));
  }

  function getDownloadHistory() {
    try { return JSON.parse(localStorage.getItem(LS_DOWNLOADS) || "[]"); }
    catch { return []; }
  }

  function recordHistory(movie, actionLabel, url) {
    const list = getDownloadHistory();
    list.unshift({
      id: movie.id,
      title: movie.title,
      poster: movie.poster,
      action: actionLabel,
      url: url || "",
      time: new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
    });
    localStorage.setItem(LS_DOWNLOADS, JSON.stringify(list.slice(0, 30)));
    updateProfileStats();
  }

  function renderDownloadsView() {
    const list = getDownloadHistory();
    const wrap = document.getElementById("downloadsList");
    const empty = document.getElementById("downloadsEmpty");
    if (!list.length) {
      wrap.innerHTML = "";
      empty.style.display = "block";
      return;
    }
    empty.style.display = "none";
    wrap.innerHTML = list.map(item => `
      <div class="history-item">
        <img class="history-thumb" src="${escapeAttr(item.poster)}" alt="" onerror="this.src='assets/icon-512.png'" />
        <div class="history-info">
          <h4>${escapeHtml(item.title)}</h4>
          <p>${escapeHtml(item.action)} • ${escapeHtml(item.time)}</p>
        </div>
        ${item.url ? `<a href="${escapeAttr(item.url)}" target="_blank" rel="noopener" class="btn-outline" style="padding:7px 12px; font-size:12px;">Open</a>` : ""}
      </div>
    `).join("");
  }

  window.clearDownloadHistory = function () {
    localStorage.removeItem(LS_DOWNLOADS);
    renderDownloadsView();
    updateProfileStats();
    showToast("Download history cleared");
  };

  // ----------------------
  // 8. AUTHENTICATION (Firebase + Instant Local Fallback)
  // ----------------------
  function restoreAuthState() {
    if (firebaseReady && auth) {
      auth.onAuthStateChanged(user => {
        if (user) {
          currentUser = {
            name: user.displayName || user.email.split("@")[0],
            email: user.email
          };
        } else {
          currentUser = null;
        }
        updateAuthUI();
      });
    } else {
      try {
        currentUser = JSON.parse(localStorage.getItem(LS_LOCAL_USER) || "null");
      } catch {
        currentUser = null;
      }
      updateAuthUI();
    }
  }

  function updateAuthUI() {
    const headerLabel = document.getElementById("headerAuthLabel");
    const pName = document.getElementById("profileName");
    const pEmail = document.getElementById("profileEmail");
    const pAvatar = document.getElementById("profileAvatar");
    const loginBtn = document.getElementById("profileLoginBtn");
    const logoutBtn = document.getElementById("profileLogoutBtn");

    if (currentUser) {
      headerLabel.textContent = currentUser.name.split(" ")[0];
      pName.textContent = currentUser.name;
      pEmail.textContent = currentUser.email;
      pAvatar.textContent = (currentUser.name[0] || "U").toUpperCase();
      loginBtn.style.display = "none";
      logoutBtn.style.display = "inline-flex";
    } else {
      headerLabel.textContent = "Login";
      pName.textContent = "Guest User";
      pEmail.textContent = "Login karke apni watchlist save karein";
      pAvatar.textContent = "N";
      loginBtn.style.display = "inline-flex";
      logoutBtn.style.display = "none";
    }
  }

  function updateProfileStats() {
    const w = document.getElementById("statWatchlistCount");
    const d = document.getElementById("statDownloadCount");
    if (w) w.textContent = getWatchlist().length;
    if (d) d.textContent = getDownloadHistory().length;
  }

  window.openAuthOrProfile = function () {
    if (currentUser) switchTab("profile");
    else openModal("authModal");
  };

  window.loginWithGoogle = async function () {
    if (!firebaseReady || !auth) {
      showToast("Google Login ke liye config.js mein Firebase Keys paste karein. Abhi Email login use karein.");
      return;
    }
    try {
      const provider = new firebase.auth.GoogleAuthProvider();
      await auth.signInWithPopup(provider);
      closeModal("authModal");
      showToast("Google se login successful!", "success");
    } catch (e) {
      showToast("Login failed: " + e.message);
    }
  };

  window.handleEmailAuth = async function (e) {
    e.preventDefault();
    const name = document.getElementById("authName").value.trim();
    const email = document.getElementById("authEmail").value.trim();
    const password = document.getElementById("authPassword").value;

    if (firebaseReady && auth) {
      try {
        await auth.signInWithEmailAndPassword(email, password);
        closeModal("authModal");
        showToast("Welcome back!", "success");
      } catch (err) {
        if (err.code === "auth/user-not-found" || err.code === "auth/invalid-credential") {
          try {
            const cred = await auth.createUserWithEmailAndPassword(email, password);
            if (name) await cred.user.updateProfile({ displayName: name });
            closeModal("authModal");
            showToast("Account created & logged in!", "success");
          } catch (regErr) {
            showToast("Auth error: " + regErr.message);
          }
        } else {
          showToast("Login error: " + err.message);
        }
      }
    } else {
      // Instant Local Mode login
      currentUser = { name: name || email.split("@")[0], email };
      localStorage.setItem(LS_LOCAL_USER, JSON.stringify(currentUser));
      updateAuthUI();
      closeModal("authModal");
      showToast("Logged in (Local Demo Mode)", "success");
    }
  };

  window.logoutUser = async function () {
    if (firebaseReady && auth) {
      await auth.signOut();
    }
    localStorage.removeItem(LS_LOCAL_USER);
    currentUser = null;
    updateAuthUI();
    showToast("Signed out successfully");
  };

  // ----------------------
  // 9. MOVIE REQUESTS, SHARE & MODALS
  // ----------------------
  window.submitMovieRequest = async function (e) {
    e.preventDefault();
    const req = {
      id: "req-" + Date.now(),
      title: document.getElementById("reqMovieName").value.trim(),
      year: document.getElementById("reqMovieYear").value.trim() || "2026",
      language: document.getElementById("reqMovieLang").value,
      user: currentUser ? currentUser.email : "Guest",
      status: "Pending",
      createdAt: Date.now()
    };

    // Save locally + Firestore if connected
    const localReqs = JSON.parse(localStorage.getItem(LS_REQUESTS) || "[]");
    localReqs.unshift(req);
    localStorage.setItem(LS_REQUESTS, JSON.stringify(localReqs));

    if (firebaseReady && db) {
      try {
        await db.collection("requests").add(req);
      } catch {}
    }

    document.getElementById("movieRequestForm").reset();
    closeModal("requestModal");
    showToast("Movie request sent to Admin!", "success");
  };

  function shareMovie(movie) {
    const shareText = `Watch & Download "${movie.title}" (${movie.year}) on Nexitecinema!`;
    if (navigator.share) {
      navigator.share({ title: movie.title, text: shareText, url: window.location.href }).catch(() => {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(`${shareText} ${window.location.href}`);
      showToast("Link copied to clipboard!", "success");
    }
  }

  window.openModal = function (id) {
    const el = document.getElementById(id);
    if (el) el.classList.add("open");
  };

  window.closeModal = function (id) {
    const el = document.getElementById(id);
    if (el) el.classList.remove("open");
  };

  window.openInfoModal = function (type) {
    const title = document.getElementById("infoModalTitle");
    const body = document.getElementById("infoModalBody");
    if (type === "dmca") {
      title.textContent = "DMCA & Content Policy";
      body.innerHTML = "<p>Nexitecinema respects copyright laws. Movie metadata and posters are displayed using the official TMDB API. Stream and download links are strictly managed by the platform administrator for authorized or open-licensed content. For takedown inquiries, contact <strong>" + escapeHtml(CFG.CONTACT_EMAIL || "support@nexitecinema.in") + "</strong>.</p>";
    } else if (type === "privacy") {
      title.textContent = "Privacy Policy";
      body.innerHTML = "<p>Hum aapka personal data kisi third-party ko sell nahi karte. Watchlist aur download history aapke device ya Firebase account mein securely store hoti hai.</p>";
    } else {
      title.textContent = "About Nexitecinema";
      body.innerHTML = "<p><strong>Nexitecinema</strong> ek next-gen, lightweight aur mobile-friendly movie discovery, streaming aur download web app hai — jo <strong>Nexite</strong> dwara banaya gaya hai.</p>";
    }
    openModal("infoModal");
  };

  function showToast(msg, type = "") {
    const container = document.getElementById("toastContainer");
    const t = document.createElement("div");
    t.className = "toast " + type;
    t.textContent = msg;
    container.appendChild(t);
    setTimeout(() => t.remove(), 3400);
  }

  function registerServiceWorker() {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    }
  }

  function escapeHtml(str) {
    return String(str || "").replace(/[&<>"']/g, s => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[s]);
  }

  function escapeAttr(str) {
    return escapeHtml(str).replace(/`/g, "&#96;");
  }
})();
