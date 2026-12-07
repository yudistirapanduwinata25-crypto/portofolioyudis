/* =========================================
   YUDIS TIRA — PORTFOLIO INTERACTIONS
========================================= */

/* Click sound: Web Audio API, tanpa file audio tambahan */
let soundEnabled = true;
let audioContext = null;

function playClickSound() {
  if (!soundEnabled) return;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;

  if (!audioContext) audioContext = new AudioContextClass();
  if (audioContext.state === "suspended") audioContext.resume();

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const now = audioContext.currentTime;

  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(680, now);
  oscillator.frequency.exponentialRampToValueAtTime(360, now + 0.11);
  gain.gain.setValueAtTime(0.075, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(now);
  oscillator.stop(now + 0.14);
}

/* Preloader */
document.body.classList.add("loading");
const preloader = document.getElementById("preloader");
const loadPercent = document.getElementById("loadPercent");
const loaderProgress = document.getElementById("loaderProgress");
const loaderText = document.getElementById("loaderText");

function finishLoading() {
  if (!preloader) {
    document.body.classList.remove("loading");
    return;
  }
  preloader.classList.add("hide");
  document.body.classList.remove("loading");
}

if (preloader && loadPercent && loaderProgress && loaderText) {
  let progress = 0;
  const loadingInterval = window.setInterval(() => {
    progress = Math.min(100, progress + Math.floor(Math.random() * 5) + 2);
    loadPercent.textContent = progress;
    loaderProgress.style.width = `${progress}%`;

    if (progress >= 100) {
      window.clearInterval(loadingInterval);
      loaderText.textContent = "Selamat datang!";
      window.setTimeout(finishLoading, 450);
    }
  }, 38);
} else {
  document.body.classList.remove("loading");
}

/* Sound toggle + delegated click sounds */
const soundToggle = document.getElementById("soundToggle");
if (soundToggle) {
  soundToggle.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundToggle.textContent = soundEnabled ? "♫" : "♪";
    soundToggle.setAttribute("aria-label", soundEnabled ? "Matikan suara" : "Nyalakan suara");
    soundToggle.title = soundEnabled ? "Matikan suara" : "Nyalakan suara";
    if (soundEnabled) playClickSound();
  });
}

document.addEventListener("click", (event) => {
  const target = event.target.closest(".nav-link, .btn, .tab, .project-link, .socials a, .back-to-top");
  if (target && target.id !== "soundToggle") playClickSound();
});

/* Navbar active state */
const navLinks = [...document.querySelectorAll(".nav-link")];
const sections = [...document.querySelectorAll("section[id]")];

function updateActiveMenu() {
  let activeId = "home";
  const marker = window.scrollY + window.innerHeight * 0.35;

  sections.forEach((section) => {
    if (marker >= section.offsetTop) activeId = section.id;
  });

  navLinks.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === `#${activeId}`);
  });
}

/* Scroll progress + back to top */
const scrollProgress = document.getElementById("scrollProgress");
const backToTop = document.getElementById("backToTop");

function updateScrollUI() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const percent = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  if (scrollProgress) scrollProgress.style.width = `${percent}%`;
  if (backToTop) backToTop.classList.toggle("show", window.scrollY > 450);
  updateActiveMenu();
}

window.addEventListener("scroll", updateScrollUI, { passive: true });
window.addEventListener("resize", updateScrollUI);
updateScrollUI();

if (backToTop) {
  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

/* Reveal animation */
const revealTargets = document.querySelectorAll(
  ".hero-content, .hero-card-wrap, .about-grid > *, .info-card, .stats > div, .section-heading, .project-card, .certificate, .achievement-card, .tech-grid > div, .contact-info, .contact-form"
);
revealTargets.forEach((element, index) => {
  element.classList.add("reveal");
  element.style.setProperty("--reveal-delay", `${(index % 4) * 90}ms`);
});

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealTargets.forEach((element) => revealObserver.observe(element));
} else {
  revealTargets.forEach((element) => element.classList.add("visible"));
}

/* Portfolio tabs */
const tabs = document.querySelectorAll(".tab");
const tabContents = document.querySelectorAll(".tab-content");

tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const targetId = tab.dataset.tab;
    tabs.forEach((item) => {
      item.classList.remove("active");
      item.setAttribute("aria-selected", "false");
    });
    tabContents.forEach((content) => content.classList.remove("active"));
    tab.classList.add("active");
    tab.setAttribute("aria-selected", "true");
    document.getElementById(targetId)?.classList.add("active");
  });
});

