/* ==========================================================================
   Muhammad Yaseen — Portfolio Interactive Script (Vanilla JS)
   ========================================================================== */

(() => {
  "use strict";

  const root = document.documentElement;
  const savedTheme = localStorage.getItem("portfolio-theme");
  const savedAccent = localStorage.getItem("portfolio-accent");

  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  }
  if (savedAccent) {
    root.setAttribute("data-accent", savedAccent);
  }

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouchDevice = window.matchMedia("(hover: none), (pointer: coarse)").matches;

  /* ------------------------------------------------------------------------
     1. Preloader & Image Fallback Handling
     ------------------------------------------------------------------------ */
  const preloader = document.getElementById("preloader");

  function hidePreloader() {
    if (!preloader) return;
    preloader.classList.add("is-hidden");
    document.body.classList.remove("is-loading");
  }

  document.body.classList.add("is-loading");
  window.addEventListener("load", () => setTimeout(hidePreloader, 450));
  setTimeout(hidePreloader, 2200);

  document.querySelectorAll(".js-safe-img").forEach((img) => {
    const markBroken = () => img.parentElement?.classList.add("is-img-broken");
    img.addEventListener("error", markBroken);
    if (img.complete && img.naturalWidth === 0) markBroken();
  });

  /* ------------------------------------------------------------------------
     2. Theme Mode & Accent Switcher (with localStorage)
     ------------------------------------------------------------------------ */
  const themeToggle = document.getElementById("themeToggle");
  const accentButtons = document.querySelectorAll(".accent-dot-btn");

  if (savedTheme === "light" || savedTheme === "dark") {
    themeToggle?.setAttribute("aria-pressed", String(savedTheme === "light"));
  }

  if (savedAccent) {
    accentButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.accentChoice === savedAccent);
    });
  }

  let themeSwitchTimer = null;
  themeToggle?.addEventListener("click", () => {
    const current = root.getAttribute("data-theme") === "light" ? "light" : "dark";
    const next = current === "dark" ? "light" : "dark";

    root.classList.add("theme-switching");
    root.setAttribute("data-theme", next);
    themeToggle.setAttribute("aria-pressed", String(next === "light"));
    localStorage.setItem("portfolio-theme", next);

    if (themeSwitchTimer) clearTimeout(themeSwitchTimer);
    requestAnimationFrame(() => {
      themeSwitchTimer = setTimeout(() => {
        root.classList.remove("theme-switching");
        themeSwitchTimer = null;
      }, 120);
    });
  });

  accentButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const choice = btn.dataset.accentChoice;
      if (!choice) return;
      root.setAttribute("data-accent", choice);
      localStorage.setItem("portfolio-accent", choice);
      accentButtons.forEach((b) => b.classList.toggle("active", b === btn));
    });
  });

  /* ------------------------------------------------------------------------
     3. Sticky Navbar, Scroll Progress, Active Link & Scroll-To-Top
     ------------------------------------------------------------------------ */
  const siteHeader = document.getElementById("siteHeader");
  const scrollProgress = document.getElementById("scrollProgress");
  const scrollTopFab = document.getElementById("scrollTopFab");
  const navLinks = document.querySelectorAll(".capsule-nav__link");
  const sections = document.querySelectorAll("main section[id]");

  function handleScroll() {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;

    if (scrollProgress) scrollProgress.style.width = `${progress}%`;
    siteHeader?.classList.toggle("is-scrolled", scrollY > 40);
    scrollTopFab?.classList.toggle("is-visible", scrollY > 450);

    let currentId = "hero";
    sections.forEach((section) => {
      const top = section.offsetTop - 150;
      if (scrollY >= top) currentId = section.id;
    });

    navLinks.forEach((link) => {
      link.classList.toggle("active", link.dataset.section === currentId);
    });
  }

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  scrollTopFab?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
  });

  /* ------------------------------------------------------------------------
     4. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");
  const mobileLinks = document.querySelectorAll(".mobile-drawer__link");

  function setDrawerState(isOpen) {
    menuToggle?.classList.toggle("is-open", isOpen);
    menuToggle?.setAttribute("aria-expanded", String(isOpen));
    mobileDrawer?.classList.toggle("is-open", isOpen);
    mobileDrawer?.setAttribute("aria-hidden", String(!isOpen));
    document.body.style.overflow = isOpen ? "hidden" : "";
  }

  menuToggle?.addEventListener("click", () => {
    const isOpen = !mobileDrawer?.classList.contains("is-open");
    setDrawerState(isOpen);
  });

  mobileLinks.forEach((link) => {
    link.addEventListener("click", () => setDrawerState(false));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && mobileDrawer?.classList.contains("is-open")) {
      setDrawerState(false);
    }
  });

  /* ------------------------------------------------------------------------
     5. Hero Typing Animation
     ------------------------------------------------------------------------ */
  const typingEl = document.getElementById("typingText");
  const roles = [
    "Frontend Developer",
    "UI/UX Enthusiast",
    "Responsive Web Designer",
    "Interactive Web Creator",
  ];

  if (typingEl && !prefersReducedMotion) {
    let roleIdx = 0;
    let charIdx = roles[0].length;
    let isDeleting = true;

    const tickTyping = () => {
      const currentRole = roles[roleIdx];
      if (isDeleting) {
        charIdx--;
      } else {
        charIdx++;
      }

      typingEl.textContent = currentRole.slice(0, charIdx);

      let delay = isDeleting ? 48 : 85;

      if (!isDeleting && charIdx === currentRole.length) {
        delay = 1800;
        isDeleting = true;
      } else if (isDeleting && charIdx === 0) {
        isDeleting = false;
        roleIdx = (roleIdx + 1) % roles.length;
        delay = 320;
      }

      setTimeout(tickTyping, delay);
    };

    setTimeout(tickTyping, 1800);
  }

  /* ------------------------------------------------------------------------
     6. Custom Animated Cursor, Mouse Glow & Cursor Trail
     ------------------------------------------------------------------------ */
  const cursorDot = document.getElementById("cursorDot");
  const cursorRing = document.getElementById("cursorRing");
  const mouseGlow = document.getElementById("mouseGlow");

  if (!isTouchDevice && !prefersReducedMotion && cursorDot && cursorRing && mouseGlow) {
    let mouseX = 0;
    let mouseY = 0;
    let ringX = 0;
    let ringY = 0;
    let lastTrailTime = 0;

    document.addEventListener("mousemove", (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      cursorDot.style.opacity = "1";
      cursorRing.style.opacity = "1";
      mouseGlow.style.opacity = "1";

      cursorDot.style.left = `${mouseX}px`;
      cursorDot.style.top = `${mouseY}px`;
      mouseGlow.style.left = `${mouseX}px`;
      mouseGlow.style.top = `${mouseY}px`;

      const now = performance.now();
      if (now - lastTrailTime > 38) {
        lastTrailTime = now;
        const trail = document.createElement("span");
        trail.className = "cursor-trail";
        trail.style.left = `${mouseX}px`;
        trail.style.top = `${mouseY}px`;
        document.body.appendChild(trail);
        setTimeout(() => trail.remove(), 550);
      }
    });

    const animateRing = () => {
      ringX += (mouseX - ringX) * 0.18;
      ringY += (mouseY - ringY) * 0.18;
      cursorRing.style.left = `${ringX}px`;
      cursorRing.style.top = `${ringY}px`;
      requestAnimationFrame(animateRing);
    };
    requestAnimationFrame(animateRing);

    const interactiveTargets = document.querySelectorAll("a, button, input, textarea, .tilt-card");
    interactiveTargets.forEach((el) => {
      el.addEventListener("mouseenter", () => cursorRing.classList.add("is-hover"));
      el.addEventListener("mouseleave", () => cursorRing.classList.remove("is-hover"));
    });
  }

  /* ------------------------------------------------------------------------
     7. Magnetic Buttons, Ripple Effect & 3D Card Tilt
     ------------------------------------------------------------------------ */
  if (!isTouchDevice && !prefersReducedMotion) {
    document.querySelectorAll(".magnetic-btn").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.22;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.22;
        btn.style.transform = `translate(${x}px, ${y}px)`;
      });
      btn.addEventListener("mouseleave", () => {
        btn.style.transform = "";
      });
    });

    document.querySelectorAll(".tilt-card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  document.querySelectorAll(".ripple-btn").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const rect = btn.getBoundingClientRect();
      const circle = document.createElement("span");
      const size = Math.max(rect.width, rect.height);
      circle.className = "ripple-circle";
      circle.style.width = `${size}px`;
      circle.style.height = `${size}px`;
      circle.style.left = `${e.clientX - rect.left - size / 2}px`;
      circle.style.top = `${e.clientY - rect.top - size / 2}px`;
      btn.appendChild(circle);
      setTimeout(() => circle.remove(), 600);
    });
  });

  /* ------------------------------------------------------------------------
     8. Vanilla JS Particle Background (Hero Canvas)
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById("particleCanvas");
  if (canvas && !prefersReducedMotion) {
    const ctx = canvas.getContext("2d");
    let particles = [];
    let animFrameId = null;

    const resizeCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.offsetWidth * dpr;
      canvas.height = canvas.offsetHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = window.innerWidth < 768 ? 16 : 55;
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * canvas.offsetWidth,
        y: Math.random() * canvas.offsetHeight,
        vx: (Math.random() - 0.5) * 0.55,
        vy: (Math.random() - 0.5) * 0.55,
        r: Math.random() * 2.2 + 1,
      }));
    };

    const drawParticles = () => {
      const w = canvas.offsetWidth;
      const h = canvas.offsetHeight;
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(0, 212, 255, 0.55)";
        ctx.fill();

        if (window.innerWidth >= 768) {
          for (let j = i + 1; j < particles.length; j++) {
            const q = particles[j];
            const dx = p.x - q.x;
            const dy = p.y - q.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 120) {
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.strokeStyle = `rgba(108, 99, 255, ${(1 - dist / 120) * 0.28})`;
              ctx.lineWidth = 1;
              ctx.stroke();
            }
          }
        }
      }

      animFrameId = requestAnimationFrame(drawParticles);
    };

    resizeCanvas();
    drawParticles();
    window.addEventListener("resize", resizeCanvas);

    document.addEventListener("visibilitychange", () => {
      if (document.hidden && animFrameId) {
        cancelAnimationFrame(animFrameId);
        animFrameId = null;
      } else if (!document.hidden && !animFrameId) {
        drawParticles();
      }
    });
  }

  /* ------------------------------------------------------------------------
     9. Scroll Reveal, Skill Bars & Statistics Counters (IntersectionObserver)
     ------------------------------------------------------------------------ */
  const revealItems = document.querySelectorAll(".reveal");
  const skillCards = document.querySelectorAll(".skill-card");
  const counters = document.querySelectorAll(".counter");

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    revealItems.forEach((el) => revealObserver.observe(el));

    const skillObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const level = entry.target.dataset.skill || "0";
            const fill = entry.target.querySelector(".skill-progress__fill");
            if (fill) fill.style.width = `${level}%`;
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );
    skillCards.forEach((card) => skillObserver.observe(card));

    const counterObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = Number(el.dataset.target || 0);
          const duration = 1400;
          const start = performance.now();

          const updateCount = (now) => {
            const elapsed = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - elapsed, 3);
            el.textContent = Math.floor(eased * target).toLocaleString();
            if (elapsed < 1) {
              requestAnimationFrame(updateCount);
            } else {
              el.textContent = target.toLocaleString();
            }
          };

          requestAnimationFrame(updateCount);
          obs.unobserve(el);
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach((counter) => counterObserver.observe(counter));
  } else {
    revealItems.forEach((el) => el.classList.add("is-visible"));
    skillCards.forEach((card) => {
      const fill = card.querySelector(".skill-progress__fill");
      if (fill) fill.style.width = `${card.dataset.skill || 0}%`;
    });
    counters.forEach((c) => {
      c.textContent = Number(c.dataset.target || 0).toLocaleString();
    });
  }

  /* ------------------------------------------------------------------------
     10. Featured Projects Filter
     ------------------------------------------------------------------------ */
  const filterBtns = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".project-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const isActive = b === btn;
        b.classList.toggle("active", isActive);
        b.setAttribute("aria-selected", String(isActive));
      });

      projectCards.forEach((card) => {
        const match = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !match);
      });
    });
  });

  /* ------------------------------------------------------------------------
     11. Testimonials Smooth Slider
     ------------------------------------------------------------------------ */
  const track = document.getElementById("testimonialTrack");
  const slides = document.querySelectorAll(".testimonial-slide");
  const prevBtn = document.getElementById("prevTestimonial");
  const nextBtn = document.getElementById("nextTestimonial");
  const dotsWrap = document.getElementById("sliderDots");

  if (track && slides.length > 0 && dotsWrap) {
    let activeSlide = 0;
    let autoplayTimer = null;

    slides.forEach((_, idx) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = `slider-dot${idx === 0 ? " active" : ""}`;
      dot.setAttribute("aria-label", `Go to testimonial ${idx + 1}`);
      dot.addEventListener("click", () => goToSlide(idx));
      dotsWrap.appendChild(dot);
    });

    const dots = dotsWrap.querySelectorAll(".slider-dot");

    function goToSlide(index) {
      activeSlide = (index + slides.length) % slides.length;
      track.style.transform = `translateX(-${activeSlide * 100}%)`;
      dots.forEach((dot, idx) => dot.classList.toggle("active", idx === activeSlide));
    }

    const startAutoplay = () => {
      if (prefersReducedMotion) return;
      stopAutoplay();
      autoplayTimer = setInterval(() => goToSlide(activeSlide + 1), 5000);
    };

    const stopAutoplay = () => {
      if (autoplayTimer) clearInterval(autoplayTimer);
    };

    prevBtn?.addEventListener("click", () => {
      goToSlide(activeSlide - 1);
      startAutoplay();
    });

    nextBtn?.addEventListener("click", () => {
      goToSlide(activeSlide + 1);
      startAutoplay();
    });

    track.parentElement?.addEventListener("mouseenter", stopAutoplay);
    track.parentElement?.addEventListener("mouseleave", startAutoplay);
    startAutoplay();
  }

  /* ------------------------------------------------------------------------
     12. Contact Form Validation
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");

  const validators = {
    contactName: {
      el: document.getElementById("contactName"),
      err: document.getElementById("nameError"),
      check: (val) => (val.trim().length >= 2 ? "" : "Please enter at least 2 characters."),
    },
    contactEmail: {
      el: document.getElementById("contactEmail"),
      err: document.getElementById("emailError"),
      check: (val) =>
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim()) ? "" : "Please enter a valid email address.",
    },
    contactSubject: {
      el: document.getElementById("contactSubject"),
      err: document.getElementById("subjectError"),
      check: (val) => (val.trim().length >= 3 ? "" : "Please provide a brief subject."),
    },
    contactMessage: {
      el: document.getElementById("contactMessage"),
      err: document.getElementById("messageError"),
      check: (val) => (val.trim().length >= 10 ? "" : "Message must be at least 10 characters."),
    },
  };

  function validateField(key) {
    const field = validators[key];
    if (!field || !field.el || !field.err) return true;
    const msg = field.check(field.el.value);
    field.err.textContent = msg;
    field.el.closest(".form-group")?.classList.toggle("has-error", Boolean(msg));
    return !msg;
  }

  Object.keys(validators).forEach((key) => {
    validators[key].el?.addEventListener("input", () => validateField(key));
  });

  contactForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const allValid = Object.keys(validators).every((key) => validateField(key));

    if (!allValid) {
      if (formStatus) {
        formStatus.textContent = "Please fix the highlighted fields above.";
        formStatus.className = "form-status";
      }
      return;
    }

    if (formStatus) {
      formStatus.textContent = "Thank you! Your message has been validated and is ready to send.";
      formStatus.className = "form-status is-success";
    }
    contactForm.reset();
  });

  /* ------------------------------------------------------------------------
     13. Dynamic Footer Year
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
