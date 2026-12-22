// Docusaurus signals a destination when any link to it comes into view.
// A visible sidebar item can share its URL with a link far below the article.
const priority = ".Directory__Banner--Button, .pagination-nav__link--next, article p a";
let links = [];

function inView(path) {
  return links.some((link) => {
    if (link.getAttribute("href") !== path || !link.isConnected) return false;
    const box = link.getBoundingClientRect();
    return (
      box.width &&
      box.height &&
      box.bottom > 0 &&
      box.top < window.innerHeight &&
      box.right > 0 &&
      box.left < window.innerWidth
    );
  });
}

export function onRouteDidUpdate({ previousLocation }) {
  links = Array.from(document.querySelectorAll(priority));
  const router = window.docusaurus;
  if (previousLocation || !router?.prefetch || !router?.preload) return;

  // Speculative loads can be canceled on page exit or during a deployment.
  // Observe their failures without changing the original promise. On navigation,
  // Docusaurus still handles a rejected chunk by reloading the destination.
  function preload(path) {
    const pending = router.preload(path);
    if (pending) {
      pending.catch((error) => {
        if (error?.name !== "ChunkLoadError") console.error(error);
      });
    }
    return pending;
  }

  window.docusaurus = Object.freeze({
    ...router,
    preload,
    prefetch(path) {
      if (!inView(path)) return false;
      // Share Docusaurus's interaction loader and its data-saving checks.
      // Don't let speculative scripts delay the current page's load event.
      if (document.readyState === "complete") return preload(path);
      window.addEventListener(
        "load",
        () => {
          if (inView(path)) preload(path);
        },
        { once: true }
      );
      return false;
    },
  });

  // Docusaurus already preloads on hover and touch.
  document.addEventListener("focusin", (event) => {
    const link = event.target.closest("a[href]");
    if (
      link?.matches(":focus-visible") &&
      link.origin === location.origin &&
      link.pathname !== location.pathname &&
      link.pathname.endsWith("/") &&
      !link.hasAttribute("download")
    ) {
      preload(link.pathname);
    }
  });
}
