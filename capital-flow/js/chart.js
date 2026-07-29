/**
 * ECharts visualization for capital flow
 */
let chartInstance = null;

function initChart(domId) {
  const dom = document.getElementById(domId);
  if (!dom) return null;
  chartInstance = echarts.init(dom, 'dark', { renderer: 'canvas' });
  return chartInstance;
}

function getSankeyOption(sankeyData, market) {
  const isAshare = market === 'a-share';
  const leftLabel = isAshare ? '资金流出板块（绿色）' : '资金流出板块（绿色）';
  const rightLabel = isAshare ? '资金流入方向（红色）' : '资金流入方向（红色）';

  return {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      triggerOn: 'mousemove',
      backgroundColor: 'rgba(20,22,28,0.95)',
      borderColor: '#2a2e38',
      textStyle: { color: '#e0e0e0', fontSize: 12 },
      formatter: function (params) {
        if (params.dataType === 'edge') {
          return `${params.data.source} → ${params.data.target}<br/>流动: <b>${params.data.value}亿</b>`;
        }
        return `${params.name}<br/>金额: <b>${params.value}亿</b>`;
      }
    },
    series: [
      {
        type: 'sankey',
        layout: 'none',
        emphasis: { focus: 'adjacency' },
        data: sankeyData.nodes,
        links: sankeyData.links,
        top: 44,
        bottom: 20,
        left: 10,
        right: 160,
        nodeWidth: 14,
        nodeGap: 12,
        layoutIterations: 32,
        lineStyle: {
          color: 'source',
          curveness: 0.5,
          opacity: 0.25
        },
        itemStyle: {
          borderWidth: 0
        },
        label: {
          color: '#e0e0e0',
          fontSize: 12,
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          formatter: function (params) {
            const rawName = params.name.replace('（出）', '').replace('（入）', '');
            const val = params.value;
            return `{name|${rawName}}  {val|${val}亿}`;
          },
          rich: {
            name: { fontSize: 12, color: '#e0e0e0', fontWeight: 500 },
            val: { fontSize: 12, color: '#9ca3af', fontWeight: 400 }
          }
        },
        select: { itemStyle: { borderWidth: 0 } }
      }
    ],
    graphic: [
      {
        type: 'text',
        left: '2%',
        top: 10,
        style: {
          text: leftLabel,
          fill: '#e0e0e0',
          font: 'bold 13px sans-serif'
        }
      },
      {
        type: 'text',
        right: '2%',
        top: 10,
        style: {
          text: rightLabel,
          fill: '#e0e0e0',
          font: 'bold 13px sans-serif'
        }
      }
    ]
  };
}

function updateChart(marketData) {
  if (!chartInstance) return;
  const sankey = buildSankeyData(marketData);
  const option = getSankeyOption(sankey, marketData.market);
  chartInstance.setOption(option, true);
}

function resizeChart() {
  if (chartInstance) chartInstance.resize();
}

window.addEventListener('resize', resizeChart);
