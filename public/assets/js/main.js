(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- Mobile drawer ---------------- */
  var openBtn = document.getElementById("navOpenBtn");
  var closeBtn = document.getElementById("navCloseBtn");
  var drawer = document.getElementById("navDrawer");

  function openDrawer() {
    drawer.setAttribute("data-open", "true");
    openBtn.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
    closeBtn.focus();
  }

  function closeDrawer() {
    drawer.setAttribute("data-open", "false");
    openBtn.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
    openBtn.focus();
  }

  if (openBtn && closeBtn && drawer) {
    openBtn.addEventListener("click", openDrawer);
    closeBtn.addEventListener("click", closeDrawer);

    /* Any tap inside the drawer — background, a nav link, or the close
       button — closes it; links still navigate normally afterwards. */
    drawer.addEventListener("click", closeDrawer);

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && drawer.getAttribute("data-open") === "true") {
        closeDrawer();
      }
    });
  }

  /* ---------------- Header: solid + hide-on-scroll + progress bar ---------------- */
  var header = document.getElementById("siteHeader");
  var progress = document.getElementById("scrollProgress");
  var lastY = window.scrollY;
  var ticking = false;

  function onScroll() {
    var y = window.scrollY;
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;
    var pct = docHeight > 0 ? y / docHeight : 0;

    if (header) {
      header.classList.toggle("is-solid", y > 40);
      if (y > lastY && y > 160) {
        header.classList.add("is-hidden");
      } else {
        header.classList.remove("is-hidden");
      }
    }
    if (progress) {
      progress.style.transform = "scaleX(" + Math.min(Math.max(pct, 0), 1) + ")";
    }
    lastY = y;
    ticking = false;
  }

  window.addEventListener(
    "scroll",
    function () {
      if (!ticking) {
        window.requestAnimationFrame(onScroll);
        ticking = true;
      }
    },
    { passive: true }
  );
  onScroll();

  /* ---------------- Parallax hero (subtle, disabled on reduced motion) ---------------- */
  var heroMedia = document.getElementById("heroMedia");
  if (heroMedia && !reduceMotion) {
    window.addEventListener(
      "scroll",
      function () {
        var y = window.scrollY;
        if (y < window.innerHeight) {
          heroMedia.style.transform = "translateY(" + y * 0.15 + "px)";
        }
      },
      { passive: true }
    );
  }

  /* ---------------- Scroll reveal ---------------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -10% 0px" }
    );
    revealEls.forEach(function (el) {
      io.observe(el);
    });

    /* Safety net: never leave a section permanently invisible if the
       observer misses an element (e.g. a direct #anchor jump on load,
       or a very short section near the bottom of the page). */
    window.setTimeout(function () {
      revealEls.forEach(function (el) {
        el.classList.add("is-visible");
      });
    }, 3000);
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* ---------------- Footer year ---------------- */
  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ---------------- Galería: carrusel + lightbox ---------------- */
  var track = document.getElementById("galleryTrack");
  var prevBtn = document.getElementById("galleryPrev");
  var nextBtn = document.getElementById("galleryNext");
  var dotsWrap = document.getElementById("galleryDots");

  if (track) {
    var slideBtns = Array.prototype.slice.call(track.querySelectorAll(".carousel-slide-btn"));

    var slides = slideBtns.map(function (btn) {
      var img = btn.querySelector("img");
      var caption = btn.querySelector(".carousel-caption");
      return {
        btn: btn,
        full: img.getAttribute("src"),
        alt: img.getAttribute("alt"),
        caption: caption ? caption.textContent : ""
      };
    });

    /* Dots */
    var dots = [];
    if (dotsWrap) {
      slides.forEach(function (slide, i) {
        var dot = document.createElement("button");
        dot.className = "carousel-dot";
        dot.type = "button";
        dot.setAttribute("role", "tab");
        dot.setAttribute("aria-selected", i === 0 ? "true" : "false");
        dot.setAttribute("aria-label", "Ir a la foto " + (i + 1) + " de " + slides.length);
        dot.addEventListener("click", function () {
          slides[i].btn.parentElement.scrollIntoView({
            behavior: reduceMotion ? "auto" : "smooth",
            block: "nearest",
            inline: "center"
          });
        });
        dotsWrap.appendChild(dot);
        dots.push(dot);
      });
    }

    function nearestSlideIndex() {
      var trackCenter = track.scrollLeft + track.clientWidth / 2;
      var closest = 0;
      var closestDist = Infinity;
      slides.forEach(function (slide, i) {
        var li = slide.btn.parentElement;
        var center = li.offsetLeft + li.offsetWidth / 2;
        var dist = Math.abs(center - trackCenter);
        if (dist < closestDist) {
          closestDist = dist;
          closest = i;
        }
      });
      return closest;
    }

    function syncDots() {
      var active = nearestSlideIndex();
      dots.forEach(function (dot, i) {
        dot.setAttribute("aria-selected", i === active ? "true" : "false");
      });
    }

    var scrollTicking = false;
    track.addEventListener(
      "scroll",
      function () {
        if (!scrollTicking) {
          window.requestAnimationFrame(function () {
            syncDots();
            scrollTicking = false;
          });
          scrollTicking = true;
        }
      },
      { passive: true }
    );
    syncDots();

    function scrollByOneSlide(dir) {
      var amount = track.clientWidth * 0.82 * dir;
      track.scrollBy({ left: amount, behavior: reduceMotion ? "auto" : "smooth" });
    }

    if (prevBtn) prevBtn.addEventListener("click", function () { scrollByOneSlide(-1); });
    if (nextBtn) nextBtn.addEventListener("click", function () { scrollByOneSlide(1); });

    /* Lightbox */
    var lightbox = document.getElementById("lightbox");
    var lightboxImg = document.getElementById("lightboxImg");
    var lightboxCaption = document.getElementById("lightboxCaption");
    var lightboxCounter = document.getElementById("lightboxCounter");
    var lightboxClose = document.getElementById("lightboxClose");
    var lightboxPrev = document.getElementById("lightboxPrev");
    var lightboxNext = document.getElementById("lightboxNext");
    var currentIndex = 0;
    var lastFocused = null;

    function renderLightbox() {
      var slide = slides[currentIndex];
      lightboxImg.src = slide.full;
      lightboxImg.alt = slide.alt;
      lightboxCaption.textContent = slide.caption;
      lightboxCounter.textContent = (currentIndex + 1) + " / " + slides.length;
    }

    function openLightbox(index) {
      currentIndex = index;
      lastFocused = document.activeElement;
      renderLightbox();
      lightbox.setAttribute("data-open", "true");
      document.body.style.overflow = "hidden";
      lightboxClose.focus();
    }

    function closeLightbox() {
      lightbox.setAttribute("data-open", "false");
      document.body.style.overflow = "";
      lightboxImg.src = "";
      if (lastFocused) lastFocused.focus();
    }

    function showNext(dir) {
      currentIndex = (currentIndex + dir + slides.length) % slides.length;
      renderLightbox();
    }

    slides.forEach(function (slide, i) {
      slide.btn.addEventListener("click", function () {
        openLightbox(i);
      });
    });

    if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
    if (lightboxPrev) lightboxPrev.addEventListener("click", function () { showNext(-1); });
    if (lightboxNext) lightboxNext.addEventListener("click", function () { showNext(1); });

    if (lightbox) {
      lightbox.addEventListener("click", function (e) {
        if (e.target === lightbox) closeLightbox();
      });
    }

    document.addEventListener("keydown", function (e) {
      if (!lightbox || lightbox.getAttribute("data-open") !== "true") return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") showNext(-1);
      if (e.key === "ArrowRight") showNext(1);
    });
  }
})();
