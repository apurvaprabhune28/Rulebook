const projects = [...document.querySelectorAll(".project")];
const filters = [...document.querySelectorAll("[data-filter]")];
const dialog = document.querySelector("dialog");
const next = dialog.querySelector(".next");
const art = dialog.querySelector(".dialog-art");
let current;
let opener;

for (const button of filters) {
  button.addEventListener("click", () => {
    const category = button.dataset.filter;
    for (const filter of filters) filter.setAttribute("aria-pressed", String(filter === button));
    for (const project of projects) {
      project.hidden = category !== "all" && project.dataset.category !== category;
      if (!project.hidden) project.classList.add("visible");
    }
    const count = projects.filter(project => !project.hidden).length;
    document.querySelector("#filter-status").textContent = count + (count === 1 ? " project shown" : " projects shown");
  });
}

function showProject(project) {
  current = project;
  dialog.querySelector("#dialog-title").textContent = project.querySelector("h3").textContent;
  dialog.querySelector(".dialog-category").textContent = project.querySelector(".project-info p").textContent;
  const image = project.querySelector("img");
  const imageCopy = image?.cloneNode();
  if (imageCopy) imageCopy.loading = "eager";
  art.replaceChildren(...(imageCopy && !image.hidden ? [imageCopy] : []));
  dialog.querySelector(".dialog-copy").replaceChildren(
    ...Array.from(project.querySelector(".project-detail").children, node => node.cloneNode(true))
  );
  next.hidden = projects.filter(item => !item.hidden).length < 2;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}

for (const project of projects) {
  const cover = project.querySelector(".cover");
  const image = cover.querySelector("img");
  if (image) {
    image.addEventListener("error", () => { image.hidden = true; });
    if (image.complete && !image.naturalWidth) image.hidden = true;
  }
  cover.addEventListener("click", () => {
    opener = cover;
    showProject(project);
  });
}

next.addEventListener("click", () => {
  const visible = projects.filter(project => !project.hidden);
  showProject(visible[(visible.indexOf(current) + 1) % visible.length]);
  dialog.querySelector("#dialog-title").setAttribute("tabindex", "-1");
  dialog.querySelector("#dialog-title").focus();
});
dialog.querySelector(".close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
});
dialog.addEventListener("close", () => opener?.focus());

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
if (!reducedMotion.matches && "IntersectionObserver" in window) {
  document.documentElement.classList.add("motion");
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  }, { threshold: .12 });
  for (const element of document.querySelectorAll(".reveal")) observer.observe(element);
}

let scheduled = false;
function updateScroll() {
  const root = document.documentElement;
  const scrollable = root.scrollHeight - innerHeight;
  root.style.setProperty("--progress", scrollable > 0 ? Math.min(1, scrollY / scrollable) : 0);
  root.style.setProperty("--art-offset", Math.min(scrollY, 600) * .14 + "px");
  scheduled = false;
}
function scheduleScrollUpdate() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(updateScroll);
}
addEventListener("scroll", scheduleScrollUpdate, { passive: true });
addEventListener("resize", scheduleScrollUpdate);
updateScroll();

