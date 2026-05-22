/**
 * NovaCore — Main JavaScript
 * Navigation, scroll animations, form handling, etc.
 */

document.addEventListener("DOMContentLoaded", () => {
  // --- Init language ---
  const savedLang = localStorage.getItem("nova-lang") || "zh";
  setLang(savedLang);

  // Language toggle
  document.getElementById("lang-btn").addEventListener("click", toggleLang);

  // --- DOM refs ---
  const nav = document.getElementById("nav");
  const navLinks = document.getElementById("nav-links");
  const menuBtn = document.getElementById("menu-btn");
  const scrollHint = document.getElementById("scroll-hint");
  const contactForm = document.getElementById("contact-form");
  const backToTop = document.getElementById("back-to-top");

  // --- Mobile menu ---
  menuBtn.addEventListener("click", () => {
    navLinks.classList.toggle("open");
  });

  // Close menu on link click
  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
    });
  });

  // --- Scroll hint ---
  scrollHint.addEventListener("click", () => {
    document.getElementById("about").scrollIntoView({ behavior: "smooth" });
  });

  // --- Nav scroll effect ---
  function updateNav() {
    const scrollY = window.scrollY;
    if (scrollY > 80) {
      nav.classList.add("scrolled");
    } else {
      nav.classList.remove("scrolled");
    }

    // Active section highlight
    const sections = document.querySelectorAll("section[id]");
    let currentId = "";

    sections.forEach((section) => {
      const rect = section.getBoundingClientRect();
      if (rect.top <= 120) {
        currentId = section.id;
      }
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.classList.toggle(
        "active",
        link.getAttribute("href") === `#${currentId}`,
      );
    });
  }

  window.addEventListener("scroll", updateNav, { passive: true });

  // --- Reveal on scroll ---
  const revealTargets = document.querySelectorAll(
    ".section, .case-card, .service-card, .pricing-card, .process-step, .stat-item, .contact-info-item, .about-title-col, .about-text-col",
  );
  // Start hidden
  revealTargets.forEach((el) => el.classList.add("reveal"));

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" },
  );

  revealTargets.forEach((el) => revealObserver.observe(el));

  // --- Number counter animation ---
  const statNums = document.querySelectorAll(".stat-num[data-target]");

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseInt(el.getAttribute("data-target"), 10);
          const duration = 2000;
          const startTime = performance.now();

          function updateCounter(now) {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
            el.textContent = Math.round(target * eased);
            if (progress < 1) {
              requestAnimationFrame(updateCounter);
            }
          }

          requestAnimationFrame(updateCounter);
          counterObserver.unobserve(el);
        }
      });
    },
    { threshold: 0.5 },
  );

  statNums.forEach((el) => counterObserver.observe(el));

  // --- Contact form ---
  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const message = document.getElementById("message").value.trim();

    if (!name || !email || !message) {
      showToast(t("toast.error"));
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast(
        currentLang === "zh"
          ? "请输入有效的邮箱地址。"
          : "Please enter a valid email address.",
      );
      return;
    }

    // Submit to Formspree
    const btn = contactForm.querySelector('button[type="submit"]');
    const originalText = btn.textContent;
    btn.textContent = currentLang === "zh" ? "发送中..." : "Sending...";
    btn.disabled = true;

    fetch("https://formspree.io/f/xredkgba", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name, email: email, message: message }),
    })
      .then(function (res) {
        if (res.ok) {
          showToast(t("toast.success"));
          contactForm.reset();
        } else {
          showToast(
            currentLang === "zh"
              ? "发送失败，请稍后重试。"
              : "Failed to send. Please try again.",
          );
        }
      })
      .catch(function () {
        showToast(
          currentLang === "zh"
            ? "网络错误，请稍后重试。"
            : "Network error. Please try again.",
        );
      })
      .finally(function () {
        btn.textContent = originalText;
        btn.disabled = false;
      });
  });

  // --- Back to top ---
  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Show/hide back to top
  window.addEventListener(
    "scroll",
    () => {
      backToTop.style.opacity = window.scrollY > 800 ? "1" : "0";
      backToTop.style.pointerEvents = window.scrollY > 800 ? "auto" : "none";
    },
    { passive: true },
  );

  // --- Toast ---
  function showToast(msg) {
    const toast = document.getElementById("toast");
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(() => {
      toast.classList.remove("show");
    }, 3000);
  }

  // --- Smooth scroll for anchor links (fallback for older browsers) ---
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      const targetId = this.getAttribute("href");
      if (targetId === "#") return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth" });
      }
    });
  });

  // ==========================================
  // Case Management
  // ==========================================

  const caseData = [
    {
      i18nPrefix: "cases.c1",
      tags: ["1000万+", "省级指挥中心"],
      images: [
        "assets/images/case1-1.jpg",
        "assets/images/case1-2.jpg",
        "assets/images/case1-3.jpg",
        "assets/images/case1-4.jpg",
      ],
    },
    {
      i18nPrefix: "cases.c2",
      tags: ["2000万+", "全省第一"],
      images: [
        "assets/images/case2-1.jpg",
        "assets/images/case2-2.jpg",
        "assets/images/case2-3.jpg",
        "assets/images/case2-4.jpg",
        "assets/images/case2-5.jpg",
        "assets/images/case2-6.jpg",
      ],
    },
    {
      i18nPrefix: "cases.c3",
      tags: ["200万+", "C级"],
      images: [
        "assets/images/case3-1.jpg",
        "assets/images/case3-2.jpg",
        "assets/images/case3-3.jpg",
        "assets/images/case3-4.jpg",
      ],
    },
    {
      i18nPrefix: "cases.c4",
      tags: ["2000万+", "B级"],
      images: [
        "assets/images/case4-1.jpg",
        "assets/images/case4-2.jpg",
        "assets/images/case4-3.jpg",
        "assets/images/case4-4.jpg",
        "assets/images/case4-5.jpg",
      ],
    },
    {
      i18nPrefix: "cases.c5",
      tags: ["200万+", "气象指挥"],
      images: [
        "assets/images/case5-1.jpg",
        "assets/images/case5-2.jpg",
        "assets/images/case5-3.jpg",
        "assets/images/case5-4.jpg",
        "assets/images/case5-5.jpg",
      ],
    },
    {
      i18nPrefix: "cases.c6",
      tags: ["1000万+", "等保三级"],
      images: [
        "assets/images/case6-1.jpg",
        "assets/images/case6-2.jpg",
        "assets/images/case6-3.jpg",
        "assets/images/case6-4.jpg",
        "assets/images/case6-5.jpg",
        "assets/images/case6-6.jpg",
        "assets/images/case6-7.jpg",
      ],
    },
    {
      i18nPrefix: "cases.c7",
      tags: ["200万+", "等保二级"],
      images: [
        "assets/images/case7-1.jpg",
        "assets/images/case7-2.jpg",
        "assets/images/case7-3.jpg",
        "assets/images/case7-4.jpg",
        "assets/images/case7-5.jpg",
        "assets/images/case7-6.jpg",
      ],
    },
    {
      i18nPrefix: "cases.c8",
      tags: ["2000万+", "文教行业"],
      images: [
        "assets/images/case8-1.jpg",
        "assets/images/case8-2.jpg",
        "assets/images/case8-3.jpg",
        "assets/images/case8-4.jpg",
        "assets/images/case8-5.jpg",
        "assets/images/case8-6.jpg",
        "assets/images/case8-7.jpg",
        "assets/images/case8-8.jpg",
        "assets/images/case8-9.jpg",
        "assets/images/case8-10.jpg",
        "assets/images/case8-11.jpg",
      ],
    },
    {
      i18nPrefix: "cases.c9",
      tags: ["100+㎡", "消防指挥"],
      images: [
        "assets/images/case9-1.jpg",
        "assets/images/case9-2.jpg",
        "assets/images/case9-3.jpg",
        "assets/images/case9-4.jpg",
      ],
    },
  ];

  const modal = document.getElementById("case-modal");
  const modalClose = document.getElementById("modal-close");
  const modalBackdrop = modal.querySelector(".case-modal-backdrop");
  const galleryMain = document.getElementById("gallery-main");
  const galleryPlaceholder = document.getElementById("gallery-placeholder");
  const galleryCounter = document.getElementById("gallery-counter");
  const galleryDots = document.getElementById("gallery-dots");
  const modalTags = document.getElementById("modal-tags");
  const modalTitle = document.getElementById("modal-title");
  const modalBody = document.getElementById("modal-body");
  const prevBtn = document.getElementById("gallery-prev");
  const nextBtn = document.getElementById("gallery-next");

  let currentCase = -1;
  let currentImage = 0;

  // Generate a theme-colored SVG placeholder for each case
  function placeholderSVG(index) {
    const colors = [
      "#00d4aa",
      "#c75b39",
      "#4a9eff",
      "#f0a040",
      "#8b5cf6",
      "#e8795c",
    ];
    const c = colors[index % colors.length];
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">' +
      '<rect width="800" height="500" fill="#0a0a12"/>' +
      '<rect x="120" y="140" width="560" height="240" rx="6" fill="none" stroke="' +
      c +
      '" stroke-width="1.5" opacity="0.3"/>' +
      '<rect x="160" y="180" width="48" height="48" rx="4" fill="' +
      c +
      '" opacity="0.08"/>' +
      '<rect x="220" y="180" width="48" height="48" rx="4" fill="' +
      c +
      '" opacity="0.06"/>' +
      '<rect x="280" y="180" width="48" height="48" rx="4" fill="' +
      c +
      '" opacity="0.1"/>' +
      '<rect x="340" y="180" width="48" height="48" rx="4" fill="' +
      c +
      '" opacity="0.07"/>' +
      '<rect x="400" y="180" width="48" height="48" rx="4" fill="' +
      c +
      '" opacity="0.09"/>' +
      '<rect x="460" y="180" width="48" height="48" rx="4" fill="' +
      c +
      '" opacity="0.06"/>' +
      '<rect x="520" y="180" width="48" height="48" rx="4" fill="' +
      c +
      '" opacity="0.08"/>' +
      '<rect x="160" y="248" width="48" height="48" rx="4" fill="' +
      c +
      '" opacity="0.06"/>' +
      '<rect x="220" y="248" width="48" height="48" rx="4" fill="' +
      c +
      '" opacity="0.09"/>' +
      '<rect x="280" y="248" width="48" height="48" rx="4" fill="' +
      c +
      '" opacity="0.07"/>' +
      '<rect x="340" y="248" width="48" height="48" rx="4" fill="' +
      c +
      '" opacity="0.1"/>' +
      '<rect x="400" y="248" width="48" height="48" rx="4" fill="' +
      c +
      '" opacity="0.06"/>' +
      '<rect x="460" y="248" width="48" height="48" rx="4" fill="' +
      c +
      '" opacity="0.08"/>' +
      '<rect x="520" y="248" width="48" height="48" rx="4" fill="' +
      c +
      '" opacity="0.09"/>' +
      '<line x1="120" y1="380" x2="680" y2="380" stroke="' +
      c +
      '" stroke-width="1" opacity="0.12"/>' +
      '<text x="400" y="420" text-anchor="middle" fill="#86868b" font-size="12" font-family="system-ui, sans-serif">' +
      (index + 1) +
      " / 6</text>" +
      "</svg>"
    );
  }

  // Get images for a case: real photos if provided, otherwise SVG placeholders
  function getCaseImages(index) {
    const c = caseData[index];
    if (c.images && c.images.length > 0) {
      return c.images.map(function (src) {
        return { src: src, svg: null };
      });
    }
    const imgs = [];
    for (let m = 1; m <= 3; m++) {
      imgs.push({ src: null, svg: placeholderSVG(index) });
    }
    return imgs;
  }

  // Render case cards
  function renderCaseCards() {
    const grid = document.getElementById("cases-grid");
    if (!grid) return;

    grid.innerHTML = "";
    caseData.forEach((c, i) => {
      const images = getCaseImages(i);
      var previewHtml;
      if (images[0].src) {
        previewHtml =
          '<img src="' +
          images[0].src +
          '" alt="" class="case-img" loading="lazy" />';
      } else {
        previewHtml =
          '<div class="case-img" style="width:100%;height:100%;">' +
          images[0].svg +
          "</div>";
      }

      const card = document.createElement("div");
      card.className = "case-card";
      card.setAttribute("data-case", i);
      card.innerHTML =
        '<div class="case-image">' +
        previewHtml +
        '<div class="case-overlay"></div>' +
        "</div>" +
        '<div class="case-info">' +
        '<div class="case-tags">' +
        c.tags.map((t) => "<span>" + t + "</span>").join("") +
        "</div>" +
        '<h3 data-i18n="' +
        c.i18nPrefix +
        'title"></h3>' +
        '<p data-i18n="' +
        c.i18nPrefix +
        'desc"></p>' +
        "</div>";

      card.addEventListener("click", function () {
        openModal(i);
      });
      grid.appendChild(card);
    });

    // Re-apply i18n to newly rendered elements
    document.querySelectorAll("#cases-grid [data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (i18nData[currentLang] && i18nData[currentLang][key]) {
        el.textContent = i18nData[currentLang][key];
      }
    });
  }

  // Update the existing setLang to also re-render cards
  var _origSetLang = setLang;
  setLang = function (lang) {
    _origSetLang(lang);
    renderCaseCards();
  };

  // Modal logic
  function openModal(index) {
    currentCase = index;
    currentImage = 0;
    var c = caseData[index];
    var images = getCaseImages(index);

    // Tags
    modalTags.innerHTML = c.tags
      .map(function (t) {
        return "<span>" + t + "</span>";
      })
      .join("");

    // Title & body from i18n
    modalTitle.textContent = t(c.i18nPrefix + "title");
    modalBody.textContent = t(c.i18nPrefix + "detail");

    // Gallery
    renderGallery(images);

    document.body.style.overflow = "hidden";
    modal.classList.add("open");
  }

  function closeModal() {
    modal.classList.remove("open");
    document.body.style.overflow = "";
    currentCase = -1;
  }

  function renderGallery(images) {
    galleryDots.innerHTML = "";
    var len = images.length;

    images.forEach(function (img, i) {
      var dot = document.createElement("div");
      dot.className = "gallery-dot" + (i === currentImage ? " active" : "");
      dot.addEventListener("click", function () {
        currentImage = i;
        showImage(images);
        updateGalleryUI(len);
      });
      galleryDots.appendChild(dot);
    });

    showImage(images);
    updateGalleryUI(len);
  }

  function showImage(images) {
    var img = images[currentImage];
    if (img && img.src) {
      galleryPlaceholder.innerHTML = '<img src="' + img.src + '" alt="" />';
    } else if (img && img.svg) {
      galleryPlaceholder.innerHTML = img.svg;
    }
  }

  function updateGalleryUI(len) {
    galleryCounter.textContent = currentImage + 1 + " / " + len;
    prevBtn.disabled = currentImage === 0;
    nextBtn.disabled = currentImage >= len - 1;

    var dots = galleryDots.querySelectorAll(".gallery-dot");
    dots.forEach(function (d, i) {
      d.classList.toggle("active", i === currentImage);
    });
  }

  function navigateCarousel(dir) {
    if (currentCase < 0) return;
    var images = getCaseImages(currentCase);
    var newIdx = currentImage + dir;
    if (newIdx < 0 || newIdx >= images.length) return;
    currentImage = newIdx;
    showImage(images);
    updateGalleryUI(images.length);
  }

  prevBtn.addEventListener("click", function () {
    navigateCarousel(-1);
  });
  nextBtn.addEventListener("click", function () {
    navigateCarousel(1);
  });

  modalClose.addEventListener("click", closeModal);
  modalBackdrop.addEventListener("click", closeModal);

  document.addEventListener("keydown", function (e) {
    if (currentCase < 0) return;
    if (e.key === "Escape") {
      closeModal();
    } else if (e.key === "ArrowLeft") {
      navigateCarousel(-1);
    } else if (e.key === "ArrowRight") {
      navigateCarousel(1);
    }
  });

  // Initial render
  renderCaseCards();
});
