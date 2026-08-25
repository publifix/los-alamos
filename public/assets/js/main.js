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
})();
