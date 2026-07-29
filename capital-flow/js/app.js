/**
 * App controller
 */
let currentMarket = 'a-share';
let refreshTimer = null;

function initTimeLine() {
  const container = document.getElementById('time-line');
  if (!container) return;

  const progress = document.createElement('div');
  progress.className = 'time-progress';
  progress.id = 'time-progress';
  container.appendChild(progress);

  const nowLine = document.createElement('div');
  nowLine.className = 'time-now';
  nowLine.id = 'time-now';
  container.appendChild(nowLine);

  const labels = document.createElement('div');
  labels.className = 'time-labels';
  labels.id = 'time-labels';
  container.appendChild(labels);
}

function updateTimeLine(market) {
  const cfg = MARKET_CONFIG[market];
  const total = getTotalMinutes(market);
  const elapsed = getMinutesFromOpen(market);
  const pct = Math.min(100, Math.max(0, (elapsed / total) * 100));

  const progress = document.getElementById('time-progress');
  const nowLine = document.getElementById('time-now');
  const labels = document.getElementById('time-labels');

  if (progress) progress.style.width = pct + '%';
  if (nowLine) nowLine.style.left = pct + '%';

  if (!labels) return;
  labels.innerHTML = '';
  const steps = 5;
  for (let i = 0; i <= steps; i++) {
    const m = (total / steps) * i;
    const totalMinutes = cfg.open.h * 60 + cfg.open.m + m;
    const h = Math.floor(totalMinutes / 60);
    const min = Math.floor(totalMinutes % 60);
    const span = document.createElement('span');
    span.textContent = `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
    labels.appendChild(span);
  }
}

function updateStats(data) {
  const exitEl = document.getElementById('market-exit');
  const volEl = document.getElementById('total-volume');
  const upEl = document.getElementById('up-sectors');
  const downEl = document.getElementById('down-sectors');
  const timeEl = document.getElementById('update-time');

  if (exitEl) exitEl.textContent = formatBillion(data.marketExit);
  if (volEl) volEl.textContent = formatBillion(data.totalVolume);
  if (upEl) upEl.textContent = data.upSectors;
  if (downEl) downEl.textContent = data.downSectors;

  const now = getCurrentBeijingTime();
  if (timeEl) {
    timeEl.textContent = now.toLocaleTimeString('zh-CN', { hour12: false });
  }
}

function refresh() {
  const data = generateMarketData(currentMarket);
  updateChart(data);
  updateStats(data);
  updateTimeLine(currentMarket);
}

function switchMarket(market) {
  currentMarket = market;
  document.querySelectorAll('.market-tabs .tab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.market === market);
  });
  refresh();
}

function startAutoRefresh() {
  if (refreshTimer) clearInterval(refreshTimer);
  refresh();
  refreshTimer = setInterval(refresh, 3000);
}

function showToast(msg) {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}

document.addEventListener('DOMContentLoaded', () => {
  initChart('main-chart');
  initTimeLine();

  document.querySelectorAll('.market-tabs .tab').forEach(btn => {
    btn.addEventListener('click', () => switchMarket(btn.dataset.market));
  });

  const copyBtn = document.getElementById('copy-link');
  if (copyBtn) {
    copyBtn.addEventListener('click', () => {
      const url = window.location.href;
      navigator.clipboard.writeText(url).then(() => showToast('链接已复制到剪贴板'));
    });
  }

  startAutoRefresh();
});
