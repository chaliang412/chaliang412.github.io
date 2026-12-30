// Shared theme control for every utility page.
(function () {
  var root = document.documentElement;
  var bar = document.getElementById('toolTopbar');
  var btn = document.getElementById('toolThemeBtn');
  if (!bar) return;

  var sunIcon = '<svg class="icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="2.2"/><path d="M12 2V4M12 20V22M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41m14.14-14.14-1.41 1.41" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
  var moonIcon = '<svg class="icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function apply(dark, persist) {
    root.setAttribute('data-theme', dark ? 'dark' : 'light');
    root.classList.toggle('light', !dark);
    root.classList.toggle('dark', dark);
    bar.classList.toggle('tool-dark', dark);
    if (btn) {
      btn.innerHTML = dark ? moonIcon : sunIcon;
      var label = dark ? '当前夜间模式，点击切换日间模式' : '当前日间模式，点击切换夜间模式';
      btn.title = label;
      btn.setAttribute('aria-label', label);
      btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
    }
    if (persist) {
      try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) {}
    }
    document.dispatchEvent(new CustomEvent('tool-theme-change', { detail: { theme: dark ? 'dark' : 'light' } }));
  }

  var saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) {}
  var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  apply(saved ? saved === 'dark' : !!prefersDark, false);

  if (btn) btn.addEventListener('click', function () {
    apply(root.getAttribute('data-theme') !== 'dark', true);
  });
})();

