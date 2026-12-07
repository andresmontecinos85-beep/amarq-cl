(() => {
  "use strict";

  const VAT_RATE = 0.081;

  // =========================================================================
  // 1. UTILIDADES Y BUCLE UNIFICADO requestAnimationFrame PARA SCROLL
  // =========================================================================
  const header = document.getElementById("siteHeader");
  const showreelTrack = document.getElementById("showreelTrack");
  const showreelSlides = document.querySelectorAll(".showreel-slide");
  const showreelBgs = document.querySelectorAll(".showreel-bg__img");
  const showreelProgress = document.getElementById("showreelProgress");
  const showreelMark = document.getElementById("showreelMark");
  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  const heroSection = document.getElementById("heroSection");
  const stickyBar = document.getElementById("stickyBar");

  const sweepReveals = () => {
    const vh = window.innerHeight || document.documentElement.clientHeight;
    for (const el of revealEls) {
      if (el.getAttribute("data-shown") === "true") continue;
      const rect = el.getBoundingClientRect();
      if (rect.top <= vh * 0.98 && rect.bottom >= -40) {
        el.setAttribute("data-shown", "true");
      } else if (rect.top < 0) {
        el.setAttribute("data-shown", "true");
      }
    }
  };

  const updateShowreel = () => {
    if (!showreelTrack || showreelSlides.length === 0) return;

    const rect = showreelTrack.getBoundingClientRect();
    const scrollable = Math.max(1, showreelTrack.offsetHeight - window.innerHeight);
    const raw = -rect.top / scrollable;
    const progress = Math.min(1, Math.max(0, raw));

    if (showreelProgress) {
      showreelProgress.style.transform = `scaleX(${Math.max(0.04, progress)})`;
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
      const active = idx === activeIndex;
      slide.classList.toggle("is-active", active);
      slide.setAttribute("aria-hidden", String(!active));
    });

    showreelBgs.forEach((bg, idx) => {
      bg.classList.toggle("is-active", idx === activeIndex);
    });
  };

  const syncHeaderAndSticky = () => {
    const y = window.scrollY || window.pageYOffset;
    if (header) {
      header.classList.toggle("is-scrolled", y > 24);
    }
    if (stickyBar && !heroSection) {
      stickyBar.classList.toggle("is-visible", y > 180);
    }
  };

  let scrollRafPending = false;
  const onScrollOrResize = () => {
    if (scrollRafPending) return;
    scrollRafPending = true;
    window.requestAnimationFrame(() => {
      scrollRafPending = false;
      syncHeaderAndSticky();
      updateShowreel();
      sweepReveals();
    });
  };

  syncHeaderAndSticky();
  updateShowreel();
  sweepReveals();

  window.addEventListener("scroll", onScrollOrResize, { passive: true });
  window.addEventListener("resize", onScrollOrResize, { passive: true });
  window.addEventListener("load", () => {
    sweepReveals();
    updateShowreel();
  });
  window.addEventListener("hashchange", () => {
    window.requestAnimationFrame(sweepReveals);
  });

  // =========================================================================
  // 2. REVELADO SUAVE AL HACER SCROLL (IntersectionObserver + sweep respaldo)
  // =========================================================================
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
      { threshold: 0.01, rootMargin: "0px 0px -20px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.setAttribute("data-shown", "true"));
  }

  // =========================================================================
  // 3. BARRA STICKY INFERIOR (aparece al salir del Hero)
  // =========================================================================
  if (heroSection && stickyBar && "IntersectionObserver" in window) {
    const heroObserver = new IntersectionObserver(
      ([entry]) => {
        stickyBar.classList.toggle("is-visible", !entry.isIntersecting);
      },
      { threshold: 0.08 }
    );
    heroObserver.observe(heroSection);
  }

  // =========================================================================
  // 4. MENÚ MÓVIL FULL-SCREEN & SELECTOR DE IDIOMA (FR / EN)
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

  const langButtons = document.querySelectorAll("[data-lang]");
  langButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selected = btn.getAttribute("data-lang") || "en";
      document.documentElement.lang = selected;
      langButtons.forEach((b) => {
        b.classList.toggle("is-active", b.getAttribute("data-lang") === selected);
      });
    });
  });

  // =========================================================================
  // 5. STICKY #SPACES SWITCHER (photo.html, video.html, music.html)
  // =========================================================================
  document.querySelectorAll("[data-spaces-switcher]").forEach((switcher) => {
    const steps = Array.from(switcher.querySelectorAll(".space-step"));
    const imgs = Array.from(switcher.querySelectorAll(".space-frame__img"));
    const dots = Array.from(switcher.querySelectorAll(".space-dot"));
    const counter = switcher.querySelector("[data-space-counter]");

    if (steps.length === 0) return;

    const totalStr = String(steps.length).padStart(2, "0");
    const activateStep = (idx) => {
      imgs.forEach((img, i) => img.classList.toggle("is-active", i === idx));
      dots.forEach((dot, i) => dot.classList.toggle("is-active", i === idx));
      if (counter) {
        counter.textContent = `${String(idx + 1).padStart(2, "0")} / ${totalStr}`;
      }
    };

    activateStep(0);

    if ("IntersectionObserver" in window) {
      const stepObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const idx = steps.indexOf(entry.target);
              if (idx !== -1) activateStep(idx);
            }
          });
        },
        { rootMargin: "-38% 0px -38% 0px", threshold: 0.01 }
      );
      steps.forEach((step) => stepObserver.observe(step));
    }
  });

  // =========================================================================
  // 6. ACORDEONES DE EQUIPAMIENTO / GEAR (CSS Grid 0fr -> 1fr)
  // =========================================================================
  document.querySelectorAll("[data-accordion]").forEach((accRoot) => {
    const items = accRoot.querySelectorAll(".acc-item");
    items.forEach((item) => {
      const trigger = item.querySelector(".acc-trigger");
      if (!trigger) return;
      trigger.addEventListener("click", () => {
        const nextOpen = !item.classList.contains("is-open");
        item.classList.toggle("is-open", nextOpen);
        trigger.setAttribute("aria-expanded", String(nextOpen));
      });
    });
  });

  document.querySelectorAll("[data-toggle-target]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-toggle-target");
      const target = id ? document.getElementById(id) : null;
      if (!target) return;
      const isHidden = target.hasAttribute("hidden");
      if (isHidden) {
        target.removeAttribute("hidden");
        btn.setAttribute("aria-expanded", "true");
      } else {
        target.setAttribute("hidden", "");
        btn.setAttribute("aria-expanded", "false");
      }
    });
  });

  // =========================================================================
  // 7. GALERÍA MASONRY + LIGHTBOX FULLSCREEN
  // =========================================================================
  const lightboxItems = Array.from(document.querySelectorAll("[data-lightbox-item]"));
  let lightboxDialog = document.getElementById("lightboxDialog");
  let lightboxIndex = 0;

  const ensureLightbox = () => {
    if (lightboxDialog || lightboxItems.length === 0) return;
    const wrapper = document.createElement("div");
    wrapper.innerHTML = `
      <div class="lightbox" id="lightboxDialog" role="dialog" aria-modal="true" aria-hidden="true" aria-label="Image viewer">
        <button type="button" class="lightbox__close" id="lbClose" aria-label="Close gallery">✕</button>
        <button type="button" class="lightbox__nav lightbox__nav--prev" id="lbPrev" aria-label="Previous image">←</button>
        <img class="lightbox__img" id="lbImg" src="" alt="">
        <button type="button" class="lightbox__nav lightbox__nav--next" id="lbNext" aria-label="Next image">→</button>
        <div class="lightbox__caption t-mono" id="lbCaption"></div>
      </div>
    `;
    document.body.appendChild(wrapper.firstElementChild);
    lightboxDialog = document.getElementById("lightboxDialog");
  };

  ensureLightbox();

  const renderLightbox = () => {
    if (!lightboxDialog || lightboxItems.length === 0) return;
    const item = lightboxItems[lightboxIndex];
    const imgEl = item.querySelector("img");
    const lbImg = document.getElementById("lbImg");
    const lbCaption = document.getElementById("lbCaption");
    if (lbImg && imgEl) {
      lbImg.src = imgEl.getAttribute("src") || "";
      lbImg.alt = imgEl.getAttribute("alt") || "";
    }
    if (lbCaption) {
      const num = String(lightboxIndex + 1).padStart(2, "0");
      const total = String(lightboxItems.length).padStart(2, "0");
      const label = item.getAttribute("data-caption") || (imgEl ? imgEl.alt : "");
      lbCaption.textContent = `${num} / ${total}${label ? " · " + label : ""}`;
    }
  };

  const openLightbox = (index) => {
    if (!lightboxDialog || lightboxItems.length === 0) return;
    lightboxIndex = (index + lightboxItems.length) % lightboxItems.length;
    renderLightbox();
    lightboxDialog.classList.add("is-open");
    lightboxDialog.setAttribute("aria-hidden", "false");
    document.body.classList.add("lightbox-open");
  };

  const closeLightbox = () => {
    if (!lightboxDialog) return;
    lightboxDialog.classList.remove("is-open");
    lightboxDialog.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lightbox-open");
  };

  if (lightboxItems.length > 0 && lightboxDialog) {
    lightboxItems.forEach((btn, idx) => {
      btn.addEventListener("click", () => openLightbox(idx));
    });

    const lbClose = document.getElementById("lbClose");
    const lbPrev = document.getElementById("lbPrev");
    const lbNext = document.getElementById("lbNext");

    if (lbClose) lbClose.addEventListener("click", closeLightbox);
    if (lbPrev) {
      lbPrev.addEventListener("click", () => openLightbox(lightboxIndex - 1));
    }
    if (lbNext) {
      lbNext.addEventListener("click", () => openLightbox(lightboxIndex + 1));
    }

    lightboxDialog.addEventListener("click", (e) => {
      if (e.target === lightboxDialog) closeLightbox();
    });
  }

  // =========================================================================
  // 8. CARRUSELES HORIZONTALES (DRAG-TO-SCROLL + PUNTOS DE RESEÑAS)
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
        setActiveDot(ratio > 0.96 ? reviewCards.length - 1 : idx);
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
  // 9. CHIPS Y FORMULARIOS DE CONTACTO (contact.html)
  // =========================================================================
  document.querySelectorAll("[data-topic-group]").forEach((group) => {
    const chips = group.querySelectorAll(".topic-chip");
    const targetInputId = group.getAttribute("data-topic-input");
    const hiddenInput = targetInputId ? document.getElementById(targetInputId) : null;

    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        chips.forEach((c) => c.classList.remove("is-active"));
        chip.classList.add("is-active");
        if (hiddenInput) {
          hiddenInput.value = chip.getAttribute("data-topic-value") || chip.textContent.trim();
        }
      });
    });
  });

  document.querySelectorAll("[data-contact-form]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const statusId = form.getAttribute("data-status-id");
      const statusEl = statusId ? document.getElementById(statusId) : null;
      const emailInput = form.querySelector('input[type="email"]');
      const messageInput = form.querySelector("textarea");

      if (emailInput && !emailInput.value.trim()) {
        if (statusEl) statusEl.textContent = "Please enter a valid email address.";
        emailInput.focus();
        return;
      }
      if (messageInput && !messageInput.value.trim()) {
        if (statusEl) statusEl.textContent = "Please add a short message about your project.";
        messageInput.focus();
        return;
      }

      if (statusEl) {
        statusEl.textContent =
          "Message ready. Connect this form to your email endpoint or Formspree to receive inquiries directly.";
      }
      form.reset();
    });
  });

  // =========================================================================
  // 10. CONFIGURADOR DEDICADO DE RESERVA (booking.html)
  // =========================================================================
  const bookingRoot = document.getElementById("bookingConfigurator");
  if (bookingRoot) {
    const CATALOG = {
      photo: [
        {
          id: "photo-basic",
          name: "Photo Basic",
          rate: 150,
          desc: "Main cyclorama & backdrops access with standard studio amenities.",
        },
        {
          id: "photo-advanced",
          name: "Photo Advanced",
          rate: 210,
          desc: "Full lighting kit (Amaran, Godox & Profoto) plus tethering station.",
        },
        {
          id: "photo-premium",
          name: "Photo Premium",
          rate: 320,
          desc: "Full studio access with technical assistant & lighting pre-setup.",
        },
      ],
      podcast: [
        {
          id: "podcast-audio",
          name: "Podcast Audio",
          rate: 150,
          desc: "Sound-treated set with broadcast microphones and multitrack recorder.",
        },
        {
          id: "podcast-multicam",
          name: "Podcast Multi-Cam",
          rate: 200,
          desc: "3-camera 4K setup, studio lighting and on-site operator.",
        },
        {
          id: "podcast-full",
          name: "Podcast Full Prod.",
          rate: 290,
          desc: "Recording, multi-cam shoot, audio mix & social reel cutdowns.",
        },
      ],
      music: [
        {
          id: "music-booth",
          name: "Vocal Booth",
          rate: 100,
          desc: "Control room & vocal booth access with Neumann & analog chain.",
        },
        {
          id: "music-engineer",
          name: "With Engineer",
          rate: 165,
          desc: "Studio session with dedicated recording engineer.",
        },
        {
          id: "music-mix",
          name: "Record & Mix",
          rate: 230,
          desc: "Full tracking session plus rough mix & stems delivery.",
        },
      ],
    };

    const params = new URLSearchParams(window.location.search);
    const paramStudio = params.get("studio");
    let currentStudio = CATALOG[paramStudio] ? paramStudio : "photo";
    let currentPackageIdx = 0;
    let currentHours = 2;
    let selectedDay = "10";
    let selectedSlot = "14:00";

    const tabBtns = bookingRoot.querySelectorAll("[data-studio-tab]");
    const pkgSelect = document.getElementById("bookingPackageSelect");
    const pkgCardsWrap = document.getElementById("bookingPackages");
    const pkgDescEl = document.getElementById("bookingPackageDesc");
    const hourBtns = bookingRoot.querySelectorAll("[data-hours]");
    const totalEl = document.getElementById("bookingTotal");
    const vatEl = document.getElementById("bookingVat");
    const dayBtns = bookingRoot.querySelectorAll("[data-cal-day]");
    const slotBtns = bookingRoot.querySelectorAll("[data-time-slot]");
    const confirmBtn = document.getElementById("bookingConfirmBtn");
    const statusEl = document.getElementById("bookingConfirmStatus");

    const renderBookingPage = () => {
      const pkgs = CATALOG[currentStudio] || CATALOG.photo;
      if (currentPackageIdx >= pkgs.length) currentPackageIdx = 0;
      const activePkg = pkgs[currentPackageIdx];

      tabBtns.forEach((b) =>
        b.classList.toggle("is-active", b.getAttribute("data-studio-tab") === currentStudio)
      );
      hourBtns.forEach((b) =>
        b.classList.toggle("is-active", Number(b.getAttribute("data-hours")) === currentHours)
      );
      dayBtns.forEach((b) =>
        b.classList.toggle("is-active", b.getAttribute("data-cal-day") === selectedDay)
      );
      slotBtns.forEach((b) =>
        b.classList.toggle("is-active", b.getAttribute("data-time-slot") === selectedSlot)
      );

      if (pkgSelect) {
        pkgSelect.innerHTML = pkgs
          .map((p, i) => `<option value="${i}">${p.name} — ${p.rate} CHF/h excl. VAT</option>`)
          .join("");
        pkgSelect.value = String(currentPackageIdx);
      }

      if (pkgCardsWrap) {
        pkgCardsWrap.innerHTML = pkgs
          .map(
            (p, i) => `
            <button type="button" class="package-card ${i === currentPackageIdx ? "is-active" : ""}" data-pkg-idx="${i}">
              <span class="package-card__title">${p.name}</span>
              <span class="package-card__rate t-mono">${p.rate} CHF/h excl. VAT</span>
            </button>
          `
          )
          .join("");

        pkgCardsWrap.querySelectorAll("[data-pkg-idx]").forEach((card) => {
          card.addEventListener("click", () => {
            currentPackageIdx = Number(card.getAttribute("data-pkg-idx")) || 0;
            renderBookingPage();
          });
        });
      }

      if (pkgDescEl) pkgDescEl.textContent = activePkg.desc;

      const subtotal = activePkg.rate * currentHours;
      const inclVat = (subtotal * (1 + VAT_RATE)).toFixed(2);
      if (totalEl) totalEl.textContent = `CHF ${subtotal} excl. VAT`;
      if (vatEl) vatEl.textContent = `CHF ${inclVat} incl. VAT · VAT 8.1%`;
    };

    tabBtns.forEach((b) => {
      b.addEventListener("click", () => {
        currentStudio = b.getAttribute("data-studio-tab") || "photo";
        currentPackageIdx = 0;
        if (statusEl) statusEl.textContent = "";
        renderBookingPage();
      });
    });

    if (pkgSelect) {
      pkgSelect.addEventListener("change", () => {
        currentPackageIdx = Number(pkgSelect.value) || 0;
        if (statusEl) statusEl.textContent = "";
        renderBookingPage();
      });
    }

    hourBtns.forEach((b) => {
      b.addEventListener("click", () => {
        currentHours = Number(b.getAttribute("data-hours")) || 2;
        if (statusEl) statusEl.textContent = "";
        renderBookingPage();
      });
    });

    dayBtns.forEach((b) => {
      b.addEventListener("click", () => {
        selectedDay = b.getAttribute("data-cal-day") || "10";
        if (statusEl) statusEl.textContent = "";
        renderBookingPage();
      });
    });

    slotBtns.forEach((b) => {
      b.addEventListener("click", () => {
        selectedSlot = b.getAttribute("data-time-slot") || "14:00";
        if (statusEl) statusEl.textContent = "";
        renderBookingPage();
      });
    });

    if (confirmBtn) {
      confirmBtn.addEventListener("click", () => {
        const activePkg = (CATALOG[currentStudio] || CATALOG.photo)[currentPackageIdx];
        if (statusEl) {
          statusEl.textContent = `Reservation summary ready: ${activePkg.name} · ${currentHours} h on Dec ${selectedDay}, 2026 at ${selectedSlot} (Geneva time).`;
        }
      });
    }

    renderBookingPage();
  }

  // =========================================================================
  // 11. COOKIE BANNER + AJUSTE DINÁMICO DE --cookie-offset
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
  // 12. TECLADO GLOBAL (Escape, Flechas Lightbox)
  // =========================================================================
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      setDrawerOpen(false);
      closeLightbox();
    } else if (lightboxDialog && lightboxDialog.classList.contains("is-open")) {
      if (e.key === "ArrowLeft") openLightbox(lightboxIndex - 1);
      if (e.key === "ArrowRight") openLightbox(lightboxIndex + 1);
    }
  });
})();
