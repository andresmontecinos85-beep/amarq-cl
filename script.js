(() => {
  "use strict";

  const VAT_RATE = 0.081;

  // =========================================================================
  // 1. HEADER CON EFECTO GLASSMORPHISM AL HACER SCROLL
  // =========================================================================
  const header = document.getElementById("siteHeader");
  const syncHeader = () => {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  syncHeader();
  window.addEventListener("scroll", syncHeader, { passive: true });

  // =========================================================================
  // 2. MENÚ MÓVIL FULL-SCREEN
  // =========================================================================
  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");

  const setDrawerOpen = (open) => {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute("aria-expanded", String(open));
    mobileDrawer.setAttribute("aria-hidden", String(!open));
    mobileDrawer.classList.toggle("is-open", open);
    document.body.classList.toggle("drawer-open", open);
  };

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", () => {
      const isOpen = mobileDrawer.classList.contains("is-open");
      setDrawerOpen(!isOpen);
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setDrawerOpen(false));
    });
  }

  // =========================================================================
  // 3. SELECTOR DE IDIOMA (FR / EN)
  // =========================================================================
  const langButtons = document.querySelectorAll("[data-lang]");
  langButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selected = btn.getAttribute("data-lang");
      document.documentElement.lang = selected || "en";
      langButtons.forEach((b) => {
        b.classList.toggle("is-active", b.getAttribute("data-lang") === selected);
      });
    });
  });

  // =========================================================================
  // 4. REVELADO SUAVE AL HACER SCROLL (IntersectionObserver)
  // =========================================================================
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length > 0) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-shown", "true");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.setAttribute("data-shown", "true"));
  }

  // =========================================================================
  // 5. BARRA STICKY INFERIOR (aparece al salir del Hero)
  // =========================================================================
  const heroSection = document.getElementById("heroSection");
  const stickyBar = document.getElementById("stickyBar");

  if (heroSection && stickyBar && "IntersectionObserver" in window) {
    const heroObserver = new IntersectionObserver(
      ([entry]) => {
        stickyBar.classList.toggle("is-visible", !entry.isIntersecting);
      },
      { threshold: 0.1 }
    );
    heroObserver.observe(heroSection);
  }

  // =========================================================================
  // 6. SHOWREEL STICKY DE 3 ETAPAS SINCRONIZADO CON EL SCROLL
  // =========================================================================
  const showreelTrack = document.getElementById("showreelTrack");
  const showreelSlides = document.querySelectorAll(".showreel-slide");
  const showreelProgress = document.getElementById("showreelProgress");
  const showreelMark = document.getElementById("showreelMark");
  const showreelVideo = document.getElementById("showreelVideo");

  const updateShowreel = () => {
    if (!showreelTrack || showreelSlides.length === 0) return;

    const rect = showreelTrack.getBoundingClientRect();
    const scrollable = Math.max(1, showreelTrack.offsetHeight - window.innerHeight);
    const raw = -rect.top / scrollable;
    const progress = Math.min(1, Math.max(0, raw));

    if (showreelProgress) {
      showreelProgress.style.transform = `scaleX(${Math.max(0.06, progress)})`;
    }

    if (showreelMark) {
      const scale = 0.96 + progress * 0.08;
      showreelMark.style.transform = `scale(${scale.toFixed(3)})`;
    }

    let activeIndex = 0;
    if (progress >= 0.66) {
      activeIndex = 2;
    } else if (progress >= 0.33) {
      activeIndex = 1;
    }

    showreelSlides.forEach((slide, idx) => {
      slide.classList.toggle("is-active", idx === activeIndex);
    });

    if (showreelVideo && Number.isFinite(showreelVideo.duration) && showreelVideo.duration > 0) {
      showreelVideo.currentTime = progress * showreelVideo.duration;
    }
  };

  if (showreelTrack) {
    updateShowreel();
    window.addEventListener("scroll", updateShowreel, { passive: true });
    window.addEventListener("resize", updateShowreel, { passive: true });
  }

  // =========================================================================
  // 7. CARRUSELES HORIZONTALES (DRAG-TO-SCROLL + PUNTOS DE RESEÑAS)
  // =========================================================================
  document.querySelectorAll("[data-drag-scroll]").forEach((track) => {
    let isDown = false;
    let startX = 0;
    let startScroll = 0;

    track.addEventListener("mousedown", (e) => {
      isDown = true;
      startX = e.pageX - track.offsetLeft;
      startScroll = track.scrollLeft;
      track.classList.add("is-dragging");
    });

    const stopDrag = () => {
      isDown = false;
      track.classList.remove("is-dragging");
    };

    track.addEventListener("mouseleave", stopDrag);
    track.addEventListener("mouseup", stopDrag);

    track.addEventListener("mousemove", (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - track.offsetLeft;
      track.scrollLeft = startScroll - (x - startX) * 1.25;
    });
  });

  const reviewsTrack = document.getElementById("reviewsTrack");
  const reviewDots = document.querySelectorAll("#reviewsDots .reviews-dot");
  const reviewCards = reviewsTrack ? reviewsTrack.querySelectorAll(".review-card") : [];

  if (reviewsTrack && reviewDots.length > 0 && reviewCards.length > 0) {
    const setActiveDot = (index) => {
      reviewDots.forEach((dot, i) => {
        dot.classList.toggle("is-active", i === index);
      });
    };

    reviewsTrack.addEventListener(
      "scroll",
      () => {
        const cardWidth = reviewCards[0].offsetWidth + 16;
        const maxScroll = Math.max(1, reviewsTrack.scrollWidth - reviewsTrack.clientWidth);
        const ratio = reviewsTrack.scrollLeft / maxScroll;
        const idx = Math.min(
          reviewCards.length - 1,
          Math.max(0, Math.round(reviewsTrack.scrollLeft / cardWidth))
        );
        if (ratio > 0.96) {
          setActiveDot(reviewCards.length - 1);
        } else {
          setActiveDot(idx);
        }
      },
      { passive: true }
    );

    reviewDots.forEach((dot, idx) => {
      dot.addEventListener("click", () => {
        const targetCard = reviewCards[idx];
        if (!targetCard) return;
        reviewsTrack.scrollTo({
          left: targetCard.offsetLeft - reviewsTrack.offsetLeft,
          behavior: "smooth",
        });
        setActiveDot(idx);
      });
    });
  }

  // =========================================================================
  // 8. COOKIE BANNER + AJUSTE DINÁMICO DE --cookie-offset
  // =========================================================================
  const cookieBanner = document.getElementById("cookieBanner");
  const cookieAccept = document.getElementById("cookieAccept");
  const cookieDecline = document.getElementById("cookieDecline");
  const COOKIE_KEY = "noname_cookie_choice";

  const syncCookieOffset = () => {
    if (!cookieBanner || cookieBanner.classList.contains("is-hidden")) {
      document.documentElement.style.setProperty("--cookie-offset", "0px");
      return;
    }
    const h = cookieBanner.getBoundingClientRect().height;
    document.documentElement.style.setProperty("--cookie-offset", `${Math.ceil(h)}px`);
  };

  const dismissCookieBanner = (choice) => {
    try {
      localStorage.setItem(COOKIE_KEY, choice);
    } catch (_) {
      // Ignorar si localStorage no está disponible
    }
    if (cookieBanner) {
      cookieBanner.classList.add("is-hidden");
    }
    syncCookieOffset();
  };

  if (cookieBanner) {
    let savedChoice = null;
    try {
      savedChoice = localStorage.getItem(COOKIE_KEY);
    } catch (_) {
      savedChoice = null;
    }

    if (savedChoice) {
      cookieBanner.classList.add("is-hidden");
    }
    syncCookieOffset();
    window.addEventListener("resize", syncCookieOffset, { passive: true });
  }

  if (cookieAccept) {
    cookieAccept.addEventListener("click", () => dismissCookieBanner("accepted"));
  }
  if (cookieDecline) {
    cookieDecline.addEventListener("click", () => dismissCookieBanner("declined"));
  }

  // =========================================================================
  // 9. MODAL INTERACTIVO DE RESERVA (RESERVE)
  // =========================================================================
  const CATALOG = {
    photo: [
      { id: "photo-basic", name: "Photo Basic", rate: 100 },
      { id: "photo-advanced", name: "Photo Advanced", rate: 145 },
      { id: "photo-premium", name: "Photo Premium", rate: 210 },
    ],
    podcast: [
      { id: "podcast-audio", name: "Podcast Audio", rate: 120 },
      { id: "podcast-multicam", name: "Podcast Multi-Cam", rate: 185 },
      { id: "podcast-full", name: "Podcast Full Prod.", rate: 260 },
    ],
    music: [
      { id: "music-booth", name: "Vocal Booth", rate: 100 },
      { id: "music-engineer", name: "With Engineer", rate: 165 },
      { id: "music-mix", name: "Record & Mix", rate: 230 },
    ],
  };

  const bookingModal = document.getElementById("bookingModal");
  const bookingClose = document.getElementById("bookingClose");
  const bookingPackages = document.getElementById("bookingPackages");
  const bookingTotal = document.getElementById("bookingTotal");
  const bookingVat = document.getElementById("bookingVat");
  const bookingConfirm = document.getElementById("bookingConfirm");
  const bookingStatus = document.getElementById("bookingStatus");
  const studioTabs = document.querySelectorAll("[data-studio-tab]");
  const durationBtns = document.querySelectorAll("[data-hours]");

  let currentStudio = "photo";
  let currentPackageIndex = 0;
  let currentHours = 2;

  const renderBooking = () => {
    const packages = CATALOG[currentStudio] || CATALOG.photo;
    if (currentPackageIndex >= packages.length) currentPackageIndex = 0;

    studioTabs.forEach((tab) => {
      tab.classList.toggle("is-active", tab.getAttribute("data-studio-tab") === currentStudio);
    });

    durationBtns.forEach((btn) => {
      btn.classList.toggle("is-active", Number(btn.getAttribute("data-hours")) === currentHours);
    });

    if (bookingPackages) {
      bookingPackages.innerHTML = packages
        .map(
          (pkg, idx) => `
          <button
            type="button"
            class="package-card ${idx === currentPackageIndex ? "is-active" : ""}"
            data-pkg-index="${idx}"
          >
            <span class="package-card__title">${pkg.name}</span>
            <span class="package-card__rate t-mono">${pkg.rate} CHF/h excl. VAT</span>
          </button>
        `
        )
        .join("");

      bookingPackages.querySelectorAll("[data-pkg-index]").forEach((card) => {
        card.addEventListener("click", () => {
          currentPackageIndex = Number(card.getAttribute("data-pkg-index"));
          if (bookingStatus) bookingStatus.textContent = "";
          renderBooking();
        });
      });
    }

    const activePkg = packages[currentPackageIndex];
    const subtotal = activePkg.rate * currentHours;
    const totalInclVat = (subtotal * (1 + VAT_RATE)).toFixed(2);

    if (bookingTotal) {
      bookingTotal.textContent = `${subtotal} CHF excl. VAT`;
    }
    if (bookingVat) {
      bookingVat.textContent = `${totalInclVat} CHF incl. VAT · VAT 8.1%`;
    }
  };

  const openBooking = (studio = "photo") => {
    if (!bookingModal) return;
    currentStudio = CATALOG[studio] ? studio : "photo";
    currentPackageIndex = 0;
    if (bookingStatus) bookingStatus.textContent = "";
    renderBooking();
    bookingModal.classList.add("is-open");
    bookingModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
  };

  const closeBooking = () => {
    if (!bookingModal) return;
    bookingModal.classList.remove("is-open");
    bookingModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
  };

  document.querySelectorAll("[data-open-booking]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const studio = trigger.getAttribute("data-open-booking") || "photo";
      openBooking(studio);
    });
  });

  if (bookingClose) {
    bookingClose.addEventListener("click", closeBooking);
  }

  if (bookingModal) {
    bookingModal.addEventListener("click", (e) => {
      if (e.target === bookingModal) closeBooking();
    });
  }

  studioTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      currentStudio = tab.getAttribute("data-studio-tab") || "photo";
      currentPackageIndex = 0;
      if (bookingStatus) bookingStatus.textContent = "";
      renderBooking();
    });
  });

  durationBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      currentHours = Number(btn.getAttribute("data-hours")) || 2;
      if (bookingStatus) bookingStatus.textContent = "";
      renderBooking();
    });
  });

  if (bookingConfirm) {
    bookingConfirm.addEventListener("click", () => {
      const activePkg = CATALOG[currentStudio][currentPackageIndex];
      if (bookingStatus) {
        bookingStatus.textContent = `Request prepared for ${activePkg.name} (${currentHours} h). Connect this button to your booking form or WhatsApp.`;
      }
    });
  }

  // Cerrar drawer o modal con tecla Escape
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    setDrawerOpen(false);
    closeBooking();
  });
})();
