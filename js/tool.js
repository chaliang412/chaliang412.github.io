// 统一工具页顶栏：返回主页 + 模式图标切换（与主页共用 localStorage.theme）
(function () {
  var bar = document.getElementById('toolTopbar');
  if (!bar) return;
  var btn = document.getElementById('toolThemeBtn');
  var sunIcon = '<svg class="icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    '<circle cx="12" cy="12" r="4" stroke="currentColor" stroke-width="2.2"/>' +
    '<path d="M12 2V4M12 20V22M4.92993 4.92993L6.33999 6.33999M17.6599 17.6599L19.0699 19.0699M2 12H4M20 12H22M6.33999 17.6599L4.92993 19.0699M19.0699 4.92993L17.6599 6.33999" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>' +
    '</svg>';
  var moonIcon = '<svg class="icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
    '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>' +
    '</svg>';

  // 图标表示当前所处模式：太阳=日间，月亮=夜间；点击可切换
  function apply(dark) {
    bar.classList.toggle('tool-dark', dark);
    if (btn) {
      btn.innerHTML = dark ? moonIcon : sunIcon;
      var label = dark ? '当前夜间模式，点击切换日间模式' : '当前日间模式，点击切换夜间模式';
      btn.title = label;
      btn.setAttribute('aria-label', label);
    }
    if (document.documentElement.hasAttribute('data-theme')) {
      document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    }
  }

  var saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) {}
  var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  apply(saved ? saved === 'dark' : !!prefersDark);

  if (btn) {
    btn.addEventListener('click', function () {
      var dark = !bar.classList.contains('tool-dark');
      apply(dark);
      try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) {}
    });
  }
})();
