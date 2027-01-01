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
  let wantPlay = false;
  let pendingSeekRatio = null;
  let hideTimer = 0;
  let playToken = 0;
  let stallTimer = 0;
  let prefetchTimer = 0;
  let retriedToken = 0;
  let lastBufferedEnd = 0;
  let lastReadyState = 0;
  let lastProgressAt = 0;
  let preloader = null;

  audio.muted = false;
  audio.volume = 1;
  audio.preload = "none";

  function currentTrack() {
    return tracks[index];
  }

  function nextTrack() {
    return tracks[(index + 1) % tracks.length];
  }

  function trackSrc(track) {
    return encodeURI(track.src);
  }

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
    const total = Math.floor(seconds);
    const m = Math.floor(total / 60);
    const s = String(total % 60).padStart(2, "0");
    return m + ":" + s;
  }

  function mediaDuration() {
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      return audio.duration;
    }
    if (audio.seekable && audio.seekable.length) {
      const end = audio.seekable.end(audio.seekable.length - 1);
      if (Number.isFinite(end) && end > 0) return end;
    }
    return 0;
  }

  function bufferedEnd() {
    if (!audio.buffered || !audio.buffered.length) return 0;
    return audio.buffered.end(audio.buffered.length - 1);
  }

  function bufferedAhead() {
    const current = audio.currentTime || 0;
    if (!audio.buffered || !audio.buffered.length) return 0;
    for (let i = 0; i < audio.buffered.length; i++) {
      if (current >= audio.buffered.start(i) - 0.25 && current <= audio.buffered.end(i) + 0.25) {
        return Math.max(0, audio.buffered.end(i) - current);
      }
    }
    return 0;
  }

  function rangeContains(list, time) {
    if (!list || !list.length) return false;
    for (let i = 0; i < list.length; i++) {
      if (time >= list.start(i) - 0.3 && time <= list.end(i) + 0.3) return true;
    }
    return false;
  }

  function canSeekTo(time) {
    if (rangeContains(audio.seekable, time) && audio.seekable.end(audio.seekable.length - 1) > 0) {
      return true;
    }
    const duration = mediaDuration();
    if (!duration || !audio.buffered || !audio.buffered.length) return false;
    return bufferedEnd() >= duration - 0.4 && time <= bufferedEnd() + 0.3;
  }

  function isBuffering() {
    if (!enabled || !wantPlay) return false;
    if (audio.currentTime > 0.15 && audio.readyState >= 2) return false;
    return audio.readyState < 2 || (audio.paused && audio.networkState === 2);
  }

  function currentTrackSettled() {
    const duration = mediaDuration();
    return Boolean(duration && bufferedEnd() >= duration - 0.4);
  }

  function noteLoadProgress() {
    const ready = audio.readyState;
    const buffered = bufferedEnd();
    if (ready > lastReadyState || buffered > lastBufferedEnd + 0.05 || audio.currentTime > 0.05) {
      lastReadyState = ready;
      lastBufferedEnd = buffered;
      lastProgressAt = Date.now();
    }
  }

  function updateProgress() {
    const duration = mediaDuration();
    const current = audio.currentTime || 0;
    let ratio = 0;

    if (seeking) {
      ratio = Number(progress.value) / 1000;
    } else if (pendingSeekRatio != null) {
      ratio = pendingSeekRatio;
    } else if (duration) {
      ratio = current / duration;
    }

    if (!Number.isFinite(ratio) || ratio < 0) ratio = 0;
    if (ratio > 1) ratio = 1;

    progress.style.setProperty("--progress", (ratio * 100).toFixed(2) + "%");
    if (!seeking) {
      progress.value = String(Math.round(ratio * 1000));
    }

    if (duration) {
      const shown = seeking || pendingSeekRatio != null ? ratio * duration : current;
      timeEl.textContent = formatTime(shown) + " / " + formatTime(duration);
    } else if (enabled && audio.currentTime > 0) {
      timeEl.textContent = formatTime(current) + " / 加载中";
    } else if (enabled) {
      timeEl.textContent = "加载中";
    } else {
      timeEl.textContent = "0:00 / 0:00";
    }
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

    const buffering = isBuffering();
    const playing = wantPlay && !audio.paused;
    toggle.innerHTML = playing ? pauseIcon : playIcon;
    const label = playing ? "暂停背景音乐" : "继续播放背景音乐";
    toggle.title = label;
    toggle.setAttribute("aria-label", label);
    toggle.setAttribute("aria-pressed", playing ? "true" : "false");
    player.classList.add("is-enabled");
    player.classList.toggle("is-playing", playing && !buffering);
    pauseBtn.textContent = buffering ? "加载中" : playing ? "暂停" : "继续";
    titleEl.textContent = currentTrack().title;
    updateProgress();
  }

  function applyPendingSeek() {
    if (pendingSeekRatio == null) return;
    const duration = mediaDuration();
    if (!duration) return;
    const nextTime = Math.min(Math.max(pendingSeekRatio * duration, 0), Math.max(duration - 0.05, 0));
    if (!canSeekTo(nextTime)) return;
    try {
      audio.currentTime = nextTime;
    } catch (err) {
      return;
    }
    if (Math.abs((audio.currentTime || 0) - nextTime) <= 1.25) {
      pendingSeekRatio = null;
    }
  }

  function stopPreloader() {
    if (!preloader) return;
    preloader.removeAttribute("src");
    preloader.load();
    preloader = null;
  }

  function clearPrefetchTimer() {
    clearTimeout(prefetchTimer);
    prefetchTimer = 0;
  }

  function prefetchNextTrack() {
    if (!enabled) return;
    const src = trackSrc(nextTrack());
    if (src === trackSrc(currentTrack())) return;
    if (preloader && preloader.dataset.src === src) return;
    stopPreloader();
    preloader = new Audio();
    preloader.preload = "auto";
    preloader.muted = true;
    preloader.dataset.src = src;
    preloader.src = src;
  }

  function schedulePrefetchNext() {
    if (!enabled || prefetchTimer || (preloader && preloader.dataset.src === trackSrc(nextTrack()))) {
      return;
    }
    const attempt = () => {
      prefetchTimer = 0;
      if (!enabled || !wantPlay) return;
      if (currentTrackSettled()) {
        prefetchNextTrack();
        return;
      }
      prefetchTimer = setTimeout(attempt, 1200);
    };
    prefetchTimer = setTimeout(attempt, 600);
  }

  function clearStallWatch() {
    clearTimeout(stallTimer);
    stallTimer = 0;
  }

  function watchForStall(token) {
    clearStallWatch();
    lastReadyState = audio.readyState;
    lastBufferedEnd = bufferedEnd();
    lastProgressAt = Date.now();
    const tick = () => {
      if (token !== playToken || !wantPlay) return;
      noteLoadProgress();
      if (audio.readyState >= 2 && audio.currentTime > 0) return;
      if (Date.now() - lastProgressAt < 7000) {
        stallTimer = setTimeout(tick, 1500);
        return;
      }
      if (retriedToken === token) {
        titleEl.textContent = "播放失败，请再点一次";
        setToggleState();
        return;
      }
      retriedToken = token;
      stopPreloader();
      audio.load();
      lastProgressAt = Date.now();
      playCurrent(token);
    };
    stallTimer = setTimeout(tick, 4000);
  }

  function loadTrack(nextIndex) {
    index = (nextIndex + tracks.length) % tracks.length;
    pendingSeekRatio = null;
    seeking = false;
    clearPrefetchTimer();
    const src = trackSrc(currentTrack());
    if (preloader && preloader.dataset.src === src) {
      stopPreloader();
    }
    if (audio.getAttribute("src") !== src) {
      audio.src = src;
      audio.load();
    } else {
      audio.currentTime = 0;
    }
    titleEl.textContent = currentTrack().title;
    updateProgress();
  }

  async function playCurrent(existingToken) {
    const token = existingToken || ++playToken;
    wantPlay = true;
    audio.muted = false;
    audio.volume = 1;
    audio.preload = "auto";
    setToggleState();
    watchForStall(token);
    try {
      await audio.play();
    } catch (err) {
      if (token !== playToken) return;
      if (err && (err.name === "AbortError" || err.name === "NotAllowedError")) {
        if (err.name === "NotAllowedError") {
          titleEl.textContent = "播放失败，请再点一次";
          wantPlay = false;
        }
        setToggleState();
        return;
      }
      titleEl.textContent = "播放失败，请再点一次";
      wantPlay = false;
      setToggleState();
      return;
    }
    if (token !== playToken) return;
    applyPendingSeek();
    schedulePrefetchNext();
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

  function beginSeek() {
    seeking = true;
  }

  function finishSeek() {
    const ratio = Number(progress.value) / 1000;
    seeking = false;
    pendingSeekRatio = ratio;
    applyPendingSeek();
    updateProgress();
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
    if (wantPlay && !audio.paused) {
      wantPlay = false;
      clearStallWatch();
      clearPrefetchTimer();
      audio.pause();
      setToggleState();
    } else {
      await playCurrent();
    }
  });

  pauseBtn.addEventListener("click", async () => {
    if (!enabled) {
      await enableAndPlay();
      return;
    }
    if (wantPlay && !audio.paused) {
      wantPlay = false;
      clearStallWatch();
      clearPrefetchTimer();
      audio.pause();
      setToggleState();
    } else {
      await playCurrent();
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

  progress.addEventListener("pointerdown", beginSeek);
  progress.addEventListener("input", () => {
    const ratio = Number(progress.value) / 1000;
    const duration = mediaDuration();
    progress.style.setProperty("--progress", (ratio * 100).toFixed(2) + "%");
    if (duration) {
      timeEl.textContent = formatTime(ratio * duration) + " / " + formatTime(duration);
    }
  });
  progress.addEventListener("change", finishSeek);
  progress.addEventListener("pointerup", () => {
    if (seeking) finishSeek();
  });
  progress.addEventListener("pointercancel", () => {
    seeking = false;
    updateProgress();
  });

  audio.addEventListener("ended", async () => {
    if (!enabled) return;
    loadTrack(index + 1);
    await playCurrent();
  });

  audio.addEventListener("loadedmetadata", () => {
    applyPendingSeek();
    updateProgress();
  });
  audio.addEventListener("durationchange", () => {
    applyPendingSeek();
    updateProgress();
  });
  audio.addEventListener("canplay", () => {
    applyPendingSeek();
    setToggleState();
  });
  audio.addEventListener("canplaythrough", schedulePrefetchNext);
  audio.addEventListener("playing", () => {
    clearStallWatch();
    applyPendingSeek();
    schedulePrefetchNext();
    setToggleState();
  });
  audio.addEventListener("waiting", () => {
    stopPreloader();
    clearPrefetchTimer();
    setToggleState();
  });
  audio.addEventListener("timeupdate", () => {
    applyPendingSeek();
    updateProgress();
  });
  audio.addEventListener("progress", () => {
    noteLoadProgress();
    applyPendingSeek();
    updateProgress();
    schedulePrefetchNext();
  });
  audio.addEventListener("play", setToggleState);
  audio.addEventListener("pause", setToggleState);
  audio.addEventListener("error", () => {
    if (!enabled) return;
    clearStallWatch();
    titleEl.textContent = "播放失败，请再点一次";
    wantPlay = false;
    setToggleState();
  });
})();
