const menuToggle = document.querySelector(".menu-toggle");
const siteNav = document.querySelector(".site-nav");

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Abrir menú" : "Cerrar menú");
  siteNav.classList.toggle("is-open", !isOpen);
});

siteNav.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir menú");
    siteNav.classList.remove("is-open");
  }
});

const grid = document.querySelector("#projects-grid");
const resultsLabel = document.querySelector("#results-label");
const filterButtons = [...document.querySelectorAll(".filter-button")];
const categoryNames = { development: "Desarrollo", "graphic-design": "Diseño gráfico" };
let projects = [];
let activeFilter = "featured";

function makeProjectCard(project) {
  const article = document.createElement("article");
  article.className = `project-card${project.featured ? " is-featured" : ""}${project.category === "graphic-design" ? " project-card--graphic-design" : ""}`;

  const visual = document.createElement("div");
  visual.className = "project-visual";
  const image = document.createElement("img");
  image.src = project.cover;
  image.alt = project.alt || `Imagen de ${project.title}`;
  image.loading = "lazy";
  image.decoding = "async";
  visual.append(image);
  if (project.featured) {
    const badge = document.createElement("span");
    badge.className = "featured-badge";
    badge.textContent = "Destacado";
    visual.append(badge);
  }
  if (project.gallery?.length) {
    const galleryButton = document.createElement("button");
    galleryButton.className = "gallery-trigger";
    galleryButton.type = "button";
    galleryButton.dataset.gallery = project.slug;
    galleryButton.setAttribute("aria-label", `Ver galería de ${project.title}`);
    galleryButton.innerHTML = "Ver galería <span aria-hidden=\"true\">↗</span>";
    visual.append(galleryButton);
  }
  article.append(visual);

  const body = document.createElement("div");
  body.className = "project-body";
  const meta = document.createElement("div");
  meta.className = "project-meta";
  const category = document.createElement("span");
  category.textContent = categoryNames[project.category] || project.category;
  meta.append(category);
  if (project.year) {
    const year = document.createElement("span");
    year.textContent = project.year;
    meta.append(year);
  }
  const title = document.createElement("h3");
  title.textContent = project.title;
  const summary = document.createElement("p");
  summary.textContent = project.summary;
  const tools = document.createElement("ul");
  tools.className = "project-tools";
  tools.setAttribute("aria-label", "Tecnologías y herramientas");
  (project.tools || []).forEach((tool) => {
    const item = document.createElement("li");
    item.textContent = tool;
    tools.append(item);
  });
  body.append(meta, title, summary, tools);

  const actions = document.createElement("div");
  actions.className = "project-actions";
  if (project.demoUrl) {
    const demo = document.createElement("a");
    demo.className = "project-action project-action-primary";
    demo.href = project.demoUrl;
    demo.target = "_blank";
    demo.rel = "noopener noreferrer";
    demo.innerHTML = "Ver demo <span aria-hidden=\"true\">↗</span>";
    actions.append(demo);
  }
  if (project.repositoryUrl) {
    const repository = document.createElement("a");
    repository.className = "project-action";
    repository.href = project.repositoryUrl;
    repository.target = "_blank";
    repository.rel = "noopener noreferrer";
    repository.innerHTML = "Código <span aria-hidden=\"true\">↗</span>";
    actions.append(repository);
  }
  if (actions.childElementCount) body.append(actions);
  article.append(body);
  return article;
}

function renderProjects() {
  let visibleProjects = projects.filter((project) => {
    if (activeFilter === "featured") return project.featured;
    if (activeFilter === "all") return true;
    return project.category === activeFilter;
  });
  visibleProjects = visibleProjects.sort((a, b) => {
    if (activeFilter === "all") return Number(b.featured) - Number(a.featured) || (a.priority ?? 999) - (b.priority ?? 999);
    return (a.priority ?? 999) - (b.priority ?? 999);
  });
  grid.replaceChildren(...visibleProjects.map(makeProjectCard));
  resultsLabel.textContent = `${visibleProjects.length} ${visibleProjects.length === 1 ? "proyecto" : "proyectos"}`;
  if (!visibleProjects.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = activeFilter === "graphic-design"
      ? "Próximamente: voy a sumar aquí mis proyectos de diseño gráfico."
      : "Todavía no hay proyectos en esta categoría.";
    grid.append(empty);
  }
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((item) => {
      const selected = item === button;
      item.classList.toggle("is-active", selected);
      item.setAttribute("aria-pressed", String(selected));
    });
    renderProjects();
  });
});

const lightbox = document.querySelector("#lightbox");
const lightboxImage = document.querySelector("#lightbox-image");
const lightboxCaption = document.querySelector("#lightbox-caption");
let galleryItems = [];
let galleryIndex = 0;
let previousFocus = null;

function showGalleryImage() {
  const item = galleryItems[galleryIndex];
  lightboxImage.src = item.src;
  lightboxImage.alt = item.alt;
  lightboxCaption.textContent = `${item.title} · ${galleryIndex + 1} de ${galleryItems.length}`;
}

function closeGallery() {
  lightbox.classList.remove("is-open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.classList.remove("lightbox-open");
  lightboxImage.src = "";
  previousFocus?.focus();
}

function moveGallery(direction) {
  galleryIndex = (galleryIndex + direction + galleryItems.length) % galleryItems.length;
  showGalleryImage();
}

grid.addEventListener("click", (event) => {
  const trigger = event.target.closest("[data-gallery]");
  if (!trigger) return;
  const project = projects.find((item) => item.slug === trigger.dataset.gallery);
  if (!project?.gallery?.length) return;
  galleryItems = project.gallery.map((src, index) => ({ src, title: project.title, alt: `${project.title}, imagen ${index + 1}` }));
  galleryIndex = 0;
  previousFocus = trigger;
  showGalleryImage();
  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.classList.add("lightbox-open");
  lightbox.querySelector(".lightbox-close").focus();
});

lightbox.querySelector(".lightbox-close").addEventListener("click", closeGallery);
lightbox.querySelector(".lightbox-prev").addEventListener("click", () => moveGallery(-1));
lightbox.querySelector(".lightbox-next").addEventListener("click", () => moveGallery(1));
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) closeGallery();
});
document.addEventListener("keydown", (event) => {
  if (!lightbox.classList.contains("is-open")) return;
  if (event.key === "Escape") closeGallery();
  if (event.key === "ArrowLeft") moveGallery(-1);
  if (event.key === "ArrowRight") moveGallery(1);
});

fetch("./data/projects.json")
  .then((response) => {
    if (!response.ok) throw new Error("No se pudo cargar el catálogo de proyectos.");
    return response.json();
  })
  .then((data) => {
    projects = data;
    renderProjects();
  })
  .catch((error) => {
    console.error(error);
    resultsLabel.textContent = "";
    const message = document.createElement("p");
    message.className = "empty-state";
    message.textContent = "No se pudo cargar el catálogo. Probá recargar la página.";
    grid.replaceChildren(message);
  });
