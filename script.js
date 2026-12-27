const config = window.KIRAN_SUPABASE;
const categories = ["Blouses", "Dresses", "Maggam work", "Other tailoring"];
const localReviewKey = "kiran-fashions-reviews-v1";

function localReviews() {
  try { return JSON.parse(localStorage.getItem(localReviewKey)) || []; } catch { return []; }
}

async function supabase(path, options = {}, token = "") {
  if (!config?.url || !config?.key) throw new Error("Supabase is not configured yet.");
  const headers = { apikey: config.key, ...(options.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`${config.url}${path}`, { ...options, headers });
  const text = await response.text();
  let result = null;
  try { result = text ? JSON.parse(text) : null; } catch { result = text; }
  if (!response.ok) throw new Error(result?.message || result?.msg || result?.error_description || `Supabase request failed (${response.status}).`);
  return result;
}

function showRating(reviews) {
  const count = reviews.length;
  const average = count ? reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) / count : 0;
  const rounded = Math.round(average);
  const stars = document.querySelector("#rating-summary-stars");
  const averageNode = document.querySelector("#rating-summary-average");
  const countNode = document.querySelector("#rating-summary-count");
  const summary = document.querySelector(".rating-summary");
  if (stars) stars.textContent = `${"★".repeat(rounded)}${"☆".repeat(5 - rounded)}`;
  if (averageNode) averageNode.textContent = average.toFixed(1);
  if (countNode) countNode.textContent = `${count} customer rating${count === 1 ? "" : "s"}`;
  if (summary) summary.setAttribute("aria-label", `Customer rating: ${average.toFixed(1)} out of 5, from ${count} reviews. Click to read or leave a review.`);
}

function showReviewCards(reviews) {
  const list = document.querySelector("#review-list");
  if (!list) return;
  list.replaceChildren();
  reviews.slice(0, 6).forEach((review) => {
    const card = document.createElement("article"); card.className = "review-item";
    const heading = document.createElement("strong"); heading.textContent = review.name;
    const stars = document.createElement("div"); stars.className = "review-stars"; stars.setAttribute("aria-label", `${review.rating} out of 5 stars`); stars.textContent = `${"★".repeat(review.rating)}${"☆".repeat(5 - review.rating)}`;
    const message = document.createElement("p"); message.textContent = review.message;
    card.append(heading, stars, message); list.append(card);
  });
}

async function loadReviews() {
  try {
    const reviews = await supabase("/rest/v1/customer_reviews?select=id,name,rating,message,created_at&order=created_at.desc&limit=100");
    showRating(reviews); showReviewCards(reviews);
  } catch (error) {
    const status = document.querySelector("#rating-status");
    if (status) status.textContent = "Shared reviews could not load. Please try again later.";
    const cached = localReviews(); showRating(cached); showReviewCards(cached.slice().reverse());
    console.error(error);
  }
}

function drawMeasuringTicks() {
  const path = document.querySelector(".curve-base");
  const ticks = document.querySelector(".curve-ticks");
  if (!path || !ticks) return;
  const length = path.getTotalLength();
  const ns = "http://www.w3.org/2000/svg";
  for (let distance = 0, index = 0; distance <= length; distance += 15, index += 1) {
    const point = path.getPointAtLength(distance);
    const before = path.getPointAtLength(Math.max(0, distance - 1));
    const after = path.getPointAtLength(Math.min(length, distance + 1));
    const dx = after.x - before.x;
    const dy = after.y - before.y;
    const magnitude = Math.hypot(dx, dy) || 1;
    const half = index % 5 === 0 ? 7 : 3.5;
    const nx = -dy / magnitude;
    const ny = dx / magnitude;
    const line = document.createElementNS(ns, "line");
    line.setAttribute("x1", String(point.x - nx * half));
    line.setAttribute("y1", String(point.y - ny * half));
    line.setAttribute("x2", String(point.x + nx * half));
    line.setAttribute("y2", String(point.y + ny * half));
    if (index % 5 === 0) line.classList.add("major");
    ticks.append(line);
  }
}

