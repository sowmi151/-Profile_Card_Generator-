const MAX_BIO_LENGTH = 160;
const PROFILE_STORAGE_KEY = "sakura_validated_profile_card";
const DRAFT_STORAGE_KEY = "sakura_profile_draft";

const form = document.getElementById("profile-form");
const nameInput = document.getElementById("name");
const bioInput = document.getElementById("bio");
const imageUrlInput = document.getElementById("image_url");
const bioCounter = document.getElementById("bio-counter");
const banner = document.getElementById("form-banner");
const submitBtn = document.getElementById("submit-btn");

function spawnPetals() {
  const layer = document.getElementById("petal-layer");
  if (!layer) return;
  const positions = ["6%", "18%", "34%", "52%", "70%", "84%", "92%"];
  positions.forEach((left, i) => {
    const petal = document.createElement("span");
    petal.className = "petal";
    const size = 9 + (i % 4) * 2;
    petal.style.left = left;
    petal.style.width = `${size}px`;
    petal.style.height = `${Math.round(size * 0.72)}px`;
    petal.style.animationDuration = `${15 + (i % 5) * 2}s`;
    petal.style.animationDelay = `-${i * 2.5}s`;
    layer.appendChild(petal);
  });
}

function updateCounter() {
  const len = bioInput.value.length;
  bioCounter.textContent = `${len} / ${MAX_BIO_LENGTH}`;
  bioCounter.classList.toggle("over", len > MAX_BIO_LENGTH);
}

function clearErrors() {
  banner.textContent = "";
  banner.className = "banner hidden";
  ["name", "bio", "image_url"].forEach((field) => {
    const input = document.getElementById(field);
    const err = document.getElementById(`${field}-error`);
    if (input) input.classList.remove("invalid");
    if (err) {
      err.textContent = "";
      err.classList.add("hidden");
    }
  });
}

function showErrors(message, fieldErrors) {
  banner.textContent = message || "Please fix the highlighted fields.";
  banner.className = "banner";
  if (fieldErrors && typeof fieldErrors === "object") {
    Object.entries(fieldErrors).forEach(([field, msg]) => {
      const input = document.getElementById(field);
      const err = document.getElementById(`${field}-error`);
      if (input) input.classList.add("invalid");
      if (err && typeof msg === "string") {
        err.textContent = msg;
        err.classList.remove("hidden");
      }
    });
  }
}

function restoreDraft() {
  try {
    const raw = sessionStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return;
    const draft = JSON.parse(raw);
    if (typeof draft.name === "string") nameInput.value = draft.name;
    if (typeof draft.bio === "string") bioInput.value = draft.bio;
    if (typeof draft.image_url === "string") imageUrlInput.value = draft.image_url;
  } catch {
    // Ignore invalid draft
  }
  updateCounter();
}

function saveDraft() {
  try {
    sessionStorage.setItem(
      DRAFT_STORAGE_KEY,
      JSON.stringify({
        name: nameInput.value,
        bio: bioInput.value,
        image_url: imageUrlInput.value,
      })
    );
  } catch {
    // Ignore storage errors
  }
}

[nameInput, bioInput, imageUrlInput].forEach((input) => {
  input.addEventListener("input", () => {
    input.classList.remove("invalid");
    const err = document.getElementById(`${input.id}-error`);
    if (err) {
      err.textContent = "";
      err.classList.add("hidden");
    }
    if (input === bioInput) updateCounter();
    saveDraft();
  });
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearErrors();
  submitBtn.disabled = true;
  submitBtn.textContent = "Creating Card...";

  try {
    const response = await fetch("/profile", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: nameInput.value,
        bio: bioInput.value,
        image_url: imageUrlInput.value,
      }),
    });

    const data = await response.json();

    if (!response.ok || !data.ok) {
      showErrors(data.error, data.errors);
      return;
    }

    sessionStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(data.profile || data));
    saveDraft();
    banner.textContent = "Profile card created! Opening your card...";
    banner.className = "banner success";
    setTimeout(() => {
      window.location.href = "/card.html";
    }, 500);
  } catch {
    showErrors("Could not reach the Flask server. Please verify it is running.", {});
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Create Card";
  }
});

spawnPetals();
restoreDraft();
