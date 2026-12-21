const languageButton = document.querySelector("#language");
let language = "en";
try {
  language = localStorage.getItem("homepage-language") === "zh" ? "zh" : "en";
} catch {}

function setLanguage(nextLanguage) {
  language = nextLanguage;
  document.documentElement.lang = language === "zh" ? "zh-CN" : "en";
  document.querySelectorAll("[data-en]").forEach((element) => {
    element.textContent = element.dataset[language];
  });
  languageButton.querySelector("span").textContent = language === "zh" ? "EN" : "中文";
  document.title = language === "zh" ? "尹致君 · 北京大学" : "Zhijun Yin · Peking University";
  document.querySelector("nav").setAttribute("aria-label", language === "zh" ? "主导航" : "Main navigation");
  document.querySelectorAll(".paper-image").forEach((link) => {
    link.dataset.labelEn ??= link.getAttribute("aria-label");
    link.setAttribute("aria-label", language === "zh" ? link.dataset.labelZh : link.dataset.labelEn);
  });
  languageButton.setAttribute(
    "aria-label",
    language === "zh" ? "Switch to English" : "切换到中文",
  );
  document.querySelectorAll(".copy-status").forEach((status) => { status.textContent = ""; });
  try {
    localStorage.setItem("homepage-language", language);
  } catch {}
}

languageButton.addEventListener("click", () =>
  setLanguage(language === "en" ? "zh" : "en"),
);
setLanguage(language);

const navItems = Array.from(document.querySelectorAll("nav a"), (link) => ({
  link,
  section: document.querySelector(link.hash),
}));
const header = document.querySelector(".header");
let currentLink;
function updateNavigation() {
  const top = header.offsetHeight;
  const atBottom = window.scrollY > 0 &&
    window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  let active = navItems[0];
  for (const item of navItems) {
    const y = item.section.getBoundingClientRect().top;
    if (atBottom || y <= top + 40) active = item;
    // On tall screens, several anchors may share the last scroll position.
    if (atBottom && item.link.hash === location.hash && y >= top) break;
  }
  if (active.link === currentLink) return;
  currentLink?.removeAttribute("aria-current");
  currentLink = active.link;
  currentLink.setAttribute("aria-current", "location");
}
document.addEventListener("scroll", updateNavigation, { passive: true });
window.addEventListener("hashchange", updateNavigation);
new ResizeObserver(updateNavigation).observe(document.body);
updateNavigation();

document.querySelectorAll(".publication").forEach((paper) => {
  const citationToggle = paper.querySelector(".citation-toggle");
  const citation = paper.querySelector(".citation");
  const status = citation.querySelector(".copy-status");
  let copyFeedbackAnimation;

  citationToggle.addEventListener("click", () => {
    citation.hidden = !citation.hidden;
    citationToggle.setAttribute("aria-expanded", String(!citation.hidden));
  });

  citation.querySelector(".copy-citation").addEventListener("click", async () => {
    const code = citation.querySelector("code");
    copyFeedbackAnimation?.cancel();
    try {
      await navigator.clipboard.writeText(code.textContent);
      status.textContent = language === "zh" ? "已复制" : "Copied";
      copyFeedbackAnimation = status.animate([{ opacity: 1 }, { opacity: 0 }], {
        delay: 3000,
        duration: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? 0
          : 800,
        easing: "ease-out",
        fill: "forwards",
      });
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(code);
      selection.removeAllRanges();
      selection.addRange(range);
      status.textContent =
        language === "zh"
          ? "已选中，请按 Ctrl/Cmd+C 复制"
          : "Selected. Press Ctrl/Cmd+C to copy.";
    }
  });
});
