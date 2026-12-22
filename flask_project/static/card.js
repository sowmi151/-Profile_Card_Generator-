const PROFILE_STORAGE_KEY = "sakura_validated_profile_card";
const DRAFT_STORAGE_KEY = "sakura_profile_draft";

function spawnPetals() {
  const layer = document.getElementById("petal-layer");
  if (!layer) return;
  ["6%", "18%", "34%", "52%", "70%", "84%", "92%"].forEach((left, i) => {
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

function getInitials(name) {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "✦";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function renderProfile() {
  let profile = null;
  try {
    profile = JSON.parse(sessionStorage.getItem(PROFILE_STORAGE_KEY) || "null");
  } catch {
    profile = null;
  }

  if (
    !profile ||
    typeof profile.name !== "string" ||
    typeof profile.bio !== "string" ||
    typeof profile.image_url !== "string" ||
    !profile.image_url.startsWith("https://")
  ) {
    window.location.replace("/");
    return;
  }

  // Strictly safe textContent (never innerHTML)
  document.getElementById("card-name").textContent = profile.name;
  document.getElementById("card-bio").textContent = profile.bio;

  const img = document.getElementById("card-image");
  const fallback = document.getElementById("image-fallback");
  document.getElementById("fallback-initials").textContent = getInitials(profile.name);

  img.alt = `${profile.name}'s profile portrait`;
  img.addEventListener("error", () => {
    img.classList.add("hidden");
    fallback.classList.remove("hidden");
  });
  img.src = profile.image_url;
}

document.getElementById("edit-btn").addEventListener("click", () => {
  window.location.href = "/";
});

document.getElementById("new-btn").addEventListener("click", () => {
  sessionStorage.removeItem(PROFILE_STORAGE_KEY);
  sessionStorage.removeItem(DRAFT_STORAGE_KEY);
  window.location.href = "/";
});

spawnPetals();
renderProfile();
