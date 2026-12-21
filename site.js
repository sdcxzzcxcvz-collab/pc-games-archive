const searchForm = document.querySelector(".site-search");
const searchButton = document.querySelector(".search-button");
const searchInput = document.querySelector("#site-search-input");

const revealElements = document.querySelectorAll([
  ".hero-copy",
  ".hero-index",
  ".page-intro > .breadcrumbs",
  ".page-intro > .eyebrow",
  ".page-intro > h1",
  ".page-intro > .intro-lead",
  ".page-intro > .era-tabs",
  ".section-heading",
  ".archive-note",
  ".artifact-card",
  ".route-card",
  ".era-entry",
  ".table-wrap",
  ".tech-focus",
  ".engine-note",
  ".studio-card",
  ".studio-insight",
  ".computing-inner > div",
  ".computing-list li"
].join(","));

if (revealElements.length && !window.matchMedia("(prefers-reduced-motion: reduce)").matches && "IntersectionObserver" in window) {
  const staggeredGroups = document.querySelectorAll(".artifact-grid, .route-list, .studio-grid, .computing-list");
  staggeredGroups.forEach((group) => {
    Array.from(group.children).forEach((item, index) => {
      item.style.setProperty("--reveal-delay", `${Math.min(index * 75, 300)}ms`);
    });
  });

  document.querySelectorAll(".page-intro").forEach((intro) => {
    const items = intro.querySelectorAll(":scope > .breadcrumbs, :scope > .eyebrow, :scope > h1, :scope > .intro-lead, :scope > .era-tabs");
    items.forEach((item, index) => item.style.setProperty("--reveal-delay", `${index * 65}ms`));
  });

  revealElements.forEach((element) => element.classList.add("reveal"));
  document.documentElement.classList.add("motion-ready");

  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -32px 0px" });

  revealElements.forEach((element) => revealObserver.observe(element));
}

document.querySelectorAll("img").forEach((image) => {
  image.addEventListener("error", () => {
    const container = image.parentElement;
    if (container) {
      container.classList.add("media-placeholder");
      container.dataset.placeholder = image.alt || "Изображение из архива";
    }
  });
});

document.querySelectorAll(".button, .text-link, .era-tab, .search-button").forEach((button) => {
  button.addEventListener("pointermove", (event) => {
    const bounds = button.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width) * 100;
    const y = ((event.clientY - bounds.top) / bounds.height) * 100;
    button.style.setProperty("--pointer-x", `${x}%`);
    button.style.setProperty("--pointer-y", `${y}%`);
  });

  button.addEventListener("pointerleave", () => {
    button.style.removeProperty("--pointer-x");
    button.style.removeProperty("--pointer-y");
  });
});

if (searchForm && searchButton && searchInput) {
  searchButton.addEventListener("click", () => {
    const isOpen = searchForm.classList.toggle("is-open");
    searchButton.setAttribute("aria-expanded", String(isOpen));
    searchButton.setAttribute("aria-label", isOpen ? "Закрыть поиск" : "Открыть поиск");
    if (isOpen) searchInput.focus();
    else {
      searchInput.value = "";
      searchInput.dispatchEvent(new Event("input"));
    }
  });

  searchForm.addEventListener("submit", (event) => event.preventDefault());

  searchInput.addEventListener("input", () => {
    const query = searchInput.value.trim().toLocaleLowerCase("ru");
    const activeEraTab = document.querySelector("[data-era-filter].is-active");
    const selectedEra = activeEraTab ? activeEraTab.dataset.eraFilter : "all";
    document.querySelectorAll("[data-searchable]").forEach((item) => {
      const text = `${item.dataset.search || ""} ${item.textContent || ""}`.toLocaleLowerCase("ru");
      const matchesEra = !item.matches(".era-entry[data-era]") ||
        selectedEra === "all" ||
        item.dataset.era === selectedEra;
      item.hidden = !matchesEra || (Boolean(query) && !text.includes(query));
    });

    document.querySelectorAll(".artifact-grid, .route-list, .studio-grid, .timeline").forEach((container) => {
      const emptyState = container.parentElement.querySelector(":scope > .empty-state") ||
        container.querySelector(":scope > .empty-state");
      if (emptyState) {
        const hasVisibleItems = Array.from(container.children).some((item) =>
          item.matches("[data-searchable]") && !item.hidden
        );
        emptyState.hidden = hasVisibleItems || !query;
      }
    });
  });
}

const eraTabs = document.querySelectorAll("[data-era-filter]");
const eraEntries = document.querySelectorAll(".era-entry[data-era]");

eraTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    const selectedEra = tab.dataset.eraFilter;
    eraTabs.forEach((item) => {
      const isActive = item === tab;
      item.classList.toggle("is-active", isActive);
      item.setAttribute("aria-pressed", String(isActive));
    });

    eraEntries.forEach((entry) => {
      const matchesEra = selectedEra === "all" || entry.dataset.era === selectedEra;
      const query = searchInput ? searchInput.value.trim().toLocaleLowerCase("ru") : "";
      const searchableText = `${entry.dataset.search || ""} ${entry.textContent || ""}`.toLocaleLowerCase("ru");
      entry.hidden = !matchesEra || (Boolean(query) && !searchableText.includes(query));
    });

    const timeline = document.querySelector(".timeline");
    const emptyState = timeline ? timeline.querySelector(".empty-state") : null;
    if (emptyState) {
      emptyState.hidden = Array.from(eraEntries).some((entry) => !entry.hidden);
    }
  });
});
