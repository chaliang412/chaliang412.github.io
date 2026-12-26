// 建站时长：创建于 2025-10-16（仓库创建及首次提交同日）
(function () {
  const el = document.getElementById('siteAge');
  if (!el) return;
  const start = new Date(2025, 9, 16);
  function diffYMD(from, now) {
    let y = now.getFullYear() - from.getFullYear();
    let m = now.getMonth() - from.getMonth();
    let d = now.getDate() - from.getDate();
    if (d < 0) {
      m -= 1;
      d += new Date(now.getFullYear(), now.getMonth(), 0).getDate();
    }
    if (m < 0) { m += 12; y -= 1; }
    return y + ' 年 ' + m + ' 月 ' + d + ' 天';
  }
  const now = new Date();
  const target = diffYMD(start, now);
  const totalDays = Math.floor((now.getTime() - start.getTime()) / 86400000);
  const duration = 900;
  const t0 = performance.now();
  function tick(ts) {
    const p = Math.min(1, (ts - t0) / duration);
    const eased = 1 - Math.pow(1 - p, 3);
    const cur = new Date(start.getTime() + Math.round(totalDays * eased) * 86400000);
    el.textContent = diffYMD(start, cur);
    if (p < 1) requestAnimationFrame(tick);
    else el.textContent = target;
  }
  requestAnimationFrame(tick);
  setInterval(() => { el.textContent = diffYMD(start, new Date()); }, 60000);
})();
