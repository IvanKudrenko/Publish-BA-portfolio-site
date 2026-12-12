const header = document.querySelector(".site-header");
const nav = document.querySelector(".site-nav");
const navToggle = document.querySelector(".nav-toggle");
const navLinks = [...document.querySelectorAll(".nav-link")];
const navDestinations = [...document.querySelectorAll(".site-nav a")];
const projectMenus = [...document.querySelectorAll(".nav-projects")];
const revealItems = document.querySelectorAll("[data-reveal]");
const trackedSections = [...document.querySelectorAll("section[id], header[id], [data-nav-anchor]")];
const closeMenu = (menu, restoreFocus = false) => {
  if (!menu.open) return;
  menu.open = false;
  const summary = menu.querySelector("summary");
  if (restoreFocus) summary?.focus({ preventScroll: true });
};

const closeNavigation = () => {
  if (!navToggle || !nav) return;
  nav.classList.remove("is-open");
  navToggle.setAttribute("aria-expanded", "false");
};

if (navToggle && nav) {
  navToggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
    if (!isOpen) projectMenus.forEach(menu => closeMenu(menu));
  });
  navDestinations.forEach(link => link.addEventListener("click", () => {
    const focusWouldBeHidden = link === document.activeElement &&
      nav.classList.contains("is-open") && !link.hash;
    closeNavigation();
    if (focusWouldBeHidden) navToggle.focus({ preventScroll: true });
    projectMenus.forEach(menu => closeMenu(menu, menu.contains(document.activeElement) && !focusWouldBeHidden));
  }));
}

window.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;
  const openMenu = projectMenus.find(menu => menu.open);
  if (openMenu) {
    closeMenu(openMenu, true);
  } else if (nav?.classList.contains("is-open")) {
    closeNavigation();
    navToggle?.focus({ preventScroll: true });
  }
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 820) closeNavigation();
});

document.addEventListener("click", event => {
  projectMenus.forEach(menu => {
    if (!menu.contains(event.target)) closeMenu(menu);
  });
});

const updateHeaderState = () => {
  if (!header) return;
  header.classList.toggle("scrolled", window.scrollY > 18);
};

const updateActiveNavLink = () => {
  if (!trackedSections.length) return;

  const offset = Math.max(window.innerHeight * .22, (header?.offsetHeight || 72) + 16);
  let currentId = trackedSections[0].dataset.nav || trackedSections[0].id;

  const isAtPageBottom =
    window.innerHeight + window.scrollY >=
    document.documentElement.scrollHeight - 4;

  if (isAtPageBottom) {
    const lastSection = trackedSections[trackedSections.length - 1];
    currentId = lastSection.dataset.nav || lastSection.id;
  } else {
    trackedSections.forEach((section) => {
      const top = section.getBoundingClientRect().top;
      if (top - offset <= 0) {
        currentId = section.dataset.nav || section.id;
      }
    });
  }

  navLinks.forEach((link) => {
    const href = link.getAttribute("href") || "";
    const trackedId = link.dataset.section || "";
    const isActive =
      trackedId === currentId ||
      href === `#${currentId}` ||
      href.endsWith(`#${currentId}`);
    link.classList.toggle("active", isActive);
    if (isActive) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
};

let navFrame = 0;
const updateNavigation = () => {
  navFrame = 0;
  updateHeaderState();
  updateActiveNavLink();
};

const scheduleNavigation = () => {
  if (!navFrame) navFrame = requestAnimationFrame(updateNavigation);
};

scheduleNavigation();
window.addEventListener("scroll", scheduleNavigation, { passive: true });
window.addEventListener("resize", scheduleNavigation);
window.addEventListener("pageshow", scheduleNavigation);

if ("IntersectionObserver" in window) {
  // A quick jump can bring just the visible edge of a project into view.
  // Reveal it on contact so partial cards stay visible and clickable.
  const revealObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("is-visible");
      revealObserver.unobserve(entry.target);
    }
  });

  document.documentElement.classList.add("reveal-enabled");
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}
