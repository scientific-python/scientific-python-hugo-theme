"use strict";

window.addEventListener("DOMContentLoaded", () => {
  const searchDialog = document.querySelector(".search-dialog");
  const searchButton =
    document.getElementById("search-button") ||
    document.querySelector(".search-button");

  // Do nothing here if search is not enabled.
  if (!searchDialog || !searchButton) return;

  const isMac = /(Mac|iPhone|iPod|iPad)/i.test(navigator.userAgent);
  searchButton.title = `Search (${isMac ? "⌘" : "Ctrl"} + K)`;

  new PagefindUI({
    element: ".search-dialog",
    autofocus: true,
    resetStyles: false,
    showSubResults: true,
  });

  // Cache links once at load for zero-query quick jumps
  const cachedLinks = Array.from(document.querySelectorAll("a[href]"))
    .map((a) => ({
      label: (a.innerText || a.textContent || "").trim(),
      href: a.getAttribute("href"),
    }))
    .filter(
      (item) =>
        item.label &&
        item.label.length > 1 &&
        item.label.length < 36 &&
        item.href &&
        !item.href.startsWith("#") &&
        !item.href.startsWith("javascript:")
    )
    .slice(0, 8);

  let uiInitialized = false;
  let renderQuickJumps = () => {};

  const applyCleanLightPalette = () => {
    if (!document.getElementById("sp-clean-search-style")) {
      const style = document.createElement("style");
      style.id = "sp-clean-search-style";
      style.textContent = `
        dialog.search-dialog {
          background: #ffffff !important;
          color: #1f2328 !important;
          border: 1px solid #d0d7de !important;
          border-radius: 12px !important;
          box-shadow: 0 12px 28px rgba(27, 31, 36, 0.12) !important;
          padding: 0 !important;
          margin: auto !important;
          outline: none !important;
          max-width: min(720px, calc(100vw - 32px)) !important;
          max-height: calc(100vh - 48px) !important;
          width: 100% !important;
          display: flex !important;
          flex-direction: column !important;
          overflow: hidden !important;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif !important;
        }

        dialog.search-dialog:not([open]) {
          display: none !important;
        }

        dialog.search-dialog::backdrop {
          background: rgba(27, 31, 36, 0.22) !important;
        }

        dialog.search-dialog .pagefind-ui,
        dialog.search-dialog .pagefind-ui__form {
          background: #ffffff !important;
          color: #1f2328 !important;
          border: none !important;
          box-shadow: none !important;
          outline: none !important;
          display: flex !important;
          flex-direction: column !important;
          min-height: 0 !important;
          flex: 1 1 auto !important;
        }

        dialog.search-dialog .pagefind-ui__form {
          position: relative !important;
          flex: 0 0 auto !important;
        }

        dialog.search-dialog input[type="search"],
        dialog.search-dialog .pagefind-ui__search-input {
          width: 100% !important;
          height: 52px !important;
          box-sizing: border-box !important;
          background: #ffffff !important;
          color: #1f2328 !important;
          border: none !important;
          border-bottom: 1px solid #d8dee4 !important;
          border-radius: 0 !important;
          padding: 0 96px 0 42px !important;
          font-size: 15px !important;
          font-weight: 400 !important;
          line-height: 52px !important;
          outline: none !important;
          box-shadow: none !important;
          caret-color: #1f2328 !important;
        }

        dialog.search-dialog input[type="search"]::placeholder,
        dialog.search-dialog .pagefind-ui__search-input::placeholder {
          color: #656d76 !important;
          font-family: inherit !important;
          font-size: 14px !important;
          opacity: 1 !important;
        }

        /* Compact height (24px) & vertically centered inside the 52px input */
        dialog.search-dialog button[aria-label*="Clear" i],
        dialog.search-dialog .pagefind-ui__search-clear,
        .sp-clear-pill {
          position: absolute !important;
          right: 14px !important;
          top: 26px !important;
          transform: translateY(-50%) !important;
          height: 24px !important;
          box-sizing: border-box !important;
          display: inline-flex !important;
          align-items: center !important;
          justify-content: center !important;
          gap: 5px !important;
          background: #ffffff !important;
          color: #57606a !important;
          border: 1px solid #d0d7de !important;
          border-radius: 6px !important;
          padding: 0 7px !important;
          font-size: 11px !important;
          font-weight: 500 !important;
          line-height: 1 !important;
          cursor: pointer !important;
          box-shadow: none !important;
          outline: none !important;
          z-index: 3 !important;
        }

        dialog.search-dialog button[aria-label*="Clear" i]:hover,
        dialog.search-dialog .pagefind-ui__search-clear:hover,
        .sp-clear-pill:hover {
          background: #f6f8fa !important;
          color: #1f2328 !important;
          border-color: #afb8c1 !important;
        }

        .sp-esc-tag {
          display: inline-flex;
          align-items: center;
          height: 16px;
          padding: 0 4px;
          font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
          font-size: 10px;
          line-height: 1;
          color: #57606a;
          background: #f6f8fa;
          border: 1px solid #d8dee4;
          border-radius: 3px;
        }

        .sp-quick-jumps {
          padding: 10px 14px 14px 14px;
          background: #ffffff;
          overflow-y: auto;
          overscroll-behavior: contain;
        }

        .sp-quick-heading {
          padding: 6px 4px 8px 4px;
          font-size: 12px;
          font-weight: 600;
          color: #57606a;
          line-height: 16px;
        }

        .sp-quick-row {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 9px 10px;
          margin-bottom: 4px;
          border-radius: 8px;
          font-size: 14px;
          line-height: 20px;
          color: #1f2328;
          text-decoration: none;
          background: #ffffff;
        }

        .sp-quick-row:hover {
          background: #f6f8fa;
        }

        .sp-quick-row svg {
          width: 16px;
          height: 16px;
          flex-shrink: 0;
          color: #57606a;
          stroke: currentColor;
          fill: none;
          stroke-width: 1.6;
        }

        /* Scrollable results container with clean outer & inner spacing */
        dialog.search-dialog .pagefind-ui__drawer {
          background: #ffffff !important;
          border: none !important;
          box-shadow: none !important;
          overflow: hidden !important;
          display: flex !important;
          flex-direction: column !important;
          min-height: 0 !important;
          flex: 1 1 auto !important;
        }

        dialog.search-dialog .pagefind-ui__results-area {
          margin: 12px 14px 16px 14px !important;
          padding: 0 4px 0 0 !important;
          background: #ffffff !important;
          border: none !important;
          box-shadow: none !important;
          max-height: min(60vh, 480px) !important;
          overflow-y: auto !important;
          overscroll-behavior: contain !important;
          -webkit-overflow-scrolling: touch !important;
        }

        dialog.search-dialog .pagefind-ui__message {
          margin: 0 4px 12px 4px !important;
          color: #57606a !important;
          font-size: 13px !important;
        }

        dialog.search-dialog .pagefind-ui__result {
          background: #ffffff !important;
          border: 1px solid #e6ebf1 !important;
          border-radius: 10px !important;
          box-shadow: none !important;
          padding: 14px 16px !important;
          margin: 0 0 10px 0 !important;
        }

        dialog.search-dialog .pagefind-ui__result:hover {
          background: #f6f8fa !important;
          border-color: #d0d7de !important;
        }

        dialog.search-dialog mark {
          background: #fff8c5 !important;
          color: #1f2328 !important;
          border-radius: 2px !important;
          padding: 0 2px !important;
        }
      `;
      document.head.appendChild(style);
    }

    if (uiInitialized) return;

    const input = searchDialog.querySelector(
      'input[type="search"], .pagefind-ui__search-input'
    );
    const formEl =
      input?.closest("form, .pagefind-ui__form") || input?.parentElement;
    if (!input || !formEl) return;

    uiInitialized = true;
    input.placeholder = "Search docs...";

    const handleClearOrClose = (evt) => {
      evt.stopPropagation();
      if (input.value && input.value.trim().length > 0) {
        evt.preventDefault();
        input.value = "";
        input.dispatchEvent(new Event("input", { bubbles: true }));
        input.focus();
      } else {
        evt.preventDefault();
        searchDialog.close();
      }
    };

    const existingClear = formEl.querySelector(
      'button[aria-label*="Clear" i], .pagefind-ui__search-clear'
    );
    if (existingClear) {
      existingClear.classList.add("sp-clear-pill");
      existingClear.innerHTML = `<span>Clear</span><span class="sp-esc-tag">Esc</span>`;
      existingClear.addEventListener("click", handleClearOrClose);
    } else {
      const clearBtn = document.createElement("button");
      clearBtn.type = "button";
      clearBtn.className = "sp-clear-pill";
      clearBtn.innerHTML = `<span>Clear</span><span class="sp-esc-tag">Esc</span>`;
      clearBtn.addEventListener("click", handleClearOrClose);
      formEl.appendChild(clearBtn);
    }

    const quickBox = document.createElement("div");
    quickBox.className = "sp-quick-jumps";
    formEl.insertAdjacentElement("afterend", quickBox);

    const docIcon = `<path d="M3.5 2.5h6l3 3v8a1 1 0 0 1-1 1h-8a1 1 0 0 1-1-1v-10a1 1 0 0 1 1-1Z"/><path d="M9.5 2.5v3h3"/>`;
    const quickItems = [
      { label: "User Guide", href: cachedLinks[0]?.href || "#" },
      { label: "Shortcodes", href: cachedLinks[1]?.href || "#" },
      { label: "Examples", href: cachedLinks[2]?.href || "#" },
      { label: "Repository", href: cachedLinks[3]?.href || "#" },
    ];

    renderQuickJumps = (query = "") => {
      const hasText = query.trim().length > 0;
      quickBox.style.display = hasText ? "none" : "block";
      if (hasText) return;

      quickBox.innerHTML =
        `<div class="sp-quick-heading">Quick Jump</div>` +
        quickItems
          .map(
            (item) => `
              <a class="sp-quick-row" href="${item.href}">
                <svg viewBox="0 0 16 16">${docIcon}</svg>
                <span>${item.label}</span>
              </a>
            `
          )
          .join("");
    };

    renderQuickJumps(input.value);
    input.addEventListener("input", (evt) => renderQuickJumps(evt.target.value));
  };

  let showSearch = () => {
    if (!searchDialog.open) {
      searchDialog.showModal();
    }
    applyCleanLightPalette();
    renderQuickJumps(searchDialog.querySelector("input")?.value || "");
  };

  let hideSearch = () => {
    if (searchDialog.open) {
      searchDialog.close();
    }
  };

  let toggleSearch = () => {
    if (!searchDialog.open) {
      showSearch();
    } else {
      hideSearch();
    }
  };

  let isClickOutside = (elem, clickEvt) => {
    const elemDims = elem.getBoundingClientRect();
    return (
      clickEvt.clientX < elemDims.left ||
      clickEvt.clientX > elemDims.right ||
      clickEvt.clientY < elemDims.top ||
      clickEvt.clientY > elemDims.bottom
    );
  };

  // Only close when clicking genuinely outside the dialog bounds
  searchDialog.addEventListener("click", (evt) => {
    if (!searchDialog.open) return;
    if (evt.target === searchDialog && isClickOutside(searchDialog, evt)) {
      hideSearch();
    }
  });

  window.addEventListener("keydown", (evt) => {
    if (
      ((isMac && evt.metaKey) || (!isMac && evt.ctrlKey)) &&
      evt.key.toLowerCase() === "k"
    ) {
      evt.preventDefault();
      toggleSearch();
    }
  });

  searchButton.addEventListener("click", (evt) => {
    evt.stopPropagation();
    showSearch();
  });
});