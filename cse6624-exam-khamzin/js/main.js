/* main.js - Satbayev Chess Ladder
   Student: Khamzin Daniyal (070301552252)
   Course: CSE6624 Web Development Final Exam
   Niche 23: Chess club with online ladder
*/

// Safe localStorage wrapper with in-memory fallback (prevents crashes in strict private mode)
const memoryFallback = {};

function safeStorageGet(key) {
  if (Object.prototype.hasOwnProperty.call(memoryFallback, key)) return memoryFallback[key];
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeStorageSet(key, value) {
  try {
    window.localStorage.setItem(key, value);
    delete memoryFallback[key];
    return true;
  } catch {
    memoryFallback[key] = value;
    return false;
  }
}

// Run scripts after DOM is fully loaded
document.addEventListener("DOMContentLoaded", () => {
  initMobileMenu();
  initThemeToggle();
  initLadderFilters();
  initEloCalculator();
  initChallengeQueue();
  initFaqAccordion();
});

// Keep navigation usable without JavaScript; enhance it only after setup.
function initMobileMenu() {
  const button = document.querySelector(".menu-toggle");
  const menu = document.getElementById("site-menu");
  if (!button || !menu) return;

  const mobile = window.matchMedia("(max-width: 800px)");
  function setOpen(open) {
    button.setAttribute("aria-expanded", String(open));
    button.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    menu.inert = mobile.matches && !open;
  }
  function syncLayout() {
    setOpen(false);
  }
  button.addEventListener("click", () => setOpen(button.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && mobile.matches && button.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      button.focus();
    }
  });
  mobile.addEventListener("change", syncLayout);
  document.body.classList.add("has-mobile-menu");
  syncLayout();
}

/* ==========================================================================
   1. Theme Toggle with LocalStorage
   DEFENCE TIP: document.body.classList.toggle('dark-theme') adds or removes
   the class. We persist the choice in localStorage so it stays across pages.
   ========================================================================== */
function initThemeToggle() {
  const themeBtn = document.getElementById("theme-toggle");
  if (!themeBtn) return;

  function applyTheme(isDark) {
    document.body.classList.toggle("dark-theme", isDark);
    themeBtn.setAttribute("aria-pressed", String(isDark));
  }

  // Check saved theme on initial page load
  const savedTheme = safeStorageGet("satbayev-ladder-theme");
  applyTheme(savedTheme === "dark");
  themeBtn.hidden = false;

  themeBtn.addEventListener("click", () => {
    const nextDark = !document.body.classList.contains("dark-theme");
    applyTheme(nextDark);
    safeStorageSet("satbayev-ladder-theme", nextDark ? "dark" : "light");
  });
}

/* ==========================================================================
   2. Ladder Board Filter & Live Search (ladder.html)
   DEFENCE TIP: We use querySelectorAll to grab all player cards (.ladder-card),
   then filter based on button dataset (data-division) and search input text.
   ========================================================================== */
function initLadderFilters() {
  const searchInput = document.getElementById("player-search");
  const filterBtns = document.querySelectorAll(".filter-btn");
  const cards = document.querySelectorAll(".ladder-card");
  const status = document.getElementById("filter-status");

  if (!cards.length) return; // Exit safely if not on ladder.html

  let currentDivision = "all";
  let searchQuery = "";

  function applyFilters() {
    let matchCount = 0;

    cards.forEach((card) => {
      const division = card.dataset.division || "";
      const text = card.textContent.toLowerCase();

      const matchesDiv = currentDivision === "all" || division === currentDivision;
      const matchesSearch = text.includes(searchQuery);

      card.hidden = !(matchesDiv && matchesSearch);
      if (!card.hidden) matchCount++;
    });

    if (status) {
      status.textContent = matchCount === 0
        ? "No players match the selected filter or search term."
        : `Showing ${matchCount} of ${cards.length} players.`;
    }
  }

  function setActiveButton(targetBtn) {
    filterBtns.forEach((b) => {
      const isMatch = b === targetBtn;
      b.classList.toggle("active", isMatch);
      b.setAttribute("aria-pressed", String(isMatch));
    });
  }

  // Division button click listener
  filterBtns.forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.classList.contains("active")));
    btn.addEventListener("click", () => {
      setActiveButton(btn);
      currentDivision = btn.dataset.division || "all";
      applyFilters();
    });
  });

  // Search input live listener
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      searchQuery = e.target.value.trim().toLowerCase();
      applyFilters();
    });
  }

  // URL parameter support (e.g. ?division=premier or ?q=khamzin)
  const params = new URLSearchParams(window.location.search);
  const paramDiv = params.get("division");
  const paramSearch = params.get("q");

  if (paramDiv) {
    const targetBtn = [...filterBtns].find(button => button.dataset.division === paramDiv);
    if (targetBtn) {
      setActiveButton(targetBtn);
      currentDivision = paramDiv;
    }
  }

  if (paramSearch && searchInput) {
    searchInput.value = paramSearch;
    searchQuery = paramSearch.trim().toLowerCase();
  }

  applyFilters();
}

