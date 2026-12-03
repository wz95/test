(() => {
  "use strict";

  const byId = (id) => document.getElementById(id);
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const scenes = [
    {
      number: "第一幕", title: "醒狮报喜", english: "SPRING AWAKENS",
      image: "assets/lion-dance.webp", alt: "一头笑盈盈的红金醒狮在金月前踏步起舞",
      message: "锣鼓一响，醒狮来拜年啦！\n愿家里的每一个人，新岁有精神，日日有笑声。新年快乐！",
      duration: 13000
    },
    {
      number: "第二幕", title: "灯火团圆", english: "TOGETHER AT HOME",
      image: "assets/reunion.webp", alt: "灯笼映着团圆桌，一家三代一起包饺子、吃年夜饭",
      message: "锅里的饺子正冒着热气，你们爱吃的菜都上桌了。愿往后的每一年，我们都能这样围坐，说说笑笑。",
      duration: 15500
    },
    {
      number: "第三幕", title: "烟花送福", english: "WISHES IN THE SKY",
      image: "assets/fireworks.webp", alt: "家人靠在一起，望着水乡上空绽放的金色烟花",
      message: "这一朵烟花，许给最亲爱的你们。愿长辈身体康健，孩子自在长大，我们一家人，朝朝相伴，岁岁安康。",
      duration: 15500
    }
  ];

  let toastTimeout;
  function announce(message) {
    const toast = byId("toast");
    clearTimeout(toastTimeout);
    toast.textContent = message;
    toast.classList.add("show");
    toastTimeout = window.setTimeout(() => toast.classList.remove("show"), 2850);
  }

  /* Static ink ornaments are drawn at the size of each screen. */
  function canvasSurface(canvas, density = 2) {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const scale = Math.min(window.devicePixelRatio || 1, density);
    const pixelWidth = Math.max(1, Math.round(rect.width * scale));
    const pixelHeight = Math.max(1, Math.round(rect.height * scale));
    if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
    if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, rect.width, rect.height);
    return { ctx, width: rect.width, height: rect.height };
  }

  function inkStar(ctx, x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const radius = i % 2 === 0 ? r : r * .26;
      const px = x + Math.cos(a) * radius;
      const py = y + Math.sin(a) * radius;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  function engravedBurst(ctx, x, y, size, count, color, weight = 1) {
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.lineCap = "round";
    for (let k = 0; k < count; k++) {
      const angle = (Math.PI * 2 * k) / count;
      const length = size * (.75 + .25 * Math.sin(k * 8.3) ** 2);
      const dx = Math.cos(angle);
      const dy = Math.sin(angle);
      ctx.beginPath();
      ctx.moveTo(x + dx * length * .12, y + dy * length * .12);
      ctx.quadraticCurveTo(x + dx * length * .7, y + dy * length * .9, x + dx * length, y + dy * length + size * .13);
      ctx.stroke();
      if (k % 3 === 0) {
        ctx.beginPath();
        ctx.arc(x + dx * length * 1.14, y + dy * length * 1.14 + size * .19, weight, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      }
    }
  }

  function drawOrnaments() {
    const hall = canvasSurface(byId("hall-decoration"), 1.5);
    if (hall) {
      const { ctx, width: w, height: h } = hall;
      engravedBurst(ctx, w * .012, h * .23, w * .095, 37, "rgba(237,173,112,.085)", 1.5);
      engravedBurst(ctx, w * .985, h * .72, w * .13, 45, "rgba(246,177,121,.075)", 1.45);
      // Scalloped rows at the edge echo the clouds in the printed illustration.
      const radius = Math.max(24, Math.min(64, w * .055));
      for (let row = 0; row < 4; row++) {
        for (let column = -1; column < 6; column++) {
          const cx = column * radius * 1.63 + (row % 2) * radius * .82;
          const cy = h + radius * (1.9 - row * .54);
          for (let ring = 1; ring <= 4; ring++) {
            ctx.strokeStyle = "rgba(236,182,124," + (.10 - column * .011 - row * .009) + ")";
            ctx.lineWidth = 1.15;
            ctx.beginPath();
            ctx.arc(cx, cy, radius * ring * .24, Math.PI * 1.07, Math.PI * 1.93);
            ctx.stroke();
          }
        }
      }
      [[.042,.11,3],[.952,.26,4],[.02,.68,2],[.968,.89,3]].forEach(([x,y,r]) => inkStar(ctx,w*x,h*y,r,"#e5b57966"));
    }

    const poster = canvasSurface(byId("poster-decoration"), 1.7);
    if (!poster) return;
    const { ctx, width: w, height: h } = poster;
    const tall = window.matchMedia("(max-aspect-ratio: 3/4)").matches;
    const x = w * (tall ? .84 : .451);
    const y = h * (tall ? .145 : .174);
    engravedBurst(ctx, x, y, Math.min(w * .063, h * .126), 29, "#d49c5e8a", 1.15);
    const points = tall ?
      [[.78,.27,4], [.9,.37,2.8], [.12,.61,4], [.16,.70,2], [.1,.53,2.5], [.73,.083,2.5]] :
      [[.036,.20,3.3], [.315,.079,2.6], [.426,.36,4], [.382,.64,2.7], [.484,.77,3.6], [.285,.9,2.5], [.04,.74,2.4]];
    points.forEach(([px,py,r]) => inkStar(ctx,w*px,h*py,r,"#eac27ad1"));
    ctx.fillStyle = "#e3b6778c";
    for (let i = 0; i < 21; i++) {
      const px = ((i * 73 + 19) % 131) / 131 * w * (tall ? 1 : .51);
      const py = ((i * 37 + 7) % 109) / 109 * h;
      ctx.beginPath();
      ctx.arc(px, py, i % 3 === 0 ? 1.05 : .6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  let redrawId = 0;
  function scheduleDecoration() {
    cancelAnimationFrame(redrawId);
    redrawId = requestAnimationFrame(drawOrnaments);
  }
  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(scheduleDecoration);
    observer.observe(document.querySelector(".poster"));
    observer.observe(document.querySelector(".surround"));
  }
  window.addEventListener("resize", scheduleDecoration, { passive: true });
  scheduleDecoration();

  const music = byId("music");
  const soundButtons = [...document.querySelectorAll("[data-sound]")];
  let wantsMusic = false;
  let musicRequest = 0;
  music.volume = .53;

  function syncMusicButtons() {
    const playing = wantsMusic && !music.paused;
    soundButtons.forEach((button) => {
      button.setAttribute("aria-pressed", String(playing));
      button.setAttribute("aria-label", playing ? "关闭背景音乐" : "开启背景音乐");
    });
    document.querySelector("[data-sound-state]").textContent = playing ? "开" : "关";
  }
  async function startMusic() {
    const request = ++musicRequest;
    try {
      await music.play();
      if (request === musicRequest && !wantsMusic) music.pause();
    } catch {
      if (request === musicRequest && !document.hidden) {
        wantsMusic = false;
        announce("音乐暂时无法播放，请再点一次。");
      }
    }
    syncMusicButtons();
  }
  soundButtons.forEach((button) => button.addEventListener("click", () => {
    wantsMusic = !wantsMusic;
    if (wantsMusic) startMusic();
    else {
      musicRequest++;
      music.pause();
      syncMusicButtons();
    }
  }));
  music.addEventListener("play", syncMusicButtons);
  music.addEventListener("pause", syncMusicButtons);

  /* One short screening, with independent chapter entry and reading controls. */
  const dialog = byId("screening");
  const home = byId("home");
  const art = byId("scene-image");
  const progressButtons = [...document.querySelectorAll("[data-jump]")];
  let sceneIndex = 0;
  let elapsed = 0;
  let playing = false;
  let ended = false;
  let tickId = 0;
  let previousTime = null;
  let returnFocus = null;
  let filmAnimation = null;

  function paintTimeline() {
    progressButtons.forEach((button, index) => {
      const fraction = index < sceneIndex ? 1 : index === sceneIndex ? Math.min(1, elapsed / scenes[sceneIndex].duration) : 0;
      button.querySelector("i").style.transform = "scaleX(" + fraction + ")";
    });
  }
  function paintPlayback() {
    byId("play-glyph").setAttribute("href", ended ? "#repeat" : playing ? "#pause" : "#play");
    byId("play-label").textContent = ended ? "重播" : playing ? "暂停" : "继续";
    byId("toggle-play").setAttribute("aria-label", ended ? "从第一幕重新播放" : playing ? "暂停自动放映" : "继续自动放映");
  }
  function setScene(index) {
    if (index < 0 || index >= scenes.length) return;
    const scene = scenes[index];
    sceneIndex = index;
    elapsed = 0;
    previousTime = null;
    ended = false;
    if (filmAnimation) filmAnimation.cancel();
    art.src = scene.image;
    art.alt = scene.alt;
    byId("scene-count").textContent = scene.number;
    byId("scene-english").textContent = scene.english;
    byId("scene-title").textContent = scene.title;
    byId("scene-message").textContent = scene.message;
    byId("film-counter").textContent = "0" + (index + 1) + " / 03";
    byId("previous").disabled = index === 0;
    byId("next").textContent = index === scenes.length - 1 ? "收下祝福" : "下一幕";
    progressButtons.forEach((button, i) => {
      if (i === index) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    });
    if (!reducedMotion.matches && typeof art.animate === "function") {
      filmAnimation = art.animate([{ opacity: .7, transform: "scale(1.025)" }, { opacity: 1, transform: "scale(1)" }], { duration: 700, easing: "ease-out" });
    }
    paintTimeline();
    paintPlayback();
  }
  function tick(now) {
    if (!dialog.hasAttribute("open") || !playing || document.hidden) return;
    if (previousTime !== null) elapsed += now - previousTime;
    previousTime = now;
    if (elapsed >= scenes[sceneIndex].duration) {
      if (sceneIndex < scenes.length - 1) setScene(sceneIndex + 1);
      else {
        elapsed = scenes[sceneIndex].duration;
        playing = false;
        ended = true;
        paintPlayback();
      }
    }
    paintTimeline();
    if (playing) tickId = requestAnimationFrame(tick);
  }
  function syncClock() {
    cancelAnimationFrame(tickId);
    previousTime = null;
    if (dialog.hasAttribute("open") && playing && !document.hidden) tickId = requestAnimationFrame(tick);
  }
  function openFilm(index, opener) {
    returnFocus = opener;
    clearFireworks();
    byId("toast").classList.remove("show");
    playing = true;
    setScene(index);
    if (typeof dialog.showModal === "function") dialog.showModal();
    else {
      dialog.classList.add("fallback");
      dialog.setAttribute("open", "");
      dialog.setAttribute("aria-modal", "true");
      home.inert = true;
    }
    document.body.classList.add("screen-open");
    dialog.scrollTop = 0;
    byId("close-screen").focus({ preventScroll: true });
    syncClock();
  }
  function cleanupFilm() {
    if (dialog.hasAttribute("open")) return;
    playing = false;
    cancelAnimationFrame(tickId);
    if (filmAnimation) filmAnimation.cancel();
    document.body.classList.remove("screen-open");
    home.inert = false;
    if (returnFocus) returnFocus.focus({ preventScroll: true });
  }
  function closeFilm() {
    if (typeof dialog.close === "function") dialog.close();
    else {
      dialog.removeAttribute("open");
      cleanupFilm();
    }
  }
  function toggleFilm() {
    if (ended) {
      playing = true;
      setScene(0);
    } else playing = !playing;
    paintPlayback();
    syncClock();
  }
  function stepForward() {
    if (sceneIndex < scenes.length - 1) setScene(sceneIndex + 1);
    else {
      closeFilm();
      byId("seal-word").textContent = "福到了";
      byId("start-label").textContent = "重映祝福";
      launchFireworks("新年快乐！愿我们一家人，岁岁安康。");
    }
  }
  byId("start").addEventListener("click", (e) => openFilm(0, e.currentTarget));
  document.querySelectorAll("[data-scene]").forEach((button) => button.addEventListener("click", () => openFilm(Number(button.dataset.scene), button)));
  progressButtons.forEach((button) => button.addEventListener("click", () => {
    setScene(Number(button.dataset.jump));
    syncClock();
  }));
  byId("previous").addEventListener("click", () => setScene(sceneIndex - 1));
  byId("next").addEventListener("click", stepForward);
  byId("toggle-play").addEventListener("click", toggleFilm);
  byId("close-screen").addEventListener("click", closeFilm);
  dialog.addEventListener("close", cleanupFilm);
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const b = dialog.getBoundingClientRect();
    if (event.clientX < b.left || event.clientX > b.right || event.clientY < b.top || event.clientY > b.bottom) closeFilm();
  });
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") { event.preventDefault(); setScene(sceneIndex - 1); }
    if (event.key === "ArrowRight" && sceneIndex < scenes.length - 1) { event.preventDefault(); setScene(sceneIndex + 1); }
    if (event.key === "Escape" && dialog.classList.contains("fallback")) closeFilm();
    if (event.key === "Tab" && dialog.classList.contains("fallback")) {
      const controls = [...dialog.querySelectorAll("button:enabled")];
      const lastControl = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === controls[0]) { event.preventDefault(); lastControl.focus(); }
      else if (!event.shiftKey && document.activeElement === lastControl) { event.preventDefault(); controls[0].focus(); }
    }
  });

  /* The firework is generated on touch, with no idle animation loop. */
  const sky = byId("celebration");
  const blessingNotes = ["愿家人平安喜乐，万事顺意！", "烟火年年，家人团圆！", "把这一朵送给你，愿你岁岁安康。", "愿新岁的每一天，都有好事发生！"];
  const palettes = [["#ffda89", "#fff4cf", "#ff976e"], ["#ff8068", "#ffe3a0", "#ffa45b"], ["#a1e3cd", "#fff4ca", "#f4ca76"]];
  let bursts = [];
  let fireFrame = 0;
  let fireSurface = null;
  let launchCount = 0;

  function clearFireworks() {
    cancelAnimationFrame(fireFrame);
    bursts = [];
    sky.classList.remove("visible");
    fireSurface = null;
  }
  function fireworksFrame(now) {
    if (!fireSurface || document.hidden) { clearFireworks(); return; }
    const { ctx, width: w, height: h } = fireSurface;
    ctx.clearRect(0, 0, w, h);
    const reduced = reducedMotion.matches;
    const rise = reduced ? 0 : .48;
    const lifespan = reduced ? 1.8 : 2.35;
    bursts = bursts.filter((burst) => (now - burst.at) / 1000 < rise + lifespan);
    for (const burst of bursts) {
      const age = (now - burst.at) / 1000;
      if (age < 0) continue;
      const x = w * burst.x;
      const y = h * burst.y;
      const radius = Math.min(w * .26, h * .24, 155) * burst.scale;
      if (age < rise) {
        const t = age / rise;
        const launchY = y + (h - y) * (1 - t) ** 2;
        const launchX = x - (1 - t) * w * .06;
        const tail = ctx.createLinearGradient(0, launchY, 0, launchY + 45);
        tail.addColorStop(0, "#ffe8a5");
        tail.addColorStop(1, "rgba(255,171,85,0)");
        ctx.strokeStyle = tail;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(launchX, launchY);
        ctx.lineTo(launchX - 3, launchY + 45);
        ctx.stroke();
        inkStar(ctx,launchX,launchY,4.5,"#fff3ce");
        continue;
      }
      const t = (age - rise) / lifespan;
      const expand = reduced ? .87 : 1 - (1 - t) ** 3;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, (1 - t) * 1.9));
      ctx.lineCap = "round";
      for (const spark of burst.sparks) {
        const reach = radius * spark.length * expand;
        const dx = Math.cos(spark.angle) * reach;
        const dy = Math.sin(spark.angle) * reach;
        const drop = reduced ? 0 : t * t * radius * .37;
        const endX = x + dx;
        const endY = y + dy + drop;
        const tailFactor = .33 + t * .56;
        ctx.strokeStyle = spark.color;
        ctx.lineWidth = Math.max(.75, 2.5 * (1 - t));
        ctx.beginPath();
        ctx.moveTo(x + dx * tailFactor, y + dy * tailFactor + drop * tailFactor * .65);
        ctx.quadraticCurveTo(x + dx * .89, y + dy * .89 + drop * .53, endX, endY);
        ctx.stroke();
        if (spark.star) inkStar(ctx,endX,endY,2.4 * (1 - t) + .5,spark.color);
      }
      if (t < .82) {
        ctx.fillStyle = "#fff1bb";
        ctx.shadowColor = "#80351f";
        ctx.shadowBlur = 6;
        ctx.font = "800 " + Math.max(19, radius * .25) + "px 'Songti SC',serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(burst.word, x, y);
      }
      ctx.restore();
    }
    if (bursts.length) fireFrame = requestAnimationFrame(fireworksFrame);
    else clearFireworks();
  }
  function launchFireworks(message) {
    sky.classList.add("visible");
    fireSurface = canvasSurface(sky);
    const now = performance.now();
    announce(message || blessingNotes[launchCount % blessingNotes.length]);
    if (!fireSurface) { clearFireworks(); return; }
    const positions = [[.23, .35], [.76, .29], [.51, .22]];
    for (let i = 0; i < 3; i++) {
      const colors = palettes[(i + launchCount) % palettes.length];
      const count = 46 + i * 5;
      const sparks = Array.from({ length: count }, (_, k) => ({
        angle: (k + Math.random() * .35) * Math.PI * 2 / count,
        length: .52 + Math.random() * .50,
        color: colors[k % colors.length],
        star: k % 3 === 0
      }));
      bursts.push({
        x: positions[i][0] + (Math.random() - .5) * .11,
        y: positions[i][1] + (Math.random() - .5) * .07,
        at: now + (reducedMotion.matches ? 0 : i * 390),
        scale: .83 + i * .14,
        word: ["春", "喜", "福"][i], sparks
      });
    }
    bursts = bursts.slice(-9);
    launchCount++;
    byId("celebrate").querySelector("span").textContent = "再放一朵";
    cancelAnimationFrame(fireFrame);
    fireFrame = requestAnimationFrame(fireworksFrame);
  }
  byId("celebrate").addEventListener("click", () => launchFireworks());
  window.addEventListener("resize", () => { if (fireSurface) fireSurface = canvasSurface(sky); }, { passive: true });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (wantsMusic) music.pause();
      clearFireworks();
    } else if (wantsMusic) startMusic();
    syncClock();
  });
  window.addEventListener("pagehide", () => {
    music.pause();
    clearFireworks();
    cancelAnimationFrame(tickId);
  });
  window.addEventListener("pageshow", () => {
    if (wantsMusic && music.paused && !document.hidden) startMusic();
    syncClock();
  });
})();
