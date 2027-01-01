(function () {
  const tracks = [
    { title: "使一颗心免于哀伤（安可）", src: "music/使一颗心免于哀伤（安可）.mp3" },
    { title: "我与你", src: "music/我与你.mp3" },
    { title: "再度和你", src: "music/HOYO-MiX - 再度和你 With You Once More.mp3" },
  ];

  const player = document.getElementById("musicPlayer");
  const panel = document.getElementById("musicPanel");
  const hint = document.getElementById("musicHint");
  const toggle = document.getElementById("musicToggle");
  const titleEl = document.getElementById("musicTitle");
  const pauseBtn = document.getElementById("musicPauseBtn");
  const nextBtn = document.getElementById("musicNextBtn");
  const audio = document.getElementById("bgmAudio");

  if (!player || !panel || !hint || !toggle || !titleEl || !pauseBtn || !nextBtn || !audio) {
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

  audio.muted = false;
  audio.volume = 1;

  function currentTrack() {
    return tracks[index];
  }

  function setToggleState() {
    if (!enabled) {
      toggle.innerHTML = playIcon;
      toggle.title = "点击开启背景音乐";
      toggle.setAttribute("aria-label", "点击开启背景音乐");
      toggle.setAttribute("aria-pressed", "false");
      player.classList.remove("is-playing", "is-enabled");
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
    panel.querySelector(".music-kicker").textContent = playing ? "正在播放" : "已暂停";
  }

  function loadTrack(nextIndex) {
    index = (nextIndex + tracks.length) % tracks.length;
    audio.src = encodeURI(currentTrack().src);
    audio.load();
    titleEl.textContent = currentTrack().title;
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
      panel.hidden = false;
    }
    setToggleState();
  }

  async function enableAndPlay() {
    enabled = true;
    panel.hidden = false;
    player.classList.add("is-enabled");
    loadTrack(index);
    await playCurrent();
  }

  toggle.addEventListener("click", async () => {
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
    if (!enabled) return;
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

  audio.addEventListener("ended", async () => {
    if (!enabled) return;
    loadTrack(index + 1);
    await playCurrent();
  });

  audio.addEventListener("play", setToggleState);
  audio.addEventListener("pause", setToggleState);
})();
