/* ==========================================================================
   Academic Profile Interactivity — Pure Vanilla JavaScript
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initFooterYear();
  initNavbar();
  initScrollSpy();
  initResearchFilters();
  initAbstractToggles();
  initCopyCitations();
  initCertificateModal();
  initContactForm();
});

function initFooterYear() {
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

/* -------------------- Mobile Nav & Sticky Shadow -------------------- */
function initNavbar() {
  const navbar = document.getElementById("navbar");
  const navToggle = document.getElementById("nav-toggle");
  const navMenu = document.getElementById("nav-menu");

  if (!navbar || !navToggle || !navMenu) return;

  const setMenuOpen = (isOpen) => {
    navMenu.classList.toggle("open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
  };

  navToggle.addEventListener("click", () => {
    const isCurrentlyOpen = navMenu.classList.contains("open");
    setMenuOpen(!isCurrentlyOpen);
  });

  navMenu.addEventListener("click", (event) => {
    if (event.target.closest(".nav-link")) {
      setMenuOpen(false);
    }
  });

  document.addEventListener("click", (event) => {
    if (!navbar.contains(event.target) && navMenu.classList.contains("open")) {
      setMenuOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navMenu.classList.contains("open")) {
      setMenuOpen(false);
      navToggle.focus();
    }
  });

  const handleScrollShadow = () => {
    navbar.classList.toggle("scrolled", window.scrollY > 12);
  };
  handleScrollShadow();
  window.addEventListener("scroll", handleScrollShadow, { passive: true });
}

/* -------------------- Active Nav Link Scroll Spy -------------------- */
function initScrollSpy() {
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute("href");
      return id && id.startsWith("#") ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  if (!sections.length) return;

  const setActiveLink = (id) => {
    navLinks.forEach((link) => {
      const matches = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("active", matches);
    });
  };

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveLink(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-30% 0px -55% 0px",
        threshold: 0,
      }
    );

    sections.forEach((section) => observer.observe(section));
  }
}

/* -------------------- Research Papers Filtering -------------------- */
function initResearchFilters() {
  const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));
  const cards = Array.from(document.querySelectorAll(".research-card"));

  if (!filterButtons.length || !cards.length) return;

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selected = button.dataset.filter || "all";

      filterButtons.forEach((btn) => {
        const isActive = btn === button;
        btn.classList.toggle("active", isActive);
        btn.setAttribute("aria-selected", String(isActive));
      });

      cards.forEach((card) => {
        const category = card.dataset.category;
        const shouldShow = selected === "all" || category === selected;
        card.classList.toggle("is-hidden", !shouldShow);
      });
    });
  });
}

/* -------------------- Abstract Expand / Collapse -------------------- */
function initAbstractToggles() {
  const buttons = document.querySelectorAll(".toggle-abstract-btn");

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const card = button.closest(".research-card");
      const abstractBox = card ? card.querySelector(".abstract-box") : null;
      if (!abstractBox) return;

      const isHidden = abstractBox.hasAttribute("hidden");
      if (isHidden) {
        abstractBox.removeAttribute("hidden");
        button.setAttribute("aria-expanded", "true");
        button.textContent = "Hide Summary";
      } else {
        abstractBox.setAttribute("hidden", "");
        button.setAttribute("aria-expanded", "false");
        button.textContent = "Read Summary";
      }
    });
  });
}

/* -------------------- Copy Citation + Toast -------------------- */
let toastTimer = null;

function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;

  toast.textContent = message;
  toast.removeAttribute("hidden");

  if (toastTimer) {
    clearTimeout(toastTimer);
  }
  toastTimer = setTimeout(() => {
    toast.setAttribute("hidden", "");
  }, 2600);
}

