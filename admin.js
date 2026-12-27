<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="theme-color" content="#FFFFFF" />
  <title>Admin Panel — Nexitecinema</title>
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='18' fill='%23E11D2E'/%3E%3Cpath d='M25 19.5L46 32L25 44.5V19.5Z' fill='%23FFFFFF'/%3E%3C/svg%3E" />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@700;800&display=swap" rel="stylesheet" />
  <style>
    :root { --bg:#F6F8FC; --surface:#FFF; --muted:#EEF2F7; --border:rgba(15,23,42,.09); --brand:#E11D2E; --brand-grad:linear-gradient(135deg,#EF233C,#C81E2B); --ink:#0F172A; --ink2:#475569; --ink3:#94A3B8; }
    *,*::before,*::after { box-sizing:border-box; margin:0; padding:0; }
    body { font-family:'Inter',system-ui,sans-serif; background:var(--bg); color:var(--ink); padding-bottom:44px; }
    h1,h2,h3,h4 { font-family:'Plus Jakarta Sans','Inter',sans-serif; }
    a { color:inherit; text-decoration:none; }
    button,input,select,textarea { font-family:inherit; outline:none; }
    .container { width:100%; max-width:1080px; margin:0 auto; padding:0 16px; }
    .site-header { position:sticky; top:0; z-index:90; background:#fff; border-bottom:1px solid var(--border); }
    .header-inner { height:64px; display:flex; align-items:center; justify-content:space-between; gap:10px; }
    .brand { display:flex; align-items:center; gap:10px; }
    .brand-mark { width:36px; height:36px; border-radius:10px; background:var(--brand-grad); display:flex; align-items:center; justify-content:center; }
    .brand-title { font-family:'Plus Jakarta Sans',sans-serif; font-size:17px; font-weight:800; }
    .brand-title span { color:var(--brand); }
    .badge { padding:5px 12px; border-radius:999px; font-size:12px; font-weight:700; background:var(--muted); }
    .btn { display:inline-flex; align-items:center; justify-content:center; gap:6px; border-radius:10px; padding:10px 16px; font-size:13.5px; font-weight:600; cursor:pointer; border:none; transition:transform .15s; }
    .btn:active { transform:scale(.97); }
    .btn-primary { background:var(--brand-grad); color:#fff; }
    .btn-dark { background:var(--ink); color:#fff; }
    .btn-ghost { background:#fff; color:var(--ink); border:1px solid rgba(15,23,42,.16); }
    .card { background:#fff; border:1px solid var(--border); border-radius:18px; padding:20px; margin-bottom:20px; box-shadow:0 4px 16px rgba(15,23,42,.04); }
    .stats { display:grid; grid-template-columns:repeat(2,1fr); gap:12px; margin-bottom:20px; }
    @media(min-width:768px){ .stats { grid-template-columns:repeat(4,1fr); } }
    .stat { background:#fff; border:1px solid var(--border); border-radius:14px; padding:16px; }
    .stat-lbl { font-size:11.5px; font-weight:700; color:var(--ink3); text-transform:uppercase; }
    .stat-val { font-size:24px; font-weight:800; margin-top:4px; }
    .tabs { display:flex; gap:8px; overflow-x:auto; margin-bottom:18px; padding-bottom:4px; }
    .tab { flex-shrink:0; padding:8px 16px; border-radius:999px; border:1px solid var(--border); background:#fff; color:var(--ink2); font-size:13px; font-weight:600; cursor:pointer; }
    .tab.active { background:var(--ink); border-color:var(--ink); color:#fff; }
    .grid-2 { display:grid; grid-template-columns:1fr; gap:12px; }
    @media(min-width:680px){ .grid-2 { grid-template-columns:1fr 1fr; } }
    .form-group { margin-bottom:14px; }
    .form-label { display:block; font-size:13px; font-weight:700; margin-bottom:6px; }
    .form-control { width:100%; padding:10px 13px; border:1.5px solid rgba(15,23,42,.15); border-radius:10px; font-size:14px; }
    .form-control:focus { border-color:var(--brand); }
    .list { display:flex; flex-direction:column; gap:10px; }
    .row-item { background:#fff; border:1px solid var(--border); border-radius:12px; padding:12px; display:flex; align-items:center; gap:12px; }
    .thumb { width:48px; height:68px; border-radius:8px; object-fit:cover; background:var(--muted); flex-shrink:0; }
    .row-info { flex:1; min-width:0; }
    .row-info h4 { font-size:14px; font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    .row-info p { font-size:12px; color:var(--ink2); }
    .tmdb-item { display:flex; align-items:center; gap:10px; padding:8px; border:1px solid var(--border); border-radius:10px; margin-top:8px; background:var(--bg); }
    .tmdb-item img { width:38px; height:56px; object-fit:cover; border-radius:6px; }
    .toast-wrap { position:fixed; top:76px; right:16px; z-index:300; display:flex; flex-direction:column; gap:8px; }
    .toast { background:var(--ink); color:#fff; padding:12px 16px; border-radius:12px; font-size:13px; font-weight:600; border-left:4px solid var(--brand); }
    .toast.success { border-left-color:#10B981; }
  </style>
  <script src="https://www.gstatic.com/firebasejs/10.12.5/firebase-app-compat.js"></script>
  <script src="https://www.gstatic.com/firebasejs/10.12.5/firebase-auth-compat.js"></script>
  <script src="https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore-compat.js"></script>
</head>
<body>
  <header class="site-header">
    <div class="container header-inner">
      <a href="index.html" class="brand">
        <div class="brand-mark"><svg width="18" height="18" viewBox="0 0 24 24" fill="#FFF"><polygon points="6 4 20 12 6 20 6 4"/></svg></div>
        <span class="brand-title">NEXITE<span>ADMIN</span></span>
      </a>
      <div style="display:flex; align-items:center; gap:8px;">
        <span class="badge" id="syncBadge">Checking...</span>
        <a href="index.html" class="btn btn-ghost">Live Site</a>
      </div>
    </div>
  </header>

  <main class="container" style="margin-top:24px;">
    <section id="loginGate" class="card" style="max-width:430px; margin:30px auto;">
      <h2 style="font-size:20px; font-weight:800; margin-bottom:6px;">Admin Sign In</h2>
      <p style="font-size:13.5px; color:var(--ink2); margin-bottom:16px;">Enter your Admin PIN or sign in with an authorized Google account.</p>
      <form onsubmit="unlockPin(event)">
        <div class="form-group"><label class="form-label">Admin PIN</label><input type="password" id="pinInput" class="form-control" placeholder="Enter PIN" required /></div>
        <button type="submit" class="btn btn-primary" style="width:100%; height:44px; margin-bottom:10px;">Unlock Dashboard</button>
      </form>
      <button type="button" class="btn btn-ghost" style="width:100%; height:44px;" onclick="unlockGoogle()">Sign in with Google Admin</button>
    </section>

    <div id="dashboard" style="display:none;">
      <div class="stats">
        <div class="stat"><div class="stat-lbl">Movies</div><div class="stat-val" id="sMovies">0</div></div>
        <div class="stat"><div class="stat-lbl">Requests</div><div class="stat-val" id="sReqs">0</div></div>
        <div class="stat"><div class="stat-lbl">TMDB API</div><div class="stat-val" id="sTmdb" style="font-size:16px;margin-top:10px;">—</div></div>
        <div class="stat"><div class="stat-lbl">Storage</div><div class="stat-val" id="sCloud" style="font-size:16px;margin-top:10px;">—</div></div>
      </div>

      <div class="tabs">
        <button class="tab active" data-t="add" onclick="openTab('add',this)">Add / Edit Movie</button>
        <button class="tab" data-t="manage" onclick="openTab('manage',this)">Manage Library</button>
        <button class="tab" data-t="requests" onclick="openTab('requests',this)">User Requests</button>
        <button class="tab" data-t="branding" onclick="openTab('branding',this)">Branding &amp; Logo</button>
      </div>

      <section id="tab-add" class="card">
        <h3 style="font-size:17px; font-weight:800; margin-bottom:14px;">Publish Movie</h3>
        <div style="background:var(--bg); border:1px solid var(--border); border-radius:12px; padding:14px; margin-bottom:18px;">
          <label class="form-label">1-Click TMDB Auto-Fill</label>
          <div style="display:flex; gap:8px;">
            <input type="text" id="tmdbQuery" class="form-control" placeholder="Search movie title on TMDB..." />
            <button type="button" class="btn btn-dark" onclick="searchTmdb()">Fetch</button>
          </div>
          <div id="tmdbResults"></div>
        </div>

        <form id="movieForm" onsubmit="saveMovie(event)">
          <input type="hidden" id="editId" value="" />
          <div class="grid-2">
            <div class="form-group"><label class="form-label">Title *</label><input type="text" id="mTitle" class="form-control" required /></div>
            <div class="form-group"><label class="form-label">TMDB ID (Optional)</label><input type="text" id="mTmdbId" class="form-control" /></div>
          </div>
          <div class="grid-2">
            <div class="form-group"><label class="form-label">Year</label><input type="text" id="mYear" class="form-control" value="2026" /></div>
            <div class="form-group"><label class="form-label">Rating</label><input type="text" id="mRating" class="form-control" value="8.2" /></div>
          </div>
          <div class="grid-2">
            <div class="form-group"><label class="form-label">Language</label><input type="text" id="mLanguage" class="form-control" value="Hindi" /></div>
            <div class="form-group"><label class="form-label">Category</label><select id="mCategory" class="form-control"><option value="Hindi">Hindi</option><option value="Action">Action</option><option value="Sci-Fi">Sci-Fi</option><option value="Thriller">Thriller</option><option value="Comedy">Comedy</option><option value="Animation">Animation</option></select></div>
          </div>
          <div class="grid-2">
            <div class="form-group"><label class="form-label">Poster URL *</label><input type="url" id="mPoster" class="form-control" required /></div>
            <div class="form-group"><label class="form-label">Backdrop URL</label><input type="url" id="mBackdrop" class="form-control" /></div>
          </div>
          <div class="form-group"><label class="form-label">Overview</label><textarea id="mOverview" class="form-control" rows="3"></textarea></div>

          <hr style="border:none; border-top:1px solid var(--border); margin:16px 0;" />
          <h4 style="font-size:15px; font-weight:800; color:var(--brand); margin-bottom:12px;">Stream &amp; Direct Download URLs</h4>
          <div class="grid-2">
            <div class="form-group"><label class="form-label">Stream URL (.mp4 / .m3u8 / embed)</label><input type="url" id="mStream" class="form-control" /></div>
            <div class="form-group"><label class="form-label">YouTube Trailer ID</label><input type="text" id="mTrailer" class="form-control" /></div>
          </div>
          <div class="grid-2">
            <div class="form-group"><label class="form-label">480p Download URL</label><input type="url" id="mDl480" class="form-control" /></div>
            <div class="form-group"><label class="form-label">480p Size</label><input type="text" id="mSize480" class="form-control" value="450 MB" /></div>
          </div>
          <div class="grid-2">
            <div class="form-group"><label class="form-label">720p Download URL</label><input type="url" id="mDl720" class="form-control" /></div>
            <div class="form-group"><label class="form-label">720p Size</label><input type="text" id="mSize720" class="form-control" value="1.1 GB" /></div>
          </div>
          <div class="grid-2">
            <div class="form-group"><label class="form-label">1080p Download URL</label><input type="url" id="mDl1080" class="form-control" /></div>
            <div class="form-group"><label class="form-label">1080p Size</label><input type="text" id="mSize1080" class="form-control" value="2.3 GB" /></div>
          </div>
          <div class="form-group" style="display:flex; align-items:center; gap:8px;">
            <input type="checkbox" id="mFeatured" style="width:18px; height:18px;" />
            <label for="mFeatured" style="font-size:14px; font-weight:700;">Feature in Hero Slider</label>
          </div>
          <div style="display:flex; gap:10px;">
            <button type="submit" class="btn btn-primary" id="saveBtn">Publish Movie</button>
            <button type="button" class="btn btn-ghost" onclick="resetForm()">Reset</button>
          </div>
        </form>
      </section>

      <section id="tab-manage" class="card" style="display:none;">
        <h3 style="font-size:17px; font-weight:800; margin-bottom:14px;">Published Movies</h3>
        <div id="moviesList" class="list"></div>
      </section>

      <section id="tab-requests" class="card" style="display:none;">
        <h3 style="font-size:17px; font-weight:800; margin-bottom:14px;">Movie Requests</h3>
        <div id="reqsList" class="list"></div>
      </section>

      <section id="tab-branding" class="card" style="display:none;">
        <h3 style="font-size:17px; font-weight:800; margin-bottom:14px;">App Branding &amp; Links</h3>
        <form onsubmit="saveBranding(event)">
          <div class="form-group"><label class="form-label">App Name</label><input type="text" id="sName" class="form-control" /></div>
          <div class="form-group"><label class="form-label">Custom Logo URL (Leave blank for built-in logo)</label><input type="text" id="sLogo" class="form-control" placeholder="https://..." /></div>
          <div class="grid-2">
            <div class="form-group"><label class="form-label">Telegram URL</label><input type="url" id="sTg" class="form-control" /></div>
            <div class="form-group"><label class="form-label">Instagram URL</label><input type="url" id="sIg" class="form-control" /></div>
          </div>
          <button type="submit" class="btn btn-primary">Save Settings</button>
        </form>
      </section>
    </div>
  </main>

  <div class="toast-wrap" id="toastWrap"></div>
  <script src="config.js"></script>
  <script>
  (function () {
    const FALLBACK = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 600'%3E%3Crect width='400' height='600' fill='%230F172A'/%3E%3C/svg%3E";
    const CFG = window.NEXITE_CONFIG || { APP_NAME: "Nexitecinema", ADMIN_PIN: "2026" };
    const TMDB = "https://api.themoviedb.org/3";
    const LS = { MOVIES: "nx_movies_v4", SET: "nx_settings_v4", REQ: "nx_requests_v4" };
    let db = null, auth = null, fbReady = false, movies = [], reqs = [];

    document.addEventListener("DOMContentLoaded", async () => {
      try {
        const fb = CFG.FIREBASE;
        if (fb?.apiKey && fb?.projectId && window.firebase) {
          if (!firebase.apps.length) firebase.initializeApp(fb);
          db = firebase.firestore(); auth = firebase.auth(); fbReady = true;
          const res = await auth.getRedirectResult().catch(() => null);
          if (res?.user) verifyAdminEmail(res.user);
        }
      } catch {}
      document.getElementById("syncBadge").innerHTML = fbReady ? '<span style="color:#059669;">Cloud Sync</span>' : '<span style="color:#D97706;">Device Storage</span>';
      document.getElementById("sTmdb").textContent = CFG.TMDB_API_KEY ? "Connected" : "Not Set";
      document.getElementById("sCloud").textContent = fbReady ? "Firebase" : "Local";
      if (sessionStorage.getItem("nx_admin_v4") === "1") enterDash();
    });

    function verifyAdminEmail(u) {
      const em = (u.email || "").toLowerCase();
      if ((CFG.ADMIN_EMAILS || []).map(x => x.toLowerCase()).includes(em)) {
        sessionStorage.setItem("nx_admin_v4", "1");
        enterDash();
        toast("Signed in as Admin!", "success");
      } else {
        auth.signOut();
        toast("Email not listed in ADMIN_EMAILS.");
      }
    }

    window.unlockPin = e => {
      e.preventDefault();
      if (document.getElementById("pinInput").value.trim() === String(CFG.ADMIN_PIN || "2026")) {
        sessionStorage.setItem("nx_admin_v4", "1");
        enterDash();
        toast("Dashboard unlocked!", "success");
      } else toast("Incorrect Admin PIN.");
    };

    window.unlockGoogle = async () => {
      if (!fbReady || !auth) { toast("Configure Firebase in config.js or use your PIN."); return; }
      const provider = new firebase.auth.GoogleAuthProvider();
      try {
        const res = await auth.signInWithPopup(provider);
        verifyAdminEmail(res.user);
      } catch (e) {
        if (["auth/popup-blocked", "auth/operation-not-supported-in-this-environment"].includes(e.code)) {
          await auth.signInWithRedirect(provider);
        } else toast(e.message || "Google sign-in failed.");
      }
    };

    async function enterDash() {
      document.getElementById("loginGate").style.display = "none";
      document.getElementById("dashboard").style.display = "block";
      await loadData();
      const s = Object.assign({}, CFG, JSON.parse(localStorage.getItem(LS.SET) || "{}"));
      document.getElementById("sName").value = s.APP_NAME || "Nexitecinema";
      document.getElementById("sLogo").value = s.LOGO_URL || "";
      document.getElementById("sTg").value = s.TELEGRAM_URL || "";
      document.getElementById("sIg").value = s.INSTAGRAM_URL || "";
    }

    function getLocal() {
      const s = JSON.parse(localStorage.getItem(LS.MOVIES) || "[]");
      return s.length ? s : [...(window.NEXITE_CATALOG || [])];
    }

    async function loadData() {
      if (fbReady && db) {
        try { movies = (await db.collection("movies").orderBy("createdAt", "desc").get()).docs.map(d => ({ id: d.id, ...d.data() })); } catch { movies = getLocal(); }
        try { reqs = (await db.collection("requests").orderBy("createdAt", "desc").get()).docs.map(d => ({ id: d.id, ...d.data() })); } catch { reqs = JSON.parse(localStorage.getItem(LS.REQ) || "[]"); }
      } else {
        movies = getLocal();
        reqs = JSON.parse(localStorage.getItem(LS.REQ) || "[]");
      }
      document.getElementById("sMovies").textContent = movies.length;
      document.getElementById("sReqs").textContent = reqs.length;
      renderMovies();
      renderReqs();
    }

    window.openTab = (t, btn) => {
      ["add", "manage", "requests", "branding"].forEach(k => document.getElementById("tab-" + k).style.display = k === t ? "block" : "none");
      document.querySelectorAll(".tab").forEach(b => b.classList.remove("active"));
      if (btn) btn.classList.add("active");
    };

    window.searchTmdb = async () => {
      const q = document.getElementById("tmdbQuery").value.trim(), out = document.getElementById("tmdbResults");
      if (!q) return;
      if (!CFG.TMDB_API_KEY) { out.innerHTML = '<p style="font-size:12px;color:#E11D2E;margin-top:8px;">Add TMDB_API_KEY in config.js first.</p>'; return; }
      out.innerHTML = '<p style="font-size:12px;margin-top:8px;">Searching TMDB...</p>';
      try {
        const items = ((await (await fetch(`${TMDB}/search/movie?api_key=${CFG.TMDB_API_KEY}&query=${encodeURIComponent(q)}`)).json()).results || []).slice(0, 5);
        out.innerHTML = items.length ? "" : '<p style="font-size:12px;margin-top:8px;">No movies found.</p>';
        items.forEach(m => {
          const d = document.createElement("div"); d.className = "tmdb-item";
          const poster = m.poster_path ? "https://image.tmdb.org/t/p/w500" + m.poster_path : FALLBACK;
          const bg = m.backdrop_path ? "https://image.tmdb.org/t/p/w1280" + m.backdrop_path : poster;
          d.innerHTML = `<img src="${poster}" alt="" /><div style="flex:1;min-width:0;"><div style="font-size:13px;font-weight:700;">${esc(m.title)}</div><div style="font-size:12px;color:#64748B;">${(m.release_date||"").slice(0,4)} • ★ ${Number(m.vote_average||7).toFixed(1)}</div></div><button type="button" class="btn btn-primary" style="padding:6px 12px;font-size:12px;">Fill</button>`;
          d.querySelector("button").onclick = () => {
            document.getElementById("mTitle").value = m.title || "";
            document.getElementById("mTmdbId").value = m.id || "";
            document.getElementById("mYear").value = (m.release_date || "2026").slice(0, 4);
            document.getElementById("mRating").value = Number(m.vote_average || 7.5).toFixed(1);
            document.getElementById("mLanguage").value = m.original_language === "hi" ? "Hindi" : (m.original_language || "EN").toUpperCase();
            document.getElementById("mPoster").value = poster;
            document.getElementById("mBackdrop").value = bg;
            document.getElementById("mOverview").value = m.overview || "";
            out.innerHTML = "";
            toast("Movie details filled!", "success");
          };
          out.appendChild(d);
        });
      } catch { out.innerHTML = '<p style="font-size:12px;color:#E11D2E;margin-top:8px;">Search failed.</p>'; }
    };

    window.saveMovie = async e => {
      e.preventDefault();
      const editId = document.getElementById("editId").value, downloads = {};
      const u4 = document.getElementById("mDl480").value.trim(), u7 = document.getElementById("mDl720").value.trim(), u10 = document.getElementById("mDl1080").value.trim();
      if (u4) downloads["480p"] = { url: u4, size: document.getElementById("mSize480").value.trim() || "450 MB" };
      if (u7) downloads["720p"] = { url: u7, size: document.getElementById("mSize720").value.trim() || "1.1 GB" };
      if (u10) downloads["1080p"] = { url: u10, size: document.getElementById("mSize1080").value.trim() || "2.3 GB" };
      const cat = document.getElementById("mCategory").value;
      const obj = {
        title: document.getElementById("mTitle").value.trim(),
        tmdbId: document.getElementById("mTmdbId").value.trim(),
        year: document.getElementById("mYear").value.trim() || "2026",
        rating: document.getElementById("mRating").value.trim() || "8.0",
        language: document.getElementById("mLanguage").value.trim() || "Hindi",
        category: cat, genres: [cat],
        poster: document.getElementById("mPoster").value.trim(),
        backdrop: document.getElementById("mBackdrop").value.trim() || document.getElementById("mPoster").value.trim(),
        overview: document.getElementById("mOverview").value.trim(),
        streamUrl: document.getElementById("mStream").value.trim(),
        trailerKey: document.getElementById("mTrailer").value.trim(),
        downloads, featured: document.getElementById("mFeatured").checked, createdAt: Date.now()
      };
      if (fbReady && db) {
        try { editId ? await db.collection("movies").doc(editId).set(obj, { merge: true }) : await db.collection("movies").add(obj); }
        catch (err) { toast(err.message); return; }
      } else {
        const list = getLocal();
        if (editId) { const i = list.findIndex(x => x.id === editId); if (i >= 0) list[i] = { ...obj, id: editId }; }
        else list.unshift({ ...obj, id: "nx-" + Date.now() });
        localStorage.setItem(LS.MOVIES, JSON.stringify(list));
      }
      resetForm();
      await loadData();
      toast(editId ? "Movie updated!" : "Movie published!", "success");
    };

    window.resetForm = () => {
      document.getElementById("movieForm").reset();
      document.getElementById("editId").value = "";
      document.getElementById("saveBtn").textContent = "Publish Movie";
    };

    function renderMovies() {
      const w = document.getElementById("moviesList");
      w.innerHTML = "";
      if (!movies.length) { w.innerHTML = '<p style="color:var(--ink2);font-size:13.5px;">No movies published yet.</p>'; return; }
      movies.forEach(m => {
        const row = document.createElement("div"); row.className = "row-item";
        row.innerHTML = `<img class="thumb" src="${esc(m.poster||FALLBACK)}" alt="" /><div class="row-info"><h4>${esc(m.title)} (${esc(m.year)})</h4><p>${esc(m.language)} • ${Object.keys(m.downloads||{}).length} download links</p></div>`;
        const eBtn = document.createElement("button"); eBtn.className = "btn btn-ghost"; eBtn.textContent = "Edit"; eBtn.onclick = () => editMovie(m);
        const dBtn = document.createElement("button"); dBtn.className = "btn btn-ghost"; dBtn.style.color = "var(--brand)"; dBtn.textContent = "Delete"; dBtn.onclick = () => delMovie(m.id);
        row.append(eBtn, dBtn);
        w.appendChild(row);
      });
    }

    function editMovie(m) {
      document.getElementById("editId").value = m.id;
      document.getElementById("mTitle").value = m.title || "";
      document.getElementById("mTmdbId").value = m.tmdbId || "";
      document.getElementById("mYear").value = m.year || "2026";
      document.getElementById("mRating").value = m.rating || "8.0";
      document.getElementById("mLanguage").value = m.language || "Hindi";
      document.getElementById("mCategory").value = m.category || "Hindi";
      document.getElementById("mPoster").value = m.poster || "";
      document.getElementById("mBackdrop").value = m.backdrop || "";
      document.getElementById("mOverview").value = m.overview || "";
      document.getElementById("mStream").value = m.streamUrl || "";
      document.getElementById("mTrailer").value = m.trailerKey || "";
      document.getElementById("mDl480").value = m.downloads?.["480p"]?.url || "";
      document.getElementById("mSize480").value = m.downloads?.["480p"]?.size || "450 MB";
      document.getElementById("mDl720").value = m.downloads?.["720p"]?.url || "";
      document.getElementById("mSize720").value = m.downloads?.["720p"]?.size || "1.1 GB";
      document.getElementById("mDl1080").value = m.downloads?.["1080p"]?.url || "";
      document.getElementById("mSize1080").value = m.downloads?.["1080p"]?.size || "2.3 GB";
      document.getElementById("mFeatured").checked = Boolean(m.featured);
      document.getElementById("saveBtn").textContent = "Update Movie";
      openTab("add", document.querySelector('.tab[data-t="add"]'));
      window.scrollTo({ top: 0, behavior: "smooth" });
    }

    async function delMovie(id) {
      if (!confirm("Delete this movie?")) return;
      if (fbReady && db) await db.collection("movies").doc(id).delete();
      else localStorage.setItem(LS.MOVIES, JSON.stringify(getLocal().filter(x => x.id !== id)));
      await loadData();
      toast("Movie deleted.");
    }

    function renderReqs() {
      const w = document.getElementById("reqsList");
      w.innerHTML = "";
      if (!reqs.length) { w.innerHTML = '<p style="color:var(--ink2);font-size:13.5px;">No user requests yet.</p>'; return; }
      reqs.forEach(r => {
        const row = document.createElement("div"); row.className = "row-item";
        row.innerHTML = `<div class="row-info"><h4>${esc(r.title)} (${esc(r.year)})</h4><p>${esc(r.language)} • By ${esc(r.user||"Guest")}</p></div>`;
        const b = document.createElement("button"); b.className = "btn btn-ghost"; b.textContent = "Done"; b.onclick = () => delReq(r.id);
        row.appendChild(b); w.appendChild(row);
      });
    }

    async function delReq(id) {
      if (fbReady && db) { try { await db.collection("requests").doc(id).delete(); } catch {} }
      localStorage.setItem(LS.REQ, JSON.stringify(JSON.parse(localStorage.getItem(LS.REQ) || "[]").filter(x => x.id !== id)));
      await loadData();
      toast("Request resolved.", "success");
    }

    window.saveBranding = async e => {
      e.preventDefault();
      const p = {
        APP_NAME: document.getElementById("sName").value.trim() || "Nexitecinema",
        LOGO_URL: document.getElementById("sLogo").value.trim(),
        TELEGRAM_URL: document.getElementById("sTg").value.trim(),
        INSTAGRAM_URL: document.getElementById("sIg").value.trim()
      };
      localStorage.setItem(LS.SET, JSON.stringify(p));
      if (fbReady && db) { try { await db.collection("settings").doc("branding").set(p, { merge: true }); } catch {} }
      toast("Branding saved!", "success");
    };

    function toast(msg, type = "") {
      const w = document.getElementById("toastWrap"), el = document.createElement("div");
      el.className = "toast " + type; el.textContent = msg; w.appendChild(el);
      setTimeout(() => el.remove(), 3200);
    }
    function esc(s) { return String(s || "").replace(/[&<>"']/g, m => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" })[m]); }
  })();
  </script>
</body>
</html>
