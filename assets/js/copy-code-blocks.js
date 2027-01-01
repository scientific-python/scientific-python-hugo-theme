// copy-code-blocks.js

// This file implements a button attached to code blocks which copies
// the code to the clipboard.

// This selector should match the PRE elements, each of which may
// itself contain the text to be copied, or may contain a CODE element
// which contains the text to be copied.
const pre_selector = "div.highlight pre";

document.querySelectorAll(pre_selector).forEach(add_button_to);

function add_button_to(element) {
  const div = document.createElement("div");
  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute("aria-label", "Copy code");
  div.classList.add("copy-button");
  div.append(button);
  element.prepend(div);

  let latestAttempt = 0;
  let resetTimer;
  button.addEventListener("click", async () => {
    const attempt = ++latestAttempt;
    clearTimeout(resetTimer);
    button.classList.remove("clicked");
    button.removeAttribute("title");
    button.setAttribute("aria-label", "Copy code");

    try {
      await navigator.clipboard.writeText(element.textContent + "\n");
    } catch {
      if (attempt !== latestAttempt) return;
      button.title = "Copy failed. Try again";
      button.setAttribute("aria-label", button.title);
      return;
    }

    if (attempt !== latestAttempt) return;
    button.classList.add("clicked");
    button.setAttribute("aria-label", "Copied");
    resetTimer = setTimeout(() => {
      button.classList.remove("clicked");
      button.setAttribute("aria-label", "Copy code");
    }, 2000);
  });
}

// copy-code-blocks.js ends.