function initCopyCitations() {
  const citeButtons = document.querySelectorAll(".copy-cite-btn");

  citeButtons.forEach((button) => {
    button.addEventListener("click", async () => {
      const citation = button.dataset.citation;
      if (!citation) return;

      let copied = false;
      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(citation);
          copied = true;
        } catch {
          copied = false;
        }
      }

      if (!copied) {
        const helper = document.createElement("textarea");
        helper.value = citation;
        helper.setAttribute("readonly", "");
        helper.style.position = "fixed";
        helper.style.left = "-9999px";
        document.body.appendChild(helper);
        helper.select();
        try {
          copied = document.execCommand("copy");
        } catch {
          copied = false;
        }
        document.body.removeChild(helper);
      }

      showToast(copied ? "Citation copied to clipboard." : "Unable to copy citation automatically.");
    });
  });
}

/* -------------------- Certificate Details Modal -------------------- */
function initCertificateModal() {
  const modal = document.getElementById("cert-modal");
  const closeBtn = document.getElementById("modal-close");
  const titleEl = document.getElementById("modal-cert-title");
  const issuerEl = document.getElementById("modal-cert-issuer");
  const dateEl = document.getElementById("modal-cert-date");
  const idEl = document.getElementById("modal-cert-id");
  const summaryEl = document.getElementById("modal-cert-summary");

  if (!modal || !closeBtn || !titleEl || !issuerEl || !dateEl || !idEl || !summaryEl) {
    return;
  }

  let lastTrigger = null;

  const openModal = (trigger) => {
    lastTrigger = trigger;
    titleEl.textContent = trigger.dataset.title || "";
    issuerEl.textContent = `Issued by ${trigger.dataset.issuer || ""}`;
    dateEl.textContent = trigger.dataset.date || "";
    idEl.textContent = `Credential ID: ${trigger.dataset.id || ""}`;
    summaryEl.textContent = trigger.dataset.summary || "";
    modal.removeAttribute("hidden");
    closeBtn.focus();
  };

  const closeModal = () => {
    modal.setAttribute("hidden", "");
    if (lastTrigger) {
      lastTrigger.focus();
    }
  };

  document.querySelectorAll(".view-cert-btn").forEach((button) => {
    button.addEventListener("click", () => openModal(button));
  });

  closeBtn.addEventListener("click", closeModal);

  modal.addEventListener("click", (event) => {
    if (event.target === modal) {
      closeModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.hasAttribute("hidden")) {
      closeModal();
    }
  });
}

/* -------------------- Contact Form Validation -------------------- */
function initContactForm() {
  const form = document.getElementById("contact-form");
  const nameInput = document.getElementById("sender-name");
  const emailInput = document.getElementById("sender-email");
  const topicInput = document.getElementById("inquiry-topic");
  const messageInput = document.getElementById("sender-message");

  const errorName = document.getElementById("error-name");
  const errorEmail = document.getElementById("error-email");
  const errorMessage = document.getElementById("error-message");
  const formStatus = document.getElementById("form-status");

  if (!form || !nameInput || !emailInput || !messageInput || !formStatus) return;

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    errorName.textContent = "";
    errorEmail.textContent = "";
    errorMessage.textContent = "";
    formStatus.textContent = "";
    formStatus.classList.remove("success");

    let valid = true;
    const nameVal = nameInput.value.trim();
    const emailVal = emailInput.value.trim();
    const messageVal = messageInput.value.trim();

    if (nameVal.length < 2) {
      errorName.textContent = "Please enter your full name.";
      valid = false;
    }

    if (!emailPattern.test(emailVal)) {
      errorEmail.textContent = "Please enter a valid email address.";
      valid = false;
    }

    if (messageVal.length < 10) {
      errorMessage.textContent = "Please write a message of at least 10 characters.";
      valid = false;
    }

    if (!valid) return;

    const topicVal = topicInput ? topicInput.value : "Inquiry";
    formStatus.textContent = `Thank you, ${nameVal}! Your "${topicVal}" message has been recorded in this front-end preview.`;
    formStatus.classList.add("success");
    form.reset();
  });
}
