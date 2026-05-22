/**
 * NovaCore — Main JavaScript
 * Navigation, scroll animations, form handling, etc.
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- Init language ---
  const savedLang = localStorage.getItem('nova-lang') || 'zh';
  setLang(savedLang);

  // Language toggle
  document.getElementById('lang-btn').addEventListener('click', toggleLang);

  // --- DOM refs ---
  const nav = document.getElementById('nav');
  const navLinks = document.getElementById('nav-links');
  const menuBtn = document.getElementById('menu-btn');
  const scrollHint = document.getElementById('scroll-hint');
  const contactForm = document.getElementById('contact-form');
  const backToTop = document.getElementById('back-to-top');

  // --- Mobile menu ---
  menuBtn.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });

  // Close menu on link click
  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
    });
  });

  // --- Scroll hint ---
  scrollHint.addEventListener('click', () => {
    document.getElementById('about').scrollIntoView({ behavior: 'smooth' });
  });

  // --- Nav scroll effect ---
  function updateNav() {
    const scrollY = window.scrollY;
    if (scrollY > 80) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }

    // Active section highlight
    const sections = document.querySelectorAll('section[id]');
    let currentId = '';

    sections.forEach((section) => {
      const rect = section.getBoundingClientRect();
      if (rect.top <= 120) {
        currentId = section.id;
      }
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${currentId}`);
    });
  }

  window.addEventListener('scroll', updateNav, { passive: true });

  // --- Reveal on scroll ---
  const revealTargets = document.querySelectorAll(
    '.section, .case-card, .service-card, .pricing-card, .process-step, .stat-item, .contact-info-item, .about-title-col, .about-text-col'
  );
  // Start hidden
  revealTargets.forEach((el) => el.classList.add('reveal'));

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
  );

  revealTargets.forEach((el) => revealObserver.observe(el));

  // --- Number counter animation ---
  const statNums = document.querySelectorAll('.stat-num[data-target]');

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseInt(el.getAttribute('data-target'), 10);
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
    { threshold: 0.5 }
  );

  statNums.forEach((el) => counterObserver.observe(el));

  // --- Contact form ---
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const message = document.getElementById('message').value.trim();

    if (!name || !email || !message) {
      showToast(t('toast.error'));
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showToast(currentLang === 'zh' ? '请输入有效的邮箱地址。' : 'Please enter a valid email address.');
      return;
    }

    // Simulated submit
    const btn = contactForm.querySelector('button[type="submit"]');
    const originalText = btn.textContent;
    btn.textContent = currentLang === 'zh' ? '发送中...' : 'Sending...';
    btn.disabled = true;

    setTimeout(() => {
      showToast(t('toast.success'));
      contactForm.reset();
      btn.textContent = originalText;
      btn.disabled = false;
    }, 1000);
  });

  // --- Back to top ---
  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Show/hide back to top
  window.addEventListener('scroll', () => {
    backToTop.style.opacity = window.scrollY > 800 ? '1' : '0';
    backToTop.style.pointerEvents = window.scrollY > 800 ? 'auto' : 'none';
  }, { passive: true });

  // --- Toast ---
  function showToast(msg) {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  }

  // --- Smooth scroll for anchor links (fallback for older browsers) ---
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
});
