(function () {
  "use strict";

  // Realistic base rates (per hour for freelancers, per 1,000 views/followers for creators)
  const ROLE_CONFIG = {
    video_editor: {
      label: "Video Editor",
      isCreator: false,
      base: { INR: 800, USD: 25 },
    },
    web_developer: {
      label: "Web Developer",
      isCreator: false,
      base: { INR: 1200, USD: 40 },
    },
    graphic_designer: {
      label: "Graphic Designer",
      isCreator: false,
      base: { INR: 700, USD: 22 },
    },
    content_writer: {
      label: "Content Writer",
      isCreator: false,
      base: { INR: 600, USD: 18 },
    },
    creator: {
      label: "YouTube/Instagram Creator",
      isCreator: true,
      base: { INR: 500, USD: 12 }, // per 1,000 views/followers
    },
  };

  const CURRENCY_CONFIG = {
    INR: { symbol: "₹", locale: "en-IN" },
    USD: { symbol: "$", locale: "en-US" },
  };

  const EXPERIENCE_LABELS = {
    "1": "Beginner",
    "1.5": "Intermediate",
    "2.5": "Expert",
  };

  let currentCurrency = "INR";
  let lastCalculation = null;

  // DOM References
  const form = document.getElementById("rateForm");
  const currencyButtons = document.querySelectorAll(".toggle-btn");
  const roleSelect = document.getElementById("roleSelect");
  const experienceSelect = document.getElementById("experienceSelect");
  const unitsLabel = document.getElementById("unitsLabel");
  const unitsInput = document.getElementById("unitsInput");
  const unitsHint = document.getElementById("unitsHint");
  const errorMessage = document.getElementById("errorMessage");

  const resultCard = document.getElementById("resultCard");
  const resultBadge = document.getElementById("resultBadge");
  const projectRateOutput = document.getElementById("projectRateOutput");
  const unitRateLabel = document.getElementById("unitRateLabel");
  const hourlyRateOutput = document.getElementById("hourlyRateOutput");
  const rushRateOutput = document.getElementById("rushRateOutput");
  const calculationNote = document.getElementById("calculationNote");

  function formatMoney(amount, currency) {
    const safeAmount = Number.isFinite(amount) && amount >= 0 ? amount : 0;
    const cfg = CURRENCY_CONFIG[currency] || CURRENCY_CONFIG.INR;
    return `${cfg.symbol}${Math.round(safeAmount).toLocaleString(cfg.locale)}`;
  }

  function showError(msg) {
    errorMessage.textContent = msg;
    errorMessage.hidden = false;
  }

  function clearError() {
    errorMessage.textContent = "";
    errorMessage.hidden = true;
  }

  function updateUnitLabels() {
    const role = ROLE_CONFIG[roleSelect.value] || ROLE_CONFIG.video_editor;
    if (role.isCreator) {
      unitsLabel.textContent = "Monthly Views / Followers";
      unitsInput.placeholder = "e.g., 25000";
      unitsHint.textContent =
        "Rate is calculated per 1,000 monthly views or followers.";
    } else {
      unitsLabel.textContent = "Project Hours";
      unitsInput.placeholder = "e.g., 10";
      unitsHint.textContent =
        "Enter total estimated hours for this project.";
    }
  }

  function renderResults(roleKey, expKey, rawUnits) {
    const role = ROLE_CONFIG[roleKey] || ROLE_CONFIG.video_editor;
    const multiplier = parseFloat(expKey);
    const safeMultiplier = Number.isFinite(multiplier) && multiplier > 0 ? multiplier : 1;
    const baseRate = role.base[currentCurrency] ?? role.base.INR;

    // Effective unit rate (per hour or per 1K views/followers)
    const unitRate = baseRate * safeMultiplier;
    const billableUnits = role.isCreator ? rawUnits / 1000 : rawUnits;
    const projectRate = unitRate * billableUnits;
    const rushRate = projectRate * 1.25;

    resultBadge.textContent = EXPERIENCE_LABELS[expKey] || "Custom";
    projectRateOutput.textContent = formatMoney(projectRate, currentCurrency);

    if (role.isCreator) {
      unitRateLabel.textContent = "Rate per 1K Views/Followers";
      hourlyRateOutput.textContent = formatMoney(unitRate, currentCurrency);
      calculationNote.textContent = `Based on ${rawUnits.toLocaleString()} views/followers × ${formatMoney(
        unitRate,
        currentCurrency
      )} per 1K (${role.label}).`;
    } else {
      unitRateLabel.textContent = "Hourly Rate";
      hourlyRateOutput.textContent = formatMoney(unitRate, currentCurrency);
      calculationNote.textContent = `Based on ${rawUnits} hrs × ${formatMoney(
        unitRate,
        currentCurrency
      )}/hr (${role.label}).`;
    }

    rushRateOutput.textContent = formatMoney(rushRate, currentCurrency);
    resultCard.hidden = false;
  }

  function handleCalculate(event) {
    if (event) event.preventDefault();
    clearError();

    const rawValue = unitsInput.value.trim();
    const parsedUnits = Number(rawValue);

    if (!rawValue || !Number.isFinite(parsedUnits) || parsedUnits <= 0) {
      const role = ROLE_CONFIG[roleSelect.value] || ROLE_CONFIG.video_editor;
      showError(
        role.isCreator
          ? "Please enter a valid number of monthly views or followers greater than 0."
          : "Please enter a valid number of project hours greater than 0."
      );
      return;
    }

    lastCalculation = {
      roleKey: roleSelect.value,
      expKey: experienceSelect.value,
      rawUnits: parsedUnits,
    };

    renderResults(
      lastCalculation.roleKey,
      lastCalculation.expKey,
      lastCalculation.rawUnits
    );
  }

  // Event Listeners
  currencyButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selected = btn.dataset.currency;
      if (!CURRENCY_CONFIG[selected] || selected === currentCurrency) return;

      currentCurrency = selected;
      currencyButtons.forEach((b) => {
        const isActive = b.dataset.currency === currentCurrency;
        b.classList.toggle("active", isActive);
        b.setAttribute("aria-pressed", String(isActive));
      });

      if (lastCalculation) {
        renderResults(
          lastCalculation.roleKey,
          lastCalculation.expKey,
          lastCalculation.rawUnits
        );
      }
    });
  });

  roleSelect.addEventListener("change", () => {
    updateUnitLabels();
    clearError();
  });

  unitsInput.addEventListener("input", () => {
    if (!errorMessage.hidden) clearError();
  });

  form.addEventListener("submit", handleCalculate);

  // Initialize
  updateUnitLabels();
})();
