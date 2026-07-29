/**
 * Capital Flow Data Layer
 * 数据结构按真实市场设计，便于替换为真实 API
 */

const MARKET_CONFIG = {
  'a-share': {
    name: 'A股',
    open: { h: 9, m: 30 },
    close: { h: 15, m: 0 },
    interval: 60,
    outSectors: [
      { name: '半导体', base: 200 },
      { name: '通信设备', base: 180 },
      { name: '元件', base: 120 },
      { name: '电力设备', base: 55 },
      { name: '消费电子', base: 50 },
      { name: '光学光电子', base: 40 },
      { name: '电子化学品', base: 28 },
      { name: '国防军工', base: 28 },
      { name: '机械设备', base: 22 },
      { name: '有色金属', base: 20 }
    ],
    inSectors: [
      { name: '银行', base: 15.27 },
      { name: '白酒', base: 12.00 },
      { name: '乘用车', base: 8.00 },
      { name: '软件开发', base: 8.00 },
      { name: '食品饮料', base: 6.00 },
      { name: '家用电器', base: 4.00 },
      { name: '传媒', base: 3.00 },
      { name: '公用事业', base: 3.00 },
      { name: '商贸零售', base: 3.00 },
      { name: '教育', base: 2.00 }
    ]
  },
  'us': {
    name: '美股',
    open: { h: 21, m: 30 },
    close: { h: 4, m: 0 },
    interval: 60,
    outSectors: [
      { name: '科技硬件', base: 45.2 },
      { name: '互联网', base: 38.5 },
      { name: '半导体', base: 32.1 },
      { name: '生物医药', base: 18.6 },
      { name: '新能源', base: 15.3 },
      { name: '金融', base: 12.8 },
      { name: '工业', base: 9.5 },
      { name: '原材料', base: 7.2 },
      { name: '公用事业', base: 5.8 },
      { name: '房地产', base: 4.1 }
    ],
    inSectors: [
      { name: '人工智能', base: 28.5 },
      { name: '云计算', base: 22.3 },
      { name: '消费电子', base: 18.7 },
      { name: '能源', base: 14.2 },
      { name: '汽车', base: 11.8 },
      { name: '通信', base: 9.4 },
      { name: '零售', base: 7.6 },
      { name: '媒体', base: 6.3 },
      { name: '食品饮料', base: 5.1 },
      { name: '运输', base: 3.9 }
    ]
  }
};

function formatBillion(val) {
  return val >= 100 ? val.toFixed(2) + '亿' : val.toFixed(2) + '亿';
}

function getCurrentBeijingTime() {
  const now = new Date();
  return new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Shanghai' }));
}

function getMinutesFromOpen(market) {
  const cfg = MARKET_CONFIG[market];
  const now = getCurrentBeijingTime();
  const open = new Date(now);
  open.setHours(cfg.open.h, cfg.open.m, 0, 0);
  const close = new Date(now);
  if (cfg.close.h < cfg.open.h) {
    close.setDate(close.getDate() + 1);
  }
  close.setHours(cfg.close.h, cfg.close.m, 0, 0);

  if (now < open) return 0;
  if (now > close) return (close - open) / 60000;
  return (now - open) / 60000;
}

function getTotalMinutes(market) {
  const cfg = MARKET_CONFIG[market];
  let closeH = cfg.close.h, closeM = cfg.close.m;
  let openH = cfg.open.h, openM = cfg.open.m;
  let mins = (closeH * 60 + closeM) - (openH * 60 + openM);
  if (mins < 0) mins += 24 * 60;
  return mins;
}

function randomFluctuate(base, intensity = 0.08) {
  const change = (Math.random() - 0.5) * 2 * intensity;
  return Math.max(base * 0.2, base * (1 + change));
}

function generateMarketData(market) {
  const cfg = MARKET_CONFIG[market];
  const elapsed = getMinutesFromOpen(market);
  const total = getTotalMinutes(market);
  const progress = Math.min(1, Math.max(0, elapsed / total));

  const outData = cfg.outSectors.map(s => ({
    name: s.name,
    value: +(randomFluctuate(s.base * progress) * (0.9 + Math.random() * 0.2)).toFixed(2)
  })).sort((a, b) => b.value - a.value);

  const inData = cfg.inSectors.map(s => ({
    name: s.name,
    value: +(randomFluctuate(s.base * progress) * (0.9 + Math.random() * 0.2)).toFixed(2)
  })).sort((a, b) => b.value - a.value);

  const totalOut = outData.reduce((sum, d) => sum + d.value, 0);
  const totalIn = inData.reduce((sum, d) => sum + d.value, 0);
  const marketExit = Math.max(0, +(totalOut - totalIn).toFixed(2));
  const totalVolume = +(totalOut + totalIn).toFixed(2);

  return {
    market,
    progress,
    elapsed,
    total,
    outData,
    inData,
    marketExit,
    totalVolume,
    upSectors: Math.floor(Math.random() * 15) + 45,
    downSectors: Math.floor(Math.random() * 15) + 35
  };
}

function buildSankeyData(data) {
  const nodes = [];
  const links = [];
  const outColor = '#22c55e';
  const inColor = '#ef4444';

  const maxNodes = 8;
  const outItems = data.outData.slice(0, maxNodes);
  const inItems = data.inData.slice(0, maxNodes);

  outItems.forEach((d, i) => {
    nodes.push({ name: d.name + '（出）', itemStyle: { color: outColor }, depth: 0, value: d.value });
  });
  inItems.forEach((d, i) => {
    nodes.push({ name: d.name + '（入）', itemStyle: { color: inColor }, depth: 2, value: d.value });
  });
  nodes.push({ name: '市场离场', itemStyle: { color: '#6b7280' }, depth: 1, value: data.marketExit });

  outItems.forEach((src, i) => {
    inItems.forEach((tgt, j) => {
      const weight = (src.value * tgt.value) / (data.totalVolume || 1);
      if (weight > 0.2) {
        links.push({
          source: src.name + '（出）',
          target: tgt.name + '（入）',
          value: +weight.toFixed(2),
          lineStyle: { color: 'target', opacity: 0.2 }
        });
      }
    });
    const exitWeight = src.value * (data.marketExit / (data.totalOut || 1)) * 0.4;
    if (exitWeight > 0.2) {
      links.push({
        source: src.name + '（出）',
        target: '市场离场',
        value: +exitWeight.toFixed(2),
        lineStyle: { color: '#6b7280', opacity: 0.15 }
      });
    }
  });

  return { nodes, links };
}
