function whenReady() {
  //Mobile menu toggle
  const burgers = document.getElementsByClassName("navbar-burger");
  if (burgers) {
    Array.prototype.map.call(burgers, (burger) => {
      const menu = document.getElementById(burger.getAttribute("data-target"));
      if (!menu) return;

      function setExpanded(expanded) {
        burger.classList.toggle("is-active", expanded);
        menu.classList.toggle("is-active", expanded);
        burger.setAttribute("aria-expanded", expanded);
      }

      function closeOnEscape(event) {
        if (
          event.key !== "Escape" ||
          event.defaultPrevented ||
          !menu.classList.contains("is-active") ||
          !burger.getClientRects().length
        ) {
          return;
        }
        event.preventDefault();
        setExpanded(false);
        burger.focus();
      }

      burger.addEventListener("click", () => {
        setExpanded(!menu.classList.contains("is-active"));
      });
      burger.addEventListener("keydown", closeOnEscape);
      menu.addEventListener("keydown", closeOnEscape);
    });
  }

  // Back to Top button behaviour
  const pxShow = 600;
  var timer = null;
  const backToTop = document.getElementById("backtotop");

  window.addEventListener("scroll", () => {
    const scrollTop = document.documentElement.scrollTop;

    if (timer !== null) {
      clearTimeout(timer);
    }

    timer = setTimeout(() =>
      backToTop.classList.toggle("visible", scrollTop >= pxShow),
    );
  });

  backToTop.addEventListener("click", () => {
    window.scrollTo({ top: 500, behavior: "smooth" });
  });
}

if (document.readyState !== "loading") {
  whenReady();
} else {
  document.addEventListener("DOMContentLoaded", whenReady);
}
