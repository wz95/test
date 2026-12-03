"use strict";

(() => {
  const get = (id) => document.getElementById(id);
  const coupons = {
    wealth: {
      name: "暴富券",
      english: "WEALTH COUPON",
      image: "assets/ingot.webp",
      message: "把这枚元宝揣进口袋。愿你的小金库越来越鼓，购物车里的喜欢，都能大大方方带回家。等你暴富，咱俩的奶茶都加双份料！"
    },
    beauty: {
      name: "变美券",
      english: "BEAUTY COUPON",
      image: "assets/mirror.webp",
      message: "小镜子说啦，今天的你也特别好看。愿你穿上喜欢的裙子，走到哪里都自在发光。下次见面，我还当你的专属摄影师！"
    },
    joy: {
      name: "开心券",
      english: "JOY COUPON",
      image: "assets/mandarins.webp",
      message: "分你一对甜橘子，愿你事事大吉，日子甜滋滋。碰上小烦恼就来找我，火锅留着两个座位，你负责讲，我负责听！"
    }
  };

  function drawIcon(canvas) {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const type = canvas.dataset.icon;
    const ink = getComputedStyle(canvas).color;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.scale(canvas.width / (type === "brand" ? 64 : 32), canvas.height / (type === "brand" ? 48 : 32));
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 2.05;
    ctx.strokeStyle = ctx.fillStyle = ink;
    const stroke = (path) => ctx.stroke(new Path2D(path));
    const paint = (path, color, outline = false) => {
      ctx.fillStyle = color;
      const shape = new Path2D(path);
      ctx.fill(shape);
      if (outline) ctx.stroke(shape);
    };
    switch (type) {
      case "brand":
        ctx.strokeStyle = "#a64232";
        ctx.lineWidth = 2.15;
        stroke("M3 19.4l10-1.5 M1.7 26.4l8.3-1.1 M6.2 32.6l5.8-.8");
        paint("M16.6 15.5 53.8 11q2.5-.4 3.1 2l4.2 23.1q.4 2.3-2 2.6l-36.9 4.5q-2.4.3-2.9-2Z", "#e58363", true);
        paint("M17.4 15.8 34 5.5q2.7-1.6 5 .1L55 11.8 38.4 30.7Z", "#fff3d6", true);
        paint("M17.4 15.8 38 28.2 55 11.8l5.3 25.4-38.5 5Z", "#f6b693", true);
        stroke("m21 40 11.5-14.4m13.5-1.9L59 37");
        paint("M35.6 18.3c-5.1-2.7-6-8.5-2.2-8.6 1.6-.1 2.7 1.2 3.1 2.4.9-1.9 2.6-3.2 4.3-2.3 2.7 1.8.4 5.6-5.2 8.5Z", "#bd4938");
        break;
      case "plane":
        stroke("M3 14.4 28.6 4.8 19 27.7l-5.2-9.9L3 14.4Zm10.8 3.4L28.6 4.8M13.8 17.8l-.6 7 4-3.1");
        break;
      case "heart":
        stroke("M15.9 26.1C12 23.1 3.3 17.8 4.1 11.1c.8-6.3 9-7.1 11.9-.9 3.3-6 10.9-5.6 11.8.2 1.1 6.5-6.1 12.2-11.9 15.7Z");
        break;
      case "envelope":
        stroke("M4.5 6.8h22.7q1.5 0 1.5 1.5v16q0 1.5-1.5 1.5H4.5Q3 25.8 3 24.3v-16q0-1.5 1.5-1.5Z M3.9 8.3l11.3 9q.8.6 1.6 0l11-9 M4.2 24.7l7.7-8 M27.4 24.8l-7.5-8");
        break;
      case "music":
        stroke("M11.7 22.5V9.3l14.7-3.2v13.2 M12 12.7l14.1-3");
        ctx.beginPath(); ctx.ellipse(8.1, 23.7, 4.5, 3.1, -.37, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(22.8, 20.4, 4.6, 3.1, -.37, 0, Math.PI * 2); ctx.fill();
        if (get("music-switch").getAttribute("aria-pressed") === "false") {
          ctx.lineWidth = 5; ctx.strokeStyle = "#fff7e9"; stroke("M4.4 4.4l23.4 23.1");
          ctx.lineWidth = 1.9; ctx.strokeStyle = ink; stroke("M4.4 4.4l23.4 23.1");
        }
        break;
      case "clip":
        ctx.lineWidth = 2.3;
        stroke("m10.4 18.6 10.1-10c3.5-3.4 8.3 1.3 4.9 4.8L13.9 25c-6.4 6.3-14.4-1.6-8.1-7.9L18.3 4.5 M10 18.7c-1.9 1.9.6 4.8 2.8 2.6l9.8-9.9");
        break;
      case "close":
        stroke("m8.2 8.2 15.6 15.6 M23.8 8.2 8.2 23.8");
        break;
    }
    ctx.restore();
  }
  function paintIcons() {
    document.querySelectorAll("[data-icon]").forEach(drawIcon);
  }
  paintIcons();
  window.addEventListener("load", paintIcons, { once: true });

  const storageKey = "lucky-post-bestie-v1";
  const kept = new Set();
  let letterRead = false;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved) {
      letterRead = saved.letterRead === true;
      if (Array.isArray(saved.kept)) saved.kept.filter((key) => Object.prototype.hasOwnProperty.call(coupons, key)).forEach((key) => kept.add(key));
    }
  } catch { /* The greeting also works with browser storage turned off. */ }

  const ticketButtons = Array.from(document.querySelectorAll("[data-coupon]"));
  function refreshCover() {
    get("letter-button-text").textContent = letterRead ? "重读祝福信" : "拆开祝福信";
    for (const button of ticketButtons) {
      const key = button.dataset.coupon;
      const collected = kept.has(key);
      button.classList.toggle("is-kept", collected);
      button.querySelector(".stub-label").textContent = collected ? "已领" : "领取";
      button.setAttribute("aria-label", (collected ? "查看已领取的" : "领取") + coupons[key].name);
    }
    get("coupon-hint").textContent = kept.size === 3 ? "三份好运已签收" : "点券收好运";
  }
  function save() {
    try { localStorage.setItem(storageKey, JSON.stringify({ letterRead, kept: Array.from(kept) })); }
    catch { /* Keep session state in memory when opened from a local file. */ }
    refreshCover();
  }
  refreshCover();

  let toastTimer;
  function announce(message) {
    const toast = get("toast");
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add("visible");
    toastTimer = setTimeout(() => { toast.classList.remove("visible"); toast.textContent = ""; }, 2300);
  }

  const dialog = get("mail-dialog");
  const letterView = get("letter-view");
  const couponView = get("coupon-view");
  let returnFocus;
  let activeCoupon;
  function openPaper(view, headingId, trigger) {
    returnFocus = trigger;
    letterView.hidden = view !== letterView;
    couponView.hidden = view !== couponView;
    dialog.setAttribute("aria-labelledby", headingId);
    document.body.classList.add("modal-open");
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
      dialog.setAttribute("role", "dialog");
      dialog.setAttribute("aria-modal", "true");
      dialog.classList.add("dialog-fallback");
      document.body.classList.add("fallback-open");
      get("page").setAttribute("inert", "");
    }
    get(headingId).focus({ preventScroll: true });
    view.scrollTop = 0;
  }
  function restoreCover() {
    if (dialog.hasAttribute("open")) return;
    document.body.classList.remove("modal-open", "fallback-open");
    dialog.classList.remove("dialog-fallback");
    get("page").removeAttribute("inert");
    if (returnFocus) returnFocus.focus({ preventScroll: true });
  }
  function closePaper() {
    if (typeof dialog.close === "function") dialog.close();
    else { dialog.removeAttribute("open"); restoreCover(); }
  }
  dialog.addEventListener("close", restoreCover);
  dialog.addEventListener("cancel", (event) => { event.preventDefault(); closePaper(); });
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) closePaper();
  });
  document.addEventListener("keydown", (event) => {
    if (!dialog.classList.contains("dialog-fallback")) return;
    if (event.key === "Escape") { event.preventDefault(); closePaper(); return; }
    if (event.key !== "Tab") return;
    const controls = Array.from(dialog.querySelectorAll("button")).filter((button) => button.offsetWidth > 0);
    const lastControl = controls[controls.length - 1];
    if (event.shiftKey && (document.activeElement === controls[0] || document.activeElement.tabIndex < 0)) { event.preventDefault(); lastControl.focus(); }
    else if (!event.shiftKey && document.activeElement === lastControl) { event.preventDefault(); controls[0].focus(); }
  });
  get("dialog-close").addEventListener("click", closePaper);
  get("read-letter").addEventListener("click", (event) => {
    openPaper(letterView, "letter-heading", event.currentTarget);
    letterRead = true;
    save();
  });
  for (const button of ticketButtons) {
    button.addEventListener("click", () => {
      activeCoupon = button.dataset.coupon;
      const coupon = coupons[activeCoupon];
      couponView.className = "dialog-paper coupon-paper " + activeCoupon;
      get("coupon-kicker").textContent = coupon.english;
      get("coupon-art").src = coupon.image;
      get("coupon-dialog-heading").textContent = coupon.name;
      get("coupon-message").textContent = coupon.message;
      get("keep-coupon").textContent = kept.has(activeCoupon) ? "放回信封" : "收下" + coupon.name;
      openPaper(couponView, "coupon-dialog-heading", button);
    });
  }

  // A small shower of paper confetti starts at the letter or ticket just kept.
  let animationFrame = 0;
  function celebrate(anchor) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = get("confetti");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    cancelAnimationFrame(animationFrame);
    const width = window.innerWidth;
    const height = window.innerHeight;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    canvas.style.display = "block";
    ctx.scale(scale, scale);
    const rect = anchor.getBoundingClientRect();
    const originX = Math.max(0, Math.min(width, rect.left + rect.width / 2));
    const originY = Math.max(height * .17, Math.min(height * .92, rect.top + rect.height / 2));
    const colors = ["#c94d38", "#e5a235", "#efa99b", "#e67252", "#a7a773"];
    const particles = Array.from({ length: 48 }, (_, i) => ({
      vx: (Math.random() - .5) * Math.min(530, width * 1.3),
      vy: -130 - Math.random() * 255,
      size: 3 + Math.random() * 4,
      roll: 3 + Math.random() * 4,
      color: colors[i % colors.length],
      type: i % 4
    }));
    const heart = new Path2D("M0 1C-1.7 0-1.4-1-.65-.95c.3 0 .53.22.65.5.18-.33.45-.55.85-.47C1.65-.74 1.35.14 0 1Z");
    const sparkle = new Path2D("M0-1 .3-.28 1 0 .3.28 0 1-.3.28-1 0-.3-.28Z");
    const start = performance.now();
    function frame(now) {
      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, width, height);
      if (t > 1.55) { canvas.style.display = "none"; return; }
      ctx.globalAlpha = Math.min(1, (1.55 - t) / .4);
      for (const particle of particles) {
        ctx.save();
        ctx.translate(originX + particle.vx * t, originY + particle.vy * t + 252 * t * t);
        ctx.rotate(particle.roll * t);
        ctx.scale(particle.size, particle.size);
        ctx.fillStyle = particle.color;
        if (particle.type === 0) ctx.fill(heart);
        else if (particle.type === 1) ctx.fill(sparkle);
        else ctx.fillRect(-.42, -.9, .84, 1.8);
        ctx.restore();
      }
      animationFrame = requestAnimationFrame(frame);
    }
    animationFrame = requestAnimationFrame(frame);
  }
  get("keep-letter").addEventListener("click", () => {
    closePaper();
    celebrate(get("read-letter"));
    announce("祝福收好啦，新年快乐！");
  });
  get("keep-coupon").addEventListener("click", () => {
    const alreadyKept = kept.has(activeCoupon);
    kept.add(activeCoupon);
    save();
    closePaper();
    if (!alreadyKept) {
      celebrate(returnFocus);
      announce(coupons[activeCoupon].name + "已收好 ♥");
    }
  });

  const music = get("spring-music");
  const musicSwitch = get("music-switch");
  music.volume = .42;
  function showMusicState() {
    const playing = !music.paused;
    musicSwitch.setAttribute("aria-pressed", String(playing));
    musicSwitch.setAttribute("aria-label", playing ? "关闭背景音乐" : "打开背景音乐");
    get("music-label").textContent = playing ? "音乐开" : "音乐关";
    drawIcon(musicSwitch.querySelector("canvas"));
  }
  musicSwitch.addEventListener("click", async () => {
    if (!music.paused) { music.pause(); return; }
    try { await music.play(); }
    catch (error) {
      if (error.name !== "AbortError") announce("音乐暂时未能播放，可以再点一次");
      showMusicState();
    }
  });
  music.addEventListener("play", showMusicState);
  music.addEventListener("pause", showMusicState);
  window.addEventListener("pagehide", () => music.pause());
  document.addEventListener("visibilitychange", () => { if (document.hidden) music.pause(); });
})();