drawMeasuringTicks();
document.querySelector("#rating-form")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  const status = document.querySelector("#rating-status");
  const review = { name: String(data.get("name")).trim(), rating: Number(data.get("rating")), message: String(data.get("message")).trim() };
  if (status) status.textContent = "Sending your review…";
  try {
    await supabase("/rest/v1/customer_reviews", { method: "POST", headers: { "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify(review) });
    form.reset();
    if (status) status.textContent = "Thank you. Your review is now shared with other visitors.";
    await loadReviews();
  } catch (error) {
    if (status) status.textContent = "Your review could not be sent. Please try again in a moment.";
    console.error(error);
  }
});

function publicImageUrl(path) {
  return `${config.url}/storage/v1/object/public/${config.bucket}/${path.split("/").map(encodeURIComponent).join("/")}`;
}

function renderPortfolio(works) {
  const grid = document.querySelector("#portfolio-grid");
  if (!grid) return;
  grid.replaceChildren();
  categories.forEach((category, index) => {
    const section = document.createElement("article"); section.className = "portfolio-slot";
    const title = document.createElement("h3"); title.className = "portfolio-category"; title.textContent = category;
    const photos = document.createElement("div"); photos.className = "portfolio-photos";
    const items = works.filter((item) => item.category === category);
    if (items.length) items.slice(0, 1).forEach((item) => {
      const figure = document.createElement("figure"); figure.className = "portfolio-figure";
      const image = document.createElement("img"); image.src = publicImageUrl(item.image_path); image.alt = item.title; image.loading = "lazy"; image.dataset.zoomable = "true";
      const open = document.createElement("a"); open.className = "photo-open"; open.href = image.src; open.target = "_blank"; open.rel = "noopener noreferrer"; open.setAttribute("aria-label", `Open and zoom ${item.title}`); open.append(image);
      const caption = document.createElement("figcaption"); caption.textContent = item.title;
      figure.append(open, caption); photos.append(figure);
    });
    else {
      const placeholder = document.createElement("div"); placeholder.className = "portfolio-placeholder";
      const mark = document.createElement("span"); mark.className = "slot-mark"; mark.textContent = `0${index + 1}`;
      const label = document.createElement("span"); label.textContent = category;
      const note = document.createElement("small"); note.textContent = "Workroom photographs will appear here";
      placeholder.append(mark, label, note); photos.append(placeholder);
    }
    section.append(title, photos); grid.append(section);
  });
}

async function loadPortfolio() {
  try {
    const works = await supabase("/rest/v1/portfolio_works?select=id,title,category,image_path,created_at&is_published=eq.true&order=created_at.desc");
    renderPortfolio(works);
  } catch (error) { console.error("Portfolio could not load from Supabase.", error); }
}

async function loadGalleryPage() {
  const container = document.querySelector("#full-gallery");
  if (!container) return;
  try {
    const works = await supabase("/rest/v1/portfolio_works?select=id,title,category,image_path,created_at&is_published=eq.true&order=created_at.desc");
    container.replaceChildren();
    categories.forEach((category) => {
      const section = document.createElement("section"); section.className = "gallery-category";
      const heading = document.createElement("h2"); heading.textContent = category;
      const controls = document.createElement("div"); controls.className = "gallery-controls";
      const previous = document.createElement("button"); previous.type = "button"; previous.textContent = "←"; previous.setAttribute("aria-label", `Scroll ${category} photos left`);
      const next = document.createElement("button"); next.type = "button"; next.textContent = "→"; next.setAttribute("aria-label", `Scroll ${category} photos right`);
      controls.append(previous, next);
      const row = document.createElement("div"); row.className = "gallery-row";
      const track = document.createElement("div"); track.className = "gallery-track"; track.setAttribute("tabindex", "0"); track.setAttribute("aria-label", `${category} photo gallery`);
      const items = works.filter((item) => item.category === category);
      if (items.length) items.forEach((item) => {
        const figure = document.createElement("figure"); figure.className = "gallery-figure";
        const image = document.createElement("img"); image.src = publicImageUrl(item.image_path); image.alt = item.title; image.loading = "lazy"; image.dataset.zoomable = "true";
        const open = document.createElement("a"); open.className = "photo-open"; open.href = image.src; open.target = "_blank"; open.rel = "noopener noreferrer"; open.setAttribute("aria-label", `Open and zoom ${item.title}`); open.append(image);
        const caption = document.createElement("figcaption"); caption.textContent = item.title;
        figure.append(open, caption); track.append(figure);
      });
      else {
        const empty = document.createElement("p"); empty.className = "gallery-empty"; empty.textContent = "New work will be added here soon."; track.append(empty);
      }
      previous.addEventListener("click", () => track.scrollBy({ left: -track.clientWidth * 0.8, behavior: "smooth" }));
      next.addEventListener("click", () => track.scrollBy({ left: track.clientWidth * 0.8, behavior: "smooth" }));
      row.append(track); section.append(heading, controls, row); container.append(section);
    });
  } catch (error) {
    const status = document.querySelector("#gallery-status");
    if (status) status.textContent = "The gallery could not load. Please try again later.";
    console.error(error);
  }
}

function ownerSession() {
  try { return JSON.parse(sessionStorage.getItem("kiran-owner-session") || "null"); } catch { return null; }
}
function saveOwnerSession(session) { sessionStorage.setItem("kiran-owner-session", JSON.stringify(session)); }

async function renderAdminGallery() {
  const list = document.querySelector("#admin-gallery");
  const session = ownerSession();
  if (!list || !session?.access_token) return;
  const works = await supabase("/rest/v1/portfolio_works?select=id,title,category,image_path,created_at&order=created_at.desc", {}, session.access_token);
  list.replaceChildren();
  works.forEach((item) => {
    const row = document.createElement("div"); row.className = "admin-work";
    const image = document.createElement("img"); image.src = publicImageUrl(item.image_path); image.alt = item.title; image.dataset.zoomable = "true";
    const open = document.createElement("a"); open.className = "photo-open"; open.href = image.src; open.target = "_blank"; open.rel = "noopener noreferrer"; open.setAttribute("aria-label", `Open and zoom ${item.title}`); open.append(image);
    const text = document.createElement("span"); text.textContent = `${item.title} · ${item.category}`;
    const remove = document.createElement("button"); remove.type = "button"; remove.textContent = "Remove";
    remove.addEventListener("click", async () => {
      remove.disabled = true;
      try {
        await supabase(`/rest/v1/portfolio_works?id=eq.${encodeURIComponent(item.id)}`, { method: "DELETE" }, session.access_token);
        await supabase(`/storage/v1/object/${config.bucket}`, { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prefixes: [item.image_path] }) }, session.access_token);
        await renderAdminGallery(); await loadPortfolio();
      } catch (error) { document.querySelector("#admin-status").textContent = `Could not remove this work: ${error.message}`; remove.disabled = false; }
    });
    row.append(open, text, remove); list.append(row);
  });
}

