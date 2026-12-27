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
  button.addEventListener("click", copy_content_of);
  div.append(button);
  element.prepend(div);
}

async function copy_content_of() {
  const content = this.parentElement.parentElement.textContent + "\n";
  try {
    await navigator.clipboard.writeText(content);
    update_button(this);
  } catch {
    this.title = "Copy failed. Try again";
    this.setAttribute("aria-label", this.title);
  }
}

function update_button(button, clicked_class = "clicked", timeout_ms = 2000) {
  button.removeAttribute("title");
  button.setAttribute("aria-label", "Copy code");
  button.classList.add(clicked_class);
  setTimeout(() => button.classList.remove(clicked_class), timeout_ms);
}

// copy-code-blocks.js ends.
