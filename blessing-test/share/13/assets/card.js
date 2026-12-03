(() => {
  "use strict";

  const get = id => document.getElementById(id);
  const panels = [...document.querySelectorAll("[data-panel]")];
  const steps = [...document.querySelectorAll("[data-step]")];
  const wishPanel = document.querySelector('[data-panel="wish"]');
  const wishGrid = document.querySelector(".wish-grid");
  const field = get("wish-text");
  const choices = [...document.querySelectorAll("[data-wish]")];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const storageKey = "heart-post-office.new-year.wish.v1";
  const maxLength = field.maxLength;
  let keepsake = null;
  let canStore = true;

  try {
    const stored = localStorage.getItem(storageKey);
    if (stored) {
      const data = JSON.parse(stored);
      if (typeof data?.text === "string" && data.text.trim()) {
        keepsake = {text: data.text.slice(0, maxLength), date: data.date};
      }
    }
  } catch {
    canStore = false;
    get("save-note").textContent = "心愿会留在这一次打开的贺卡里。";
  }

  function updateField() {
    field.setCustomValidity("");
    get("wish-count").textContent = field.value.length + " / " + maxLength;
    for (const button of choices) {
      button.setAttribute("aria-pressed", String(field.value === button.dataset.wish));
    }
  }

  function displayWish(sealed) {
    get("wish-editor").hidden = sealed;
    get("wish-receipt").hidden = !sealed;
    wishGrid.classList.toggle("is-sealed", sealed);
    wishPanel.setAttribute("aria-labelledby", sealed ? "receipt-heading" : "wish-heading");
    if (!sealed || !keepsake) return;
    get("saved-text").textContent = keepsake.text;
    const date = new Date(keepsake.date);
    const stamp = Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString("zh-CN", {
      year: "numeric", month: "long", day: "numeric"
    }) + " · ";
    get("saved-date").textContent = stamp + (canStore ? "已保存在这个浏览器里" : "已收在本次打开的贺卡里");
  }

  function hearts(x, y) {
    if (reducedMotion.matches) return;
    const group = document.createDocumentFragment();
    const colors = ["#ba6258", "#d99483", "#b9a077", "#daae9c"];
    for (let i = 0; i < 9; i++) {
      const item = document.createElement("span");
      item.className = "confetti-heart";
      item.textContent = i % 3 === 0 ? "✧" : "♥";
      item.style.left = x + "px";
      item.style.top = y + "px";
      item.style.fontSize = (12 + (i % 4) * 3) + "px";
      const angle = Math.PI * (1.12 + i * .1);
      const distance = 48 + (i % 3) * 19;
      item.style.setProperty("--dx", Math.cos(angle) * distance + "px");
      item.style.setProperty("--dy", Math.sin(angle) * distance - 12 + "px");
      item.style.setProperty("--twist", (i * 13 - 45) + "deg");
      item.style.setProperty("--particle-color", colors[i % colors.length]);
      group.append(item);
      item.addEventListener("animationend", () => item.remove(), {once: true});
    }
    get("particles").append(group);
  }

  function celebrateAt(button) {
    const box = button.getBoundingClientRect();
    hearts(box.left + box.width * .68, box.top + box.height * .35);
  }

  function showPage(initial = false) {
    const name = location.hash.slice(1);
    const panel = panels.find(item => item.dataset.panel === name) || panels[0];
    for (const item of panels) {
      item.hidden = item !== panel;
      item.classList.remove("arrived");
    }
    for (const link of steps) {
      if (link.dataset.step === panel.dataset.panel) link.setAttribute("aria-current", "step");
      else link.removeAttribute("aria-current");
    }
    if (initial) return;
    panel.classList.add("arrived");
    const heading = get(panel.getAttribute("aria-labelledby"));
    window.scrollTo(0, 0);
    heading.focus({preventScroll: true});
  }

  field.addEventListener("input", updateField);
  for (const button of choices) {
    button.addEventListener("click", () => {
      field.value = button.dataset.wish;
      updateField();
    });
  }

  get("wish-form").addEventListener("submit", event => {
    event.preventDefault();
    const text = field.value.trim();
    if (!text) {
      field.setCustomValidity("写下一句心愿，再封进信里吧。");
      field.reportValidity();
      return;
    }
    keepsake = {text, date: new Date().toISOString()};
    try {
      localStorage.setItem(storageKey, JSON.stringify(keepsake));
      canStore = true;
    } catch {
      canStore = false;
      get("save-note").textContent = "心愿会留在这一次打开的贺卡里。";
    }
    celebrateAt(event.currentTarget.querySelector('[type="submit"]'));
    displayWish(true);
    window.scrollTo(0, 0);
    get("receipt-heading").focus({preventScroll: true});
  });

  get("edit-wish").addEventListener("click", () => {
    field.value = keepsake?.text || "";
    displayWish(false);
    updateField();
    field.focus();
    field.setSelectionRange(field.value.length, field.value.length);
  });

  document.querySelector(".cover-action .primary").addEventListener("click", event => {
    celebrateAt(event.currentTarget);
  });
  window.addEventListener("hashchange", () => showPage());
  displayWish(Boolean(keepsake));
  updateField();
  showPage(true);

  const music = get("music");
  const musicToggle = get("music-toggle");
  music.volume = .6;

  function reflectMusic() {
    const on = !music.paused && !music.ended;
    musicToggle.setAttribute("aria-pressed", String(on));
    musicToggle.setAttribute("aria-label", on ? "暂停背景音乐" : "开启背景音乐");
    get("music-label").textContent = on ? "暂停音乐" : "开启音乐";
  }
  musicToggle.addEventListener("click", async () => {
    if (!music.paused) {
      music.pause();
      return;
    }
    try {
      await music.play();
    } catch (error) {
      if (error.name === "AbortError") return;
      reflectMusic();
      get("music-label").textContent = "重试音乐";
      get("announcement").textContent = "音乐暂时未能播放，可以再点一次。";
    }
  });
  music.addEventListener("play", reflectMusic);
  music.addEventListener("pause", reflectMusic);
  window.addEventListener("pagehide", () => music.pause());
})();