async function showAdmin(session) {
  document.querySelector("#admin-panel").hidden = false;
  document.querySelector("#admin-login-card").hidden = true;
  document.querySelector("#admin-status").textContent = `Signed in as ${session.user.email}.`;
  try { await renderAdminGallery(); }
  catch (error) { document.querySelector("#admin-status").textContent = `Signed in, but the work list could not load: ${error.message}`; }
}

document.querySelector("#admin-login")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const status = document.querySelector("#admin-status");
  const email = document.querySelector("#admin-email").value.trim();
  const password = document.querySelector("#admin-password").value;
  status.textContent = "Signing in…";
  try {
    const session = await supabase("/auth/v1/token?grant_type=password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
    const isOwner = await supabase("/rest/v1/rpc/is_site_admin", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }, session.access_token);
    if (isOwner !== true) throw new Error("This account is not on the site owner allowlist.");
    saveOwnerSession(session); await showAdmin(session);
  } catch (error) { status.textContent = `Sign-in failed: ${error.message}`; }
});

document.querySelector("#admin-logout")?.addEventListener("click", async () => {
  const session = ownerSession();
  try { if (session?.access_token) await supabase("/auth/v1/logout?scope=local", { method: "POST" }, session.access_token); } catch (error) { console.error(error); }
  sessionStorage.removeItem("kiran-owner-session");
  document.querySelector("#admin-panel").hidden = true;
  document.querySelector("#admin-login-card").hidden = false;
  document.querySelector("#admin-password").value = "";
  document.querySelector("#admin-status").textContent = "Signed out.";
});