/* ==========================================================================
   3. Interactive FIDE Elo Match Probability Calculator (ladder.html)
   DEFENCE TIP: Expected score formula:
   E_A = 1 / (1 + 10 ^ ((R_B - R_A) / 400))
   FIDE rating delta: Delta = K * (ActualScore - ExpectedScore), here K = 20.
   ========================================================================== */
function initEloCalculator() {
  const ratingAInput = document.getElementById("calc-rating-a");
  const ratingBInput = document.getElementById("calc-rating-b");
  const resultProbA = document.getElementById("calc-prob-a");
  const resultProbB = document.getElementById("calc-prob-b");
  const deltaWin = document.getElementById("calc-delta-win");
  const deltaDraw = document.getElementById("calc-delta-draw");
  const deltaLoss = document.getElementById("calc-delta-loss");

  if (!ratingAInput || !ratingBInput) return; // Exit safely if not on ladder.html

  function calculateElo() {
    const ratings = [ratingAInput, ratingBInput];
    ratings.forEach(input => input.setAttribute("aria-invalid", String(!input.validity.valid)));
    if (ratings.some(input => !input.validity.valid)) {
      [resultProbA, resultProbB, deltaWin, deltaDraw, deltaLoss].forEach(output => {
        if (output) output.textContent = "—";
      });
      return;
    }

    const rA = ratingAInput.valueAsNumber;
    const rB = ratingBInput.valueAsNumber;

    // Logistic expected score
    const expectedA = 1 / (1 + Math.pow(10, (rB - rA) / 400));
    const expectedB = 1 - expectedA;

    // Illustrative K-factor; official ratings depend on the player and regulations
    const k = 20;
    const changeWin = Math.round(k * (1 - expectedA));
    const changeDraw = Math.round(k * (0.5 - expectedA));
    const changeLoss = Math.round(k * (0 - expectedA));

    // Update DOM outputs
    if (resultProbA) resultProbA.textContent = (expectedA * 100).toFixed(1) + "%";
    if (resultProbB) resultProbB.textContent = (expectedB * 100).toFixed(1) + "%";
    if (deltaWin) deltaWin.textContent = (changeWin >= 0 ? "+" : "") + changeWin;
    if (deltaDraw) deltaDraw.textContent = (changeDraw >= 0 ? "+" : "") + changeDraw;
    if (deltaLoss) deltaLoss.textContent = changeLoss.toString();
  }

  ratingAInput.addEventListener("input", calculateElo);
  ratingBInput.addEventListener("input", calculateElo);
  calculateElo(); // Initial calculation on load
}

/* ==========================================================================
   4. Form Validation & Persistent Queue (challenge.html)
   DEFENCE TIP: e.preventDefault() stops default page reload. We validate each
   field, display specific error tips, and on success store in localStorage
   under 'satbayev-ladder-challenges'. Clearing saves "[]" so empty stays empty.
   ========================================================================== */
