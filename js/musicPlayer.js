(function () {
  const tracks = [
    { title: "使一颗心免于哀伤（安可）", src: "music/使一颗心免于哀伤（安可）.mp3" },
    { title: "我与你", src: "music/我与你.mp3" },
    { title: "再度和你", src: "music/HOYO-MiX - 再度和你 With You Once More.mp3" },
  ];

  const player = document.getElementById("musicPlayer");
  const panel = document.getElementById("musicPanel");
  const toggle = document.getElementById("musicToggle");
  const titleEl = document.getElementById("musicTitle");
  const timeEl = document.getElementById("musicTime");
  const progress = document.getElementById("musicProgress");
  const pauseBtn = document.getElementById("musicPauseBtn");
  const nextBtn = document.getElementById("musicNextBtn");
  const audio = document.getElementById("bgmAudio");

  if (!player || !panel || !toggle || !titleEl || !timeEl || !progress || !pauseBtn || !nextBtn || !audio) {
    return;
  }

  const playIcon = `<svg class="icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M8 6.5v11L18 12 8 6.5z" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>
  </svg>`;
  const pauseIcon = `<svg class="icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M8 6v12M16 6v12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
  </svg>`;

  let index = 0;
  let enabled = false;
  let seeking = false;
  let hideTimer = 0;

  audio.muted = false;
  audio.volume = 1;

  function currentTrack() {
    return tracks[index];
  }

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
    const total = Math.floor(seconds);
    const m = Math.floor(total / 60);
    const s = String(total % 60).padStart(2, "0");
    return m + ":" + s;
  }

  function updateProgress() {
    const duration = audio.duration;
    const current = audio.currentTime || 0;
    const ratio = duration ? current / duration : 0;
    progress.style.setProperty("--progress", (ratio * 100).toFixed(2) + "%");
    if (!seeking) {
      progress.value = duration ? String(Math.round(ratio * 1000)) : "0";
    }
    timeEl.textContent = formatTime(current) + " / " + formatTime(duration);
  }

  function setToggleState() {
    if (!enabled) {
      toggle.innerHTML = playIcon;
      toggle.title = "点击开启背景音乐";
      toggle.setAttribute("aria-label", "点击开启背景音乐");
      toggle.setAttribute("aria-pressed", "false");
      player.classList.remove("is-playing", "is-enabled");
      titleEl.textContent = "点击播放";
      pauseBtn.textContent = "播放";
      updateProgress();
      return;
    }

    const playing = !audio.paused;
    toggle.innerHTML = playing ? pauseIcon : playIcon;
    const label = playing ? "暂停背景音乐" : "继续播放背景音乐";
    toggle.title = label;
    toggle.setAttribute("aria-label", label);
    toggle.setAttribute("aria-pressed", playing ? "true" : "false");
    player.classList.add("is-enabled");
    player.classList.toggle("is-playing", playing);
    pauseBtn.textContent = playing ? "暂停" : "继续";
    titleEl.textContent = currentTrack().title;
    updateProgress();
  }

  function loadTrack(nextIndex) {
    index = (nextIndex + tracks.length) % tracks.length;
    audio.src = encodeURI(currentTrack().src);
    audio.load();
    titleEl.textContent = currentTrack().title;
    updateProgress();
  }

  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function playCurrent() {
    audio.muted = false;
    audio.volume = 1;
    try {
      await audio.play();
      await wait(350);
      if (audio.paused) {
        await audio.play();
      }
    } catch (err) {
      titleEl.textContent = "播放失败，请再点一次";
    }
    setToggleState();
  }

  async function enableAndPlay() {
    enabled = true;
    player.classList.add("is-enabled", "is-panel-open");
    loadTrack(index);
    await playCurrent();
  }

  function openPanel() {
    clearTimeout(hideTimer);
    player.classList.add("is-panel-open");
  }

  function scheduleClosePanel() {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      if (!player.matches(":hover") && !player.contains(document.activeElement)) {
        player.classList.remove("is-panel-open");
      }
    }, 180);
  }

  player.addEventListener("mouseenter", openPanel);
  player.addEventListener("mouseleave", scheduleClosePanel);
  player.addEventListener("focusin", openPanel);
  player.addEventListener("focusout", scheduleClosePanel);

  toggle.addEventListener("click", async () => {
    openPanel();
    if (!enabled) {
      await enableAndPlay();
      return;
    }
    if (audio.paused) {
      await playCurrent();
    } else {
      audio.pause();
      setToggleState();
    }
  });

  pauseBtn.addEventListener("click", async () => {
    if (!enabled) {
      await enableAndPlay();
      return;
    }
    if (audio.paused) {
      await playCurrent();
    } else {
      audio.pause();
      setToggleState();
    }
  });

  nextBtn.addEventListener("click", async () => {
    if (!enabled) {
      await enableAndPlay();
      return;
    }
    loadTrack(index + 1);
    await playCurrent();
  });

  progress.addEventListener("pointerdown", () => {
    seeking = true;
  });
  progress.addEventListener("input", () => {
    if (!audio.duration) return;
    const nextTime = (Number(progress.value) / 1000) * audio.duration;
    progress.style.setProperty("--progress", ((Number(progress.value) / 1000) * 100).toFixed(2) + "%");
    timeEl.textContent = formatTime(nextTime) + " / " + formatTime(audio.duration);
  });
  progress.addEventListener("change", () => {
    if (audio.duration) {
      audio.currentTime = (Number(progress.value) / 1000) * audio.duration;
    }
    seeking = false;
    updateProgress();
  });

  audio.addEventListener("ended", async () => {
    if (!enabled) return;
    loadTrack(index + 1);
    await playCurrent();
  });

  audio.addEventListener("loadedmetadata", updateProgress);
  audio.addEventListener("timeupdate", updateProgress);
  audio.addEventListener("play", setToggleState);
  audio.addEventListener("pause", setToggleState);
})();
