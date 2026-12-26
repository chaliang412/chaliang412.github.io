// 统一工具页顶栏：返回主页 + 模式状态指示（与主页共用 localStorage.theme）
(function () {
  var bar = document.getElementById('toolTopbar');
  if (!bar) return;
  var btn = document.getElementById('toolThemeBtn');
  if (btn) btn.title = '点击切换日间/夜间模式';

  function apply(dark) {
    bar.classList.toggle('tool-dark', dark);
    // 显示当前所处模式（带「中」字），便于在浏览器强制夜间插件下辨认本站自身主题
    if (btn) btn.textContent = dark ? '夜间模式中' : '日间模式中';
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
