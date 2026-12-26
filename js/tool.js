// 统一工具页顶栏：返回主页 + 夜间模式（与主页共用 localStorage.theme）
(function () {
  var bar = document.getElementById('toolTopbar');
  if (!bar) return;
  var btn = document.getElementById('toolThemeBtn');

  function apply(dark) {
    bar.classList.toggle('tool-dark', dark);
    if (btn) btn.textContent = dark ? '日间模式' : '夜间模式';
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
