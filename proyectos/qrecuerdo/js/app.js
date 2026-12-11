const samplePhotos = [
  { src: "img/001.jpeg", alt: "Foto 1 del álbum" },
  { src: "img/002.jpeg", alt: "Foto 2 del álbum" },
  { src: "img/003.jpeg", alt: "Foto 3 del álbum" },
  { src: "img/004.jpeg", alt: "Foto 4 del álbum" },
  { src: "img/005.jpeg", alt: "Foto 5 del álbum" },
  { src: "img/006.jpeg", alt: "Foto 6 del álbum" },
];

const gallery = document.querySelector("#gallery");
const count = document.querySelector("#photo-count");
const input = document.querySelector("#photo-input");
const status = document.querySelector("#upload-status");
const dropzone = document.querySelector("#dropzone");
const lightbox = document.querySelector("#lightbox");
const lightboxImage = document.querySelector("#lightbox-image");
const lightboxCaption = document.querySelector("#lightbox-caption");
const maxUploads = 8;
const maxBytes = 20 * 1024 * 1024;
let photos = samplePhotos.map((photo, index) => ({ ...photo, id: `sample-${index}`, local: false }));
let activeIndex = -1;
let previousFocus = null;

function renderGallery() {
  gallery.replaceChildren();
  photos.forEach((photo, index) => {
    const card = document.createElement("article");
    card.className = "photo-card";
    const openButton = document.createElement("button");
    openButton.className = "photo-open";
    openButton.type = "button";
    openButton.setAttribute("aria-label", `Ampliar foto ${index + 1}`);
    openButton.addEventListener("click", () => openLightbox(index, openButton));
    const image = document.createElement("img");
    image.src = photo.src;
    image.alt = photo.alt;
    image.loading = index < 3 ? "eager" : "lazy";
    image.decoding = "async";
    openButton.append(image);
    card.append(openButton);
    gallery.append(card);
  });
  count.textContent = `${photos.length} ${photos.length === 1 ? "foto" : "fotos"}`;
}

function addFiles(fileList) {
  const selected = [...fileList];
  const valid = selected.filter((file) => file.type.startsWith("image/") && file.size <= maxBytes);
  const slots = Math.max(0, maxUploads - photos.filter((photo) => photo.local).length);
  const accepted = valid.slice(0, slots);

  accepted.forEach((file) => {
    photos.unshift({
      id: `local-${crypto.randomUUID()}`,
      src: URL.createObjectURL(file),
      alt: "Foto agregada a la muestra",
      local: true,
    });
  });

  renderGallery();
  input.value = "";
  const rejected = selected.length - accepted.length;
  status.classList.toggle("error", rejected > 0);
  if (accepted.length && rejected) {
    status.textContent = `${accepted.length} foto(s) agregada(s). ${rejected} no se sumaron: se admiten imágenes de hasta 20 MB y un máximo de 8 fotos locales.`;
  } else if (accepted.length) {
    status.textContent = `${accepted.length} foto(s) agregada(s) solo a esta muestra. No se enviaron ni se guardaron.`;
  } else if (selected.length) {
    status.textContent = slots === 0
      ? "Ya agregaste el máximo de 8 fotos locales a esta muestra."
      : "No se agregaron fotos. Elegí imágenes de hasta 20 MB cada una.";
    status.classList.add("error");
  }
}

function openLightbox(index, trigger) {
  activeIndex = index;
  previousFocus = trigger;
  updateLightbox();
  lightbox.classList.add("open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  document.querySelector("#lightbox-close").focus();
}

function updateLightbox() {
  const photo = photos[activeIndex];
  if (!photo) return;
  lightboxImage.src = photo.src;
  lightboxImage.alt = photo.alt;
  lightboxCaption.textContent = `${activeIndex + 1} / ${photos.length}`;
}

function closeLightbox() {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
  lightboxImage.src = "";
  document.body.style.overflow = "";
  previousFocus?.focus();
}

function moveLightbox(direction) {
  activeIndex = (activeIndex + direction + photos.length) % photos.length;
  updateLightbox();
}

input.addEventListener("change", () => addFiles(input.files));
["dragenter", "dragover"].forEach((eventName) => dropzone.addEventListener(eventName, (event) => {
  event.preventDefault();
  dropzone.classList.add("dragover");
}));
["dragleave", "drop"].forEach((eventName) => dropzone.addEventListener(eventName, (event) => {
  event.preventDefault();
  dropzone.classList.remove("dragover");
}));
dropzone.addEventListener("drop", (event) => addFiles(event.dataTransfer.files));
document.querySelector("#lightbox-close").addEventListener("click", closeLightbox);
document.querySelector("#lightbox-prev").addEventListener("click", () => moveLightbox(-1));
document.querySelector("#lightbox-next").addEventListener("click", () => moveLightbox(1));
lightbox.addEventListener("click", (event) => { if (event.target === lightbox) closeLightbox(); });
document.addEventListener("keydown", (event) => {
  if (!lightbox.classList.contains("open")) return;
  if (event.key === "Escape") closeLightbox();
  if (event.key === "ArrowLeft") moveLightbox(-1);
  if (event.key === "ArrowRight") moveLightbox(1);
});
window.addEventListener("pagehide", () => photos.filter((photo) => photo.local).forEach((photo) => URL.revokeObjectURL(photo.src)));
renderGallery();