document.querySelector("#work-form")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget; const data = new FormData(form); const file = data.get("image");
  const session = ownerSession(); const status = document.querySelector("#admin-status");
  if (!session?.access_token) { status.textContent = "Please sign in again to add work."; return; }
  if (!(file instanceof File) || !file.type.startsWith("image/") || file.size > 10 * 1024 * 1024) { status.textContent = "Choose an image smaller than 10 MB."; return; }
  const extension = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const path = `${crypto.randomUUID()}.${extension}`;
  status.textContent = "Uploading photograph…";
  try {
    await supabase(`/storage/v1/object/${config.bucket}/${path}`, { method: "POST", headers: { "Content-Type": file.type, "x-upsert": "false" }, body: file }, session.access_token);
    try {
      await supabase("/rest/v1/portfolio_works", { method: "POST", headers: { "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify({ title: String(data.get("title")).trim(), category: String(data.get("category")), image_path: path, is_published: true }) }, session.access_token);
    } catch (error) {
      try { await supabase(`/storage/v1/object/${config.bucket}`, { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prefixes: [path] }) }, session.access_token); } catch {}
      throw error;
    }
    form.reset(); status.textContent = "Work published for visitors.";
    await renderAdminGallery(); await loadPortfolio();
  } catch (error) { status.textContent = `Could not add work: ${error.message}`; }
});

loadReviews();
loadPortfolio();
loadGalleryPage();
document.querySelector("#year")?.replaceChildren(String(new Date().getFullYear()));
if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (entry.isIntersecting) { entry.target.classList.add("is-visible"); observer.unobserve(entry.target); }
  }), { threshold: 0.12 });
  document.querySelectorAll("[data-reveal]").forEach((element) => observer.observe(element));
} else document.querySelectorAll("[data-reveal]").forEach((element) => element.classList.add("is-visible"));

const photoViewer = document.querySelector("#photo-viewer");
const photoViewerImage = document.querySelector("#photo-viewer-image");
const photoViewerZoom = document.querySelector("#photo-viewer-zoom");
document.addEventListener("click", (event) => {
  const image = event.target.closest?.("img[data-zoomable]");
  if (!image || !photoViewer || !photoViewerImage) return;
  event.preventDefault();
  photoViewerImage.src = image.currentSrc || image.src;
  photoViewerImage.alt = image.alt || "Tailoring work photo";
  photoViewerImage.classList.remove("is-zoomed");
  photoViewerZoom?.setAttribute("aria-pressed", "false");
  if (photoViewerZoom) photoViewerZoom.textContent = "Zoom in";
  photoViewer.showModal();
});
document.addEventListener("keydown", (event) => {
  if ((event.key === "Enter" || event.key === " ") && event.target.matches?.("img[data-zoomable]")) {
    event.preventDefault(); event.target.click();
  }
});
document.querySelector("#photo-viewer-close")?.addEventListener("click", () => photoViewer?.close());
photoViewerZoom?.addEventListener("click", () => {
  const zoomed = photoViewerImage.classList.toggle("is-zoomed");
  photoViewerZoom.setAttribute("aria-pressed", String(zoomed));
  photoViewerZoom.textContent = zoomed ? "Zoom out" : "Zoom in";
});
photoViewer?.addEventListener("click", (event) => { if (event.target === photoViewer) photoViewer.close(); });
photoViewer?.addEventListener("close", () => { photoViewerImage?.classList.remove("is-zoomed"); });

const existingSession = ownerSession();
if (existingSession?.access_token && document.querySelector("#admin-panel")) {
  Promise.all([
    supabase("/auth/v1/user", {}, existingSession.access_token),
    supabase("/rest/v1/rpc/is_site_admin", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }, existingSession.access_token)
  ])
    .then(([user, isOwner]) => isOwner === true ? showAdmin({ ...existingSession, user }) : Promise.reject(new Error("Owner account check failed.")))
    .catch(() => { sessionStorage.removeItem("kiran-owner-session"); });
}
