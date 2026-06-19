/* =========================================================
   CIPHERVAULT — ui.js
   Shared signature effect (decrypt-style text scramble) + toast
   ========================================================= */

const CV_GLYPHS = "!<>-_\\/[]{}—=+*^?#________01010101";

class TextScramble {
  constructor(el) {
    this.el = el;
    this.frame = 0;
    this.queue = [];
    this.frameRequest = null;
    this.resolve = null;
    this.update = this.update.bind(this);
  }
  setText(newText) {
    const oldText = this.el.textContent;
    const length = Math.max(oldText.length, newText.length);
    const promise = new Promise((resolve) => (this.resolve = resolve));
    this.queue = [];
    for (let i = 0; i < length; i++) {
      const from = oldText[i] || "";
      const to = newText[i] || "";
      const start = Math.floor(Math.random() * 20);
      const end = start + Math.floor(Math.random() * 25) + 10;
      this.queue.push({ from, to, start, end });
    }
    cancelAnimationFrame(this.frameRequest);
    this.frame = 0;
    this.update();
    return promise;
  }
  update() {
    let output = "";
    let complete = 0;
    for (let i = 0, n = this.queue.length; i < n; i++) {
      let { from, to, start, end, char } = this.queue[i];
      if (this.frame >= end) {
        complete++;
        output += to;
      } else if (this.frame >= start) {
        if (!char || Math.random() < 0.32) {
          char = CV_GLYPHS[Math.floor(Math.random() * CV_GLYPHS.length)];
          this.queue[i].char = char;
        }
        output += `<span class="scramble-char">${char}</span>`;
      } else {
        output += from;
      }
    }
    this.el.innerHTML = output;
    if (complete === this.queue.length) {
      this.resolve();
    } else {
      this.frameRequest = requestAnimationFrame(this.update);
      this.frame++;
    }
  }
}

function cvScrambleOnLoad(selector) {
  document.querySelectorAll(selector).forEach((el) => {
    const finalText = el.dataset.text || el.textContent;
    el.textContent = "";
    const fx = new TextScramble(el);
    fx.setText(finalText);
  });
}

function cvToast(msg, tone = "primary") {
  const toast = document.getElementById("toast");
  if (!toast) return;
  const colors = {
    primary: "var(--primary)",
    success: "var(--success)",
    danger: "var(--danger)",
  };
  const icons = {
    primary: "fa-circle-info",
    success: "fa-circle-check",
    danger: "fa-triangle-exclamation",
  };
  toast.style.background = colors[tone] || colors.primary;
  toast.innerHTML = `<i class="fas ${icons[tone] || icons.primary}"></i> ${msg}`;
  toast.classList.add("show");
  clearTimeout(window._cvToastTimer);
  window._cvToastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}
