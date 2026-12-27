/**
 * NEXITECINEMA - ADMIN DASHBOARD LOGIC
 * Supports Firebase Cloud Firestore + Automatic LocalStorage Fallback
 */
(function () {
  const CFG = window.NEXITE_CONFIG || {};
  const TMDB_BASE = "https://api.themoviedb.org/3";
  const LS_CUSTOM_MOVIES = "nx_custom_movies_v2";
  const LS_SETTINGS = "nx_site_settings_v2";
  const LS_REQUESTS = "nx_requests_v2";

  let db = null;
  let auth = null;
  let firebaseReady = false;
  let movies = [];
  let requests = [];

  document.addEventListener("DOMContentLoaded", () => {
    initFirebase();
    updateConnectionBadges();
    if (sessionStorage.getItem("nx_admin_unlocked") === "1") {
      enterDashboard();
    }
  });

  function initFirebase() {
    try {
      const fb = CFG.FIREBASE;
      if (fb && fb.apiKey && fb.projectId && window.firebase) {
        if (!firebase.apps.length) firebase.initializeApp(fb);
        db = firebase.firestore();
        auth = firebase.auth();
        firebaseReady = true;
      }
    } catch {
      firebaseReady = false;
    }
  }

  function updateConnectionBadges() {
    const badge = document.getElementById("adminSyncBadge");
    if (badge) {
      badge.innerHTML = firebaseReady
        ? `<strong style="color:#0F9D58;">Cloud Sync Active</strong>`
        : `<strong style="color:#D97706;">Local Mode</strong> (Add Firebase in config.js)`;
    }
    const tmdbEl = document.getElementById("statTmdbState");
    const cloudEl = document.getElementById("statCloudState");
    if (tmdbEl) tmdbEl.textContent = CFG.TMDB_API_KEY ? "Active ✓" : "Not Set";
    if (cloudEl) cloudEl.textContent = firebaseReady ? "Firebase ✓" : "Local Only";
  }

  window.unlockWithPin = function (e) {
    e.preventDefault();
    const entered = document.getElementById("adminPinInput").value.trim();
    if (entered === String(CFG.ADMIN_PIN || "2026")) {
      sessionStorage.setItem("nx_admin_unlocked", "1");
      enterDashboard();
      showToast("Admin Dashboard Unlocked!", "success");
    } else {
      showToast("Galat PIN! config.js mein ADMIN_PIN check karein.");
    }
  };

  window.unlockWithGoogle = async function () {
    if (!firebaseReady || !auth) {
      showToast("Firebase configure nahi hai — upar PIN (2026) se unlock karein.");
      return;
    }
    try {
      const provider = new firebase.auth.GoogleAuthProvider();
      const res = await auth.signInWithPopup(provider);
      const email = (res.user.email || "").toLowerCase();
      const allowed = (CFG.ADMIN_EMAILS || []).map(x => x.toLowerCase());
      if (allowed.includes(email)) {
        sessionStorage.setItem("nx_admin_unlocked", "1");
        enterDashboard();
        showToast("Admin verified via Google!", "success");
      } else {
        await auth.signOut();
        showToast("Ye email config.js ke ADMIN_EMAILS mein nahi hai.");
      }
    } catch (e) {
      showToast("Google sign-in error: " + e.message);
    }
  };

  async function enterDashboard() {
    document.getElementById("adminLoginGate").style.display = "none";
    document.getElementById("adminDashboard").style.display = "block";
    await loadAdminData();
    fillBrandingForm();
  }

  async function loadAdminData() {
    // Load Movies
    if (firebaseReady && db) {
      try {
        const snap = await db.collection("movies").orderBy("createdAt", "desc").get();
        movies = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      } catch {
        movies = getLocalMovies();
      }
    } else {
      movies = getLocalMovies();
    }

    // Load Requests
    if (firebaseReady && db) {
      try {
        const rSnap = await db.collection("requests").orderBy("createdAt", "desc").get();
        requests = rSnap.docs.map(d => ({ id: d.id, ...d.data() }));
      } catch {
        requests = JSON.parse(localStorage.getItem(LS_REQUESTS) || "[]");
      }
    } else {
      requests = JSON.parse(localStorage.getItem(LS_REQUESTS) || "[]");
    }

    document.getElementById("statMoviesCount").textContent = movies.length;
    document.getElementById("statReqCount").textContent = requests.length;
    renderMoviesList();
    renderRequestsList();
  }

  function getLocalMovies() {
    const saved = JSON.parse(localStorage.getItem(LS_CUSTOM_MOVIES) || "[]");
    return saved.length ? saved : [...(window.NEXITE_STARTER_MOVIES || [])];
  }

  window.switchAdminTab = function (tabName, btn) {
    ["add", "manage", "requests", "branding"].forEach(t => {
      document.getElementById("atab-" + t).style.display = t === tabName ? "block" : "none";
    });
    document.querySelectorAll(".admin-tabs .chip").forEach(c => c.classList.remove("active"));
    if (btn) btn.classList.add("active");
  };

  // 1-Click TMDB Search Auto-Fill
  window.searchTmdbForAdmin = async function () {
    const q = document.getElementById("tmdbQuickSearch").value.trim();
    const out = document.getElementById("tmdbQuickResults");
    if (!q) return;
    if (!CFG.TMDB_API_KEY) {
      out.innerHTML = `<p style="font-size:12.5px; color:var(--brand-red); margin-top:8px;">Pehle config.js mein apni free TMDB_API_KEY paste karein.</p>`;
      return;
    }
    out.innerHTML = `<p style="font-size:12.5px; margin-top:8px;">Searching TMDB...</p>`;
    try {
      const res = await fetch(`${TMDB_BASE}/search/movie?api_key=${CFG.TMDB_API_KEY}&query=${encodeURIComponent(q)}`);
      const data = await res.json();
      const items = (data.results || []).slice(0, 5);
      if (!items.length) {
        out.innerHTML = `<p style="font-size:12.5px; margin-top:8px;">No TMDB movies found.</p>`;
        return;
      }
      out.innerHTML = "";
      items.forEach(m => {
        const div = document.createElement("div");
        div.className = "tmdb-result-item";
        const poster = m.poster_path ? "https://image.tmdb.org/t/p/w500" + m.poster_path : "assets/icon-512.png";
        const backdrop = m.backdrop_path ? "https://image.tmdb.org/t/p/w1280" + m.backdrop_path : poster;
        div.innerHTML = `
          <img src="${poster}" alt="" />
          <div style="flex:1; min-width:0;">
            <div style="font-size:13.5px; font-weight:700;">${escapeHtml(m.title)}</div>
            <div style="font-size:12px; color:var(--text-muted);">${(m.release_date || "").slice(0, 4)} • ★ ${Number(m.vote_average || 7).toFixed(1)}</div>
          </div>
          <button type="button" class="btn-primary" style="padding:6px 12px; font-size:12px;">Auto-Fill</button>
        `;
        div.querySelector("button").onclick = () => {
          document.getElementById("mTitle").value = m.title || "";
          document.getElementById("mTmdbId").value = m.id || "";
          document.getElementById("mYear").value = (m.release_date || "2026").slice(0, 4);
          document.getElementById("mRating").value = Number(m.vote_average || 7.5).toFixed(1);
          document.getElementById("mLanguage").value = m.original_language === "hi" ? "Hindi" : (m.original_language || "English").toUpperCase();
          document.getElementById("mPoster").value = poster;
          document.getElementById("mBackdrop").value = backdrop;
          document.getElementById("mOverview").value = m.overview || "";
          out.innerHTML = "";
          showToast("TMDB details auto-filled! Ab bas Watch/Download links paste karein.", "success");
        };
        out.appendChild(div);
      });
    } catch {
      out.innerHTML = `<p style="font-size:12.5px; color:var(--brand-red); margin-top:8px;">TMDB search failed.</p>`;
    }
  };

  // Save Movie
  window.saveAdminMovie = async function (e) {
    e.preventDefault();
    const editId = document.getElementById("editMovieId").value;
    const downloads = {};
    const u480 = document.getElementById("mDl480").value.trim();
    const u720 = document.getElementById("mDl720").value.trim();
    const u1080 = document.getElementById("mDl1080").value.trim();
    if (u480) downloads["480p"] = { url: u480, size: document.getElementById("mSize480").value.trim() || "450 MB" };
    if (u720) downloads["720p"] = { url: u720, size: document.getElementById("mSize720").value.trim() || "1.1 GB" };
    if (u1080) downloads["1080p"] = { url: u1080, size: document.getElementById("mSize1080").value.trim() || "2.3 GB" };

    const cat = document.getElementById("mCategory").value;
    const movieObj = {
      title: document.getElementById("mTitle").value.trim(),
      tmdbId: document.getElementById("mTmdbId").value.trim(),
      year: document.getElementById("mYear").value.trim() || "2026",
      rating: document.getElementById("mRating").value.trim() || "8.0",
      language: document.getElementById("mLanguage").value.trim() || "Hindi",
      category: cat,
      genres: [cat],
      poster: document.getElementById("mPoster").value.trim(),
      backdrop: document.getElementById("mBackdrop").value.trim() || document.getElementById("mPoster").value.trim(),
      overview: document.getElementById("mOverview").value.trim(),
      streamUrl: document.getElementById("mStreamUrl").value.trim(),
      trailerKey: document.getElementById("mTrailerKey").value.trim(),
      downloads,
      featured: document.getElementById("mFeatured").checked,
      createdAt: Date.now()
    };

    if (firebaseReady && db) {
      try {
        if (editId) {
          await db.collection("movies").doc(editId).set(movieObj, { merge: true });
        } else {
          await db.collection("movies").add(movieObj);
        }
      } catch (err) {
        showToast("Cloud save error: " + err.message);
        return;
      }
    } else {
      const list = getLocalMovies();
      if (editId) {
        const idx = list.findIndex(x => x.id === editId);
        if (idx >= 0) list[idx] = { ...movieObj, id: editId };
      } else {
        list.unshift({ ...movieObj, id: "nx-" + Date.now() });
      }
      localStorage.setItem(LS_CUSTOM_MOVIES, JSON.stringify(list));
    }

    resetMovieForm();
    await loadAdminData();
    showToast(editId ? "Movie updated!" : "New movie published live!", "success");
  };

  window.resetMovieForm = function () {
    document.getElementById("movieForm").reset();
    document.getElementById("editMovieId").value = "";
    document.getElementById("saveMovieBtn").textContent = "Publish Movie Live";
  };

  function renderMoviesList() {
    const wrap = document.getElementById("adminMoviesList");
    if (!movies.length) {
      wrap.innerHTML = `<div class="empty-state"><h3>No custom movies yet</h3></div>`;
      return;
    }
    wrap.innerHTML = movies.map(m => `
      <div class="history-item">
        <img class="history-thumb" src="${escapeHtml(m.poster)}" alt="" onerror="this.src='assets/icon-512.png'" />
        <div class="history-info">
          <h4>${escapeHtml(m.title)} (${escapeHtml(m.year)})</h4>
          <p>${escapeHtml(m.language)} • ${m.streamUrl ? "Stream ✓" : "No Stream"} • ${Object.keys(m.downloads || {}).length} Download Links</p>
        </div>
        <button type="button" class="btn-outline" style="padding:7px 10px; font-size:12px;" onclick="editAdminMovie('${escapeHtml(m.id)}')">Edit</button>
        <button type="button" class="btn-outline" style="padding:7px 10px; font-size:12px; color:var(--brand-red);" onclick="deleteAdminMovie('${escapeHtml(m.id)}')">Delete</button>
      </div>
    `).join("");
  }

  window.editAdminMovie = function (id) {
    const m = movies.find(x => x.id === id);
    if (!m) return;
    document.getElementById("editMovieId").value = m.id;
    document.getElementById("mTitle").value = m.title || "";
    document.getElementById("mTmdbId").value = m.tmdbId || "";
    document.getElementById("mYear").value = m.year || "2026";
    document.getElementById("mRating").value = m.rating || "8.0";
    document.getElementById("mLanguage").value = m.language || "Hindi";
    document.getElementById("mCategory").value = m.category || "Hindi";
    document.getElementById("mPoster").value = m.poster || "";
    document.getElementById("mBackdrop").value = m.backdrop || "";
    document.getElementById("mOverview").value = m.overview || "";
    document.getElementById("mStreamUrl").value = m.streamUrl || "";
    document.getElementById("mTrailerKey").value = m.trailerKey || "";
    document.getElementById("mDl480").value = m.downloads?.["480p"]?.url || "";
    document.getElementById("mSize480").value = m.downloads?.["480p"]?.size || "450 MB";
    document.getElementById("mDl720").value = m.downloads?.["720p"]?.url || "";
    document.getElementById("mSize720").value = m.downloads?.["720p"]?.size || "1.1 GB";
    document.getElementById("mDl1080").value = m.downloads?.["1080p"]?.url || "";
    document.getElementById("mSize1080").value = m.downloads?.["1080p"]?.size || "2.3 GB";
    document.getElementById("mFeatured").checked = Boolean(m.featured);
    document.getElementById("saveMovieBtn").textContent = "Update Movie";
    switchAdminTab("add", document.querySelector('.admin-tabs .chip[data-atab="add"]'));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  window.deleteAdminMovie = async function (id) {
    if (!confirm("Delete this movie?")) return;
    if (firebaseReady && db) {
      await db.collection("movies").doc(id).delete();
    } else {
      const list = getLocalMovies().filter(x => x.id !== id);
      localStorage.setItem(LS_CUSTOM_MOVIES, JSON.stringify(list));
    }
    await loadAdminData();
    showToast("Movie deleted");
  };

  function renderRequestsList() {
    const wrap = document.getElementById("adminRequestsList");
    if (!requests.length) {
      wrap.innerHTML = `<div class="empty-state"><h3>Abhi koi user request nahi aayi hai</h3></div>`;
      return;
    }
    wrap.innerHTML = requests.map(r => `
      <div class="history-item">
        <div class="history-info">
          <h4>${escapeHtml(r.title)} (${escapeHtml(r.year)})</h4>
          <p>${escapeHtml(r.language)} • By: ${escapeHtml(r.user || "Guest")}</p>
        </div>
        <button type="button" class="btn-outline" style="padding:7px 10px; font-size:12px;" onclick="deleteRequest('${escapeHtml(r.id)}')">Done / Remove</button>
      </div>
    `).join("");
  }

  window.deleteRequest = async function (id) {
    if (firebaseReady && db) {
      try { await db.collection("requests").doc(id).delete(); } catch {}
    }
    const localReqs = JSON.parse(localStorage.getItem(LS_REQUESTS) || "[]").filter(x => x.id !== id);
    localStorage.setItem(LS_REQUESTS, JSON.stringify(localReqs));
    await loadAdminData();
    showToast("Request marked done", "success");
  };

  // Branding settings
  function fillBrandingForm() {
    const saved = Object.assign({}, CFG, JSON.parse(localStorage.getItem(LS_SETTINGS) || "{}"));
    document.getElementById("sAppName").value = saved.APP_NAME || "Nexitecinema";
    document.getElementById("sLogoUrl").value = saved.LOGO_URL || "assets/logo.svg";
    document.getElementById("sAnnouncement").value = saved.ANNOUNCEMENT_TEXT || "";
    document.getElementById("sTelegram").value = saved.TELEGRAM_URL || "";
    document.getElementById("sInstagram").value = saved.INSTAGRAM_URL || "";
  }

  window.saveBrandingSettings = async function (e) {
    e.preventDefault();
    const payload = {
      APP_NAME: document.getElementById("sAppName").value.trim() || "Nexitecinema",
      LOGO_URL: document.getElementById("sLogoUrl").value.trim() || "assets/logo.svg",
      ANNOUNCEMENT_TEXT: document.getElementById("sAnnouncement").value.trim(),
      TELEGRAM_URL: document.getElementById("sTelegram").value.trim(),
      INSTAGRAM_URL: document.getElementById("sInstagram").value.trim()
    };
    localStorage.setItem(LS_SETTINGS, JSON.stringify(payload));
    if (firebaseReady && db) {
      try { await db.collection("settings").doc("branding").set(payload, { merge: true }); } catch {}
    }
    showToast("Branding & Logo updated live!", "success");
  };

  function showToast(msg, type = "") {
    const container = document.getElementById("toastContainer");
    const t = document.createElement("div");
    t.className = "toast " + type;
    t.textContent = msg;
    container.appendChild(t);
    setTimeout(() => t.remove(), 3200);
  }

  function escapeHtml(str) {
    return String(str || "").replace(/[&<>"']/g, s => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[s]);
  }
})();