/* Starfield background */
const canvas = document.getElementById("stars");
if (canvas) {
  const ctx = canvas.getContext("2d");
  let stars = [];
  let animationFrame;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    stars = Array.from({ length: Math.min(130, Math.floor(window.innerWidth / 9)) }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      radius: Math.random() * 1.4 + 0.25,
      speed: Math.random() * 0.22 + 0.04,
      alpha: Math.random() * 0.65 + 0.2
    }));
  }

  function animateStars() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    stars.forEach((star) => {
      star.y += star.speed;
      if (star.y > window.innerHeight) {
        star.y = -2;
        star.x = Math.random() * window.innerWidth;
      }
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(155, 190, 255, ${star.alpha})`;
      ctx.fill();
    });
    animationFrame = window.requestAnimationFrame(animateStars);
  }

  resizeCanvas();
  animateStars();
  window.addEventListener("resize", resizeCanvas);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) window.cancelAnimationFrame(animationFrame);
    else animateStars();
  });
}

/* Flip kartu profil: foto di depan, QR Instagram di belakang */
const profileCard = document.getElementById("profileCard");

if (profileCard) {
  function flipProfileCard() {
    const flipped = profileCard.classList.toggle("flipped");
    profileCard.setAttribute("aria-pressed", String(flipped));
    profileCard.setAttribute(
      "aria-label",
      flipped ? "Sisi QR Instagram. Klik untuk kembali ke foto" : "Sisi foto profil. Klik untuk melihat QR Instagram"
    );
    playClickSound();
  }

  profileCard.addEventListener("click", (event) => {
    // Biarkan tautan Instagram di sisi belakang tetap bisa dibuka.
    if (event.target.closest("a")) return;
    flipProfileCard();
  });

  profileCard.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      flipProfileCard();
    }
  });
}

/* Contact form: opens the user's email app.
   GANTI alamat di bawah dengan email aktif kamu. */
const contactForm = document.getElementById("contactForm");
if (contactForm) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = document.getElementById("name")?.value.trim();
    const email = document.getElementById("email")?.value.trim();
    const message = document.getElementById("message")?.value.trim();

    if (!name || !email || !message) {
      window.alert("Mohon lengkapi semua data terlebih dahulu.");
      return;
    }

    const destination = "emailkamu@gmail.com";
    const subject = encodeURIComponent(`Pesan portfolio dari ${name}`);
    const body = encodeURIComponent(`Nama: ${name}\nEmail: ${email}\n\nPesan:\n${message}`);
    window.location.href = `mailto:${destination}?subject=${subject}&body=${body}`;
  });
}

/* FITUR TAMBAH ACHIEVEMENT */
(() => {
  const form = document.getElementById("achievementForm");
  const list = document.getElementById("achievementList");
  const count = document.getElementById("achievementCount");
  const notice = document.getElementById("achievementNotice");

  if (!form || !list || !count) return;

  const STORAGE_KEY = "yudistiraPortfolioAchievements";
  let achievements = [];

  try {
    achievements = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(achievements)) achievements = [];
  } catch {
    achievements = [];
  }

  const escapeHTML = (value) => String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  }[char]));

  function saveAchievements() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(achievements));
      return true;
    } catch {
      alert("Penyimpanan penuh. Gunakan gambar yang lebih kecil.");
      return false;
    }
  }

  
function renderAchievements() {
  count.textContent = `${achievements.length} sertifikat`;

  if (achievements.length === 0) {
    list.innerHTML = `
      <div class="achievement-empty">
        <span>🏆</span>
        <h3>Belum ada sertifikat</h3>
        <p>Sertifikat pencapaianmu akan muncul di sini.</p>
      </div>`;
    return;
  }

  list.innerHTML = achievements.map(item => `
    <article class="certificate-card">

      <div class="certificate-frame">
        <div class="certificate-inner">

          <div class="certificate-top">
            <span>✦</span>
            <span>✦</span>
            <span>✦</span>
          </div>

          <div class="certificate-seal">🏅</div>

          <p class="certificate-subtitle">CERTIFICATE OF ACHIEVEMENT</p>

          <h2>${escapeHTML(item.title)}</h2>

          <div class="certificate-line"></div>

          <p class="certificate-description">
            ${escapeHTML(item.description)}
          </p>

          ${item.image ? `
            <img class="certificate-image"
              src="${item.image}" alt="Foto sertifikat">
          ` : ""}

          <p class="certificate-date">
            Diberikan pada ${escapeHTML(item.date || "-")}
          </p>

          <div class="certificate-bottom">
            <span>YUDISTIRA PANDUWINATA</span>
            <span>✦</span>
          </div>

        </div>
      </div>

      <button class="achievement-delete"
        type="button"
        data-delete-achievement="${escapeHTML(item.id)}">
        Hapus Sertifikat
      </button>

    </article>
  `).join("");
}

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const title = document.getElementById("achievementTitle").value.trim();
    const date = document.getElementById("achievementDate").value;
    const description = document.getElementById("achievementDescription").value.trim();
    const imageInput = document.getElementById("achievementImage");
    const file = imageInput.files[0];

    if (!title || !description) {
      notice.textContent = "Nama dan deskripsi wajib diisi.";
      return;
    }

    if (file && !file.type.startsWith("image/")) {
      notice.textContent = "File harus berupa gambar.";
      return;
    }

    if (file && file.size > 2 * 1024 * 1024) {
      notice.textContent = "Ukuran gambar maksimal 2 MB.";
      return;
    }

    let image = "";

    if (file) {
      image = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      }).catch(() => "");

      if (!image) {
        notice.textContent = "Gambar gagal dibaca.";
        return;
      }
    }

    const achievement = {
      id: Date.now().toString(),
      title,
      date,
      description,
      image
    };

    achievements.unshift(achievement);

    if (!saveAchievements()) {
      achievements.shift();
      return;
    }

    form.reset();
    notice.textContent = "Achievement berhasil ditambahkan!";
    renderAchievements();
  });

  list.addEventListener("click", (event) => {
    const button = event.target.closest("[data-delete-achievement]");
    if (!button) return;

    const id = button.dataset.deleteAchievement;
    const target = achievements.find(item => item.id === id);

    if (!target || !confirm(`Hapus achievement "${target.title}"?`)) return;

    const previous = achievements;
    achievements = achievements.filter(item => item.id !== id);

    if (!saveAchievements()) {
      achievements = previous;
      return;
    }

    notice.textContent = "Achievement berhasil dihapus.";
    renderAchievements();
  });

  renderAchievements();
})();