function initChallengeQueue() {
  const form = document.getElementById("challenge-form");
  const queueList = document.getElementById("challenge-queue");
  const clearBtn = document.getElementById("clear-queue-btn");
  const feedback = document.getElementById("form-feedback");

  if (!form || !queueList) return; // Exit safely if not on challenge.html

  const STORAGE_KEY = "satbayev-ladder-challenges";
  form.noValidate = true;

  function getStoredChallenges() {
    try {
      const parsed = JSON.parse(safeStorageGet(STORAGE_KEY));
      return Array.isArray(parsed) ? parsed.filter(item => item && typeof item === "object") : [];
    } catch {
      return [];
    }
  }

  // Escape HTML special characters before injecting text
  function escapeHtml(val) {
    if (val === null || val === undefined) return "";
    return String(val)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  // Render queue into sidebar DOM
  function renderQueue() {
    const challenges = getStoredChallenges();
    queueList.innerHTML = "";

    if (challenges.length === 0) {
      queueList.innerHTML = `<li style="font-size: 0.85rem; color: var(--text-muted); font-style: italic; padding: 0.5rem 0;">No active challenges yet. Submit a slip to record one!</li>`;
      return;
    }

    challenges.forEach((item, index) => {
      const li = document.createElement("li");
      li.className = "queue-item";
      li.innerHTML = `
        <div style="min-width: 0; padding-right: 0.75rem;">
          <strong>${escapeHtml(item.challenger)}</strong> vs <em>${escapeHtml(item.opponent)}</em>
          <div style="font-size: 0.78rem; color: var(--text-muted); margin-top: 0.2rem; overflow-wrap: anywhere;">
            ${escapeHtml(item.division)} &bull; ${escapeHtml(item.timeControl)} &bull; ${escapeHtml(item.date)}
          </div>
          ${item.notes ? `<div class="queue-note">${escapeHtml(item.notes)}</div>` : ""}
        </div>
        <button type="button" class="queue-del" data-index="${index}" aria-label="Remove challenge for ${escapeHtml(item.challenger)}" title="Remove challenge">&times;</button>
      `;
      queueList.appendChild(li);
    });
  }

  // Delete single challenge item handler (event delegation)
  queueList.addEventListener("click", (e) => {
    const delBtn = e.target.closest(".queue-del");
    if (!delBtn) return;

    const index = parseInt(delBtn.dataset.index, 10);
    const challenges = getStoredChallenges();
    if (Number.isInteger(index) && index >= 0 && index < challenges.length) {
      challenges.splice(index, 1);
      safeStorageSet(STORAGE_KEY, JSON.stringify(challenges));
      renderQueue();
      const remainingButtons = queueList.querySelectorAll(".queue-del");
      const nextFocus = remainingButtons[Math.min(index, remainingButtons.length - 1)] ?? clearBtn;
      nextFocus?.focus();
    }
  });

  // Clear all button saves empty array "[]" so queue stays cleared after reload
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      safeStorageSet(STORAGE_KEY, JSON.stringify([]));
      renderQueue();
    });
  }

  function clearValidation() {
    form.querySelectorAll(".field-error").forEach(el => (el.textContent = ""));
    form.querySelectorAll("[aria-invalid]").forEach(input => input.removeAttribute("aria-invalid"));
    if (feedback) {
      feedback.className = "form-feedback";
      feedback.textContent = "";
    }
  }

  form.addEventListener("reset", clearValidation);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearValidation();

    const nameInput = document.getElementById("challenger-name");
    const emailInput = document.getElementById("challenger-email");
    const divSelect = document.getElementById("challenger-division");
    const oppSelect = document.getElementById("opponent-select");
    const dateInput = document.getElementById("match-date");
    const agreeCheck = document.getElementById("rules-agree");

    const nameVal = nameInput.value.trim();
    const emailVal = emailInput.value.trim();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    let firstInvalid = null;

    function reportError(input, message) {
      input.setAttribute("aria-invalid", "true");
      document.getElementById(input.getAttribute("aria-describedby")).textContent = message;
      firstInvalid ??= input;
    }

    if (nameVal.length < nameInput.minLength) {
      reportError(nameInput, `Please enter your full name (at least ${nameInput.minLength} characters).`);
    }
    if (!emailPattern.test(emailVal)) {
      reportError(emailInput, "Please enter a valid email address.");
    }
    if (!divSelect.value) {
      reportError(divSelect, "Please select your current ladder division.");
    }
    if (!oppSelect.value) {
      reportError(oppSelect, "Please pick a target opponent.");
    }
    if (!dateInput.value) {
      reportError(dateInput, "Please specify a proposed match date and time.");
    } else if (new Date(dateInput.value).getTime() <= Date.now()) {
      reportError(dateInput, "Please choose a match date and time in the future.");
    }
    if (!agreeCheck.checked) {
      reportError(agreeCheck, "Please confirm the rung and touch-move rules.");
    }

    if (firstInvalid) {
      if (feedback) {
        feedback.textContent = "Please correct the highlighted fields before submitting.";
        feedback.classList.add("error");
      }
      firstInvalid.focus();
      return;
    }

    // Build new challenge record
    const newChallenge = {
      id: Date.now(),
      challenger: nameVal,
      division: divSelect.value,
      opponent: oppSelect.value,
      date: dateInput.value.replace("T", " "),
      timeControl: document.getElementById("time-control").value,
      notes: document.getElementById("match-notes").value.trim()
    };

    // Save to localStorage
    const challenges = getStoredChallenges();
    challenges.unshift(newChallenge);
    const savedPersistently = safeStorageSet(STORAGE_KEY, JSON.stringify(challenges));
    renderQueue();
    form.reset();

    if (feedback) {
      const location = savedPersistently ? "in this browser" : "for this visit only";
      feedback.textContent = `Challenge saved ${location} for ${newChallenge.opponent}.`;
      feedback.classList.add("success");
    }
  });

  // Initial render on page load
  renderQueue();
}

/* ==========================================================================
   5. Interactive FAQ Accordion (rules.html)
   DEFENCE TIP: Clicking .accordion-header toggles .is-open class on parent
   item and switches aria-expanded true/false for accessibility screen readers.
   ========================================================================== */
function initFaqAccordion() {
  const headers = document.querySelectorAll(".accordion-header");
  if (!headers.length) return;

  headers.forEach((header) => {
    header.addEventListener("click", () => {
      const parentItem = header.closest(".accordion-item");
      const isOpen = parentItem.classList.contains("is-open");
      const icon = header.querySelector(".accordion-icon");

      // Close other accordion items (accordion single-open pattern)
      document.querySelectorAll(".accordion-item").forEach((item) => {
        item.classList.remove("is-open");
        const btn = item.querySelector(".accordion-header");
        if (btn) btn.setAttribute("aria-expanded", "false");
        const ic = item.querySelector(".accordion-icon");
        if (ic) ic.textContent = "+";
      });

      // If it wasn't open, open it now
      if (!isOpen) {
        parentItem.classList.add("is-open");
        header.setAttribute("aria-expanded", "true");
        if (icon) icon.textContent = "−";
      }
    });
  });
}
