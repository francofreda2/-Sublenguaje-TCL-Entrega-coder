// ============================================
// DASHBOARD DE MONITOREO DE PAGOS
// Business Charts para Grafana
// ============================================

const panelContext = typeof context !== "undefined" ? context : {};

// Datos parametrizados para reducir código duplicado.
const metricCards = [
  { label: "Total Tx", value: "5.905", color: "#ffffff" },
  { label: "Aprobadas", value: "5.374", color: "#00d9a5" },
  { label: "Denegadas", value: "531", color: "#ff3366" },
  { label: "P95", value: "797 ms", color: "#ffffff" },
];

const healthSummary = [
  { label: "Disponibilidad", value: "99.756%" },
  { label: "Reversos", value: "10" },
];

const quadrantData = [
  { label: "Riesgo adq.", percent: 0.248, count: 132, color: "#4dd4ac" },
  { label: "Riesgo em.", percent: 0.193, count: 102, color: "#00d9a5" },
  { label: "Ope. em.", percent: 0.339, count: 180, color: "#ff3366" },
  { label: "Ope. adq.", percent: 0.219, count: 116, color: "#5b7a9f" },
];

const brands = [
  {
    name: "Visa",
    summary: "36.7% share · 93.1% OK · P95 764 ms",
  },
  {
    name: "Mastercard",
    summary: "30% share · 97% OK · P95 331 ms",
  },
  {
    name: "Amex",
    summary: "19.1% share · 95.3% OK · P95 612 ms",
  },
  {
    name: "Cabal",
    summary: "28.4% share · 95% OK · P95 586 ms",
  },
  {
    name: "UPI",
    summary: "14.5% share · 99% OK · P95 868 ms",
  },
];

// Layout vertical uniforme para evitar elementos superpuestos.
const layout = {
  paddingLeft: 40,
  paddingRight: 40,
  headerTop: 20,
  badgeTop: 60,
  metricsTop: 130,
  summaryTop: 220,
  quadrantTop: 260,
  brandTop: 330,
  chartTitleTop: 420,
  chartTop: 450,
};

const quadrantBar = {
  width: 420,
  height: 26,
  gap: 16,
};

const brandCard = {
  width: 160,
  height: 58,
  gap: 12,
};

const graphicElements = [];

// Header badge.
graphicElements.push(
  {
    type: "circle",
    left: layout.paddingLeft,
    top: layout.badgeTop,
    shape: { r: 24 },
    style: { fill: "#3b82f6" },
    z: 10,
  },
  {
    type: "text",
    left: layout.paddingLeft,
    top: layout.badgeTop,
    style: {
      text: "#24",
      fill: "#ffffff",
      font: "bold 16px sans-serif",
      textAlign: "center",
      textVerticalAlign: "middle",
    },
    z: 11,
  },
);

// Acceptance rate highlight.
graphicElements.push(
  {
    type: "text",
    right: layout.paddingRight,
    top: layout.badgeTop - 20,
    style: {
      text: "91%",
      fill: "#00d9a5",
      font: "bold 56px sans-serif",
      textAlign: "right",
    },
  },
  {
    type: "text",
    right: layout.paddingRight,
    top: layout.badgeTop + 30,
    style: {
      text: "Tasa de aceptación",
      fill: "#8b93a7",
      font: "14px sans-serif",
      textAlign: "right",
    },
  },
);

// Metric cards row.
metricCards.forEach((card, index) => {
  const cardLeft = layout.paddingLeft + index * (200);
  graphicElements.push(
    {
      type: "rect",
      left: cardLeft,
      top: layout.metricsTop,
      shape: { width: 190, height: 80, r: 10 },
      style: { fill: "#151b2e", stroke: "#1e293b", lineWidth: 1 },
    },
    {
      type: "text",
      left: cardLeft + 12,
      top: layout.metricsTop + 18,
      style: {
        text: card.label,
        fill: "#8b93a7",
        font: "12px sans-serif",
      },
    },
    {
      type: "text",
      left: cardLeft + 12,
      top: layout.metricsTop + 45,
      style: {
        text: card.value,
        fill: card.color,
        font: "bold 26px sans-serif",
      },
    },
  );
});

// Health summary (disponibilidad / reversos).
healthSummary.forEach((item, index) => {
  graphicElements.push({
    type: "text",
    left: layout.paddingLeft + index * 220,
    top: layout.summaryTop,
    style: {
      text: `${item.label} ${item.value}`,
      fill: "#ffffff",
      font: "13px sans-serif",
    },
  });
});

// Quadrant title.
graphicElements.push({
  type: "text",
  left: layout.paddingLeft + 420,
  top: layout.summaryTop,
  style: {
    text: "Cuadrantes de rechazo (Tx y % sobre 531 denegadas)",
    fill: "#ffffff",
    font: "bold 12px sans-serif",
  },
});

const quadrantBarLeft = layout.paddingLeft + 420;
const quadrantBarTop = layout.quadrantTop;

// Barra contenedora.
graphicElements.push({
  type: "rect",
  left: quadrantBarLeft,
  top: quadrantBarTop,
  shape: { width: quadrantBar.width, height: quadrantBar.height, r: 6 },
  style: { fill: "#151b2e", stroke: "#1e293b" },
});

let accumulatedPercent = 0;
quadrantData.forEach((quadrant, index) => {
  const segmentWidth = quadrantBar.width * quadrant.percent;
  const segmentLeft = quadrantBarLeft + quadrantBar.width * accumulatedPercent;

  graphicElements.push({
    type: "rect",
    left: segmentLeft,
    top: quadrantBarTop,
    shape: { width: segmentWidth, height: quadrantBar.height },
    style: { fill: quadrant.color },
  });

  // Línea separadora por cantidad (excepto para el primer segmento).
  if (index > 0) {
    const boundaryLeft = Math.round(segmentLeft) + 0.5; // evita blur en retina.
    graphicElements.push({
      type: "line",
      left: boundaryLeft,
      top: quadrantBarTop,
      shape: { x1: 0, y1: 0, x2: 0, y2: quadrantBar.height },
      style: {
        stroke: "#0b0e1a",
        lineWidth: 1,
        opacity: 0.9,
      },
    });

    graphicElements.push({
      type: "text",
      left: boundaryLeft - 2,
      top: quadrantBarTop - 16,
      style: {
        text: `${quadrantData[index - 1].count} tx`,
        fill: "#8b93a7",
        font: "10px sans-serif",
        textAlign: "right",
      },
    });
  }

  accumulatedPercent += quadrant.percent;

  // Último segmento muestra el total de su propio conteo.
  if (index === quadrantData.length - 1) {
    const boundaryLeft = quadrantBarLeft + quadrantBar.width;
    graphicElements.push({
      type: "text",
      left: boundaryLeft,
      top: quadrantBarTop - 16,
      style: {
        text: `${quadrant.count} tx`,
        fill: "#8b93a7",
        font: "10px sans-serif",
        textAlign: "right",
      },
    });
  }
});

// Leyendas de cuadrantes en dos columnas.
const legendColumnWidth = 210;
quadrantData.forEach((quadrant, index) => {
  const column = index % 2;
  const row = Math.floor(index / 2);
  graphicElements.push(
    {
      type: "circle",
      left: quadrantBarLeft + column * legendColumnWidth,
      top: quadrantBarTop + quadrantBar.height + 22 + row * 22,
      shape: { r: 5 },
      style: { fill: quadrant.color },
    },
    {
      type: "text",
      left: quadrantBarLeft + column * legendColumnWidth + 14,
      top: quadrantBarTop + quadrantBar.height + 22 + row * 22,
      style: {
        text: `${quadrant.label} ${(quadrant.percent * 100).toFixed(1)}% · ${quadrant.count} tx`,
        fill: "#8b93a7",
        font: "11px sans-serif",
        textVerticalAlign: "middle",
      },
    },
  );
});

// Marcas principales.
graphicElements.push({
  type: "text",
  left: layout.paddingLeft,
  top: layout.brandTop - 24,
  style: {
    text: "Marcas principales",
    fill: "#ffffff",
    font: "bold 13px sans-serif",
  },
});

brands.forEach((brand, index) => {
  const cardLeft = layout.paddingLeft + index * (brandCard.width + brandCard.gap);
  graphicElements.push(
    {
      type: "rect",
      left: cardLeft,
      top: layout.brandTop,
      shape: { width: brandCard.width, height: brandCard.height, r: 8 },
      style: { fill: "#151b2e", stroke: "#1e293b", lineWidth: 1 },
    },
    {
      type: "text",
      left: cardLeft + 12,
      top: layout.brandTop + 18,
      style: {
        text: brand.name,
        fill: "#ffffff",
        font: "bold 13px sans-serif",
      },
    },
    {
      type: "text",
      left: cardLeft + 12,
      top: layout.brandTop + 36,
      style: {
        text: brand.summary,
        fill: "#8b93a7",
        font: "10px sans-serif",
      },
    },
  );
});

// Sección TAA.
graphicElements.push({
  type: "text",
  left: layout.paddingLeft,
  top: layout.chartTitleTop,
  style: {
    text: "TAA",
    fill: "#ffffff",
    font: "12px sans-serif",
  },
});

const options = {
  ...(function () {
    if (!panelContext || !panelContext.panel || !panelContext.panel.data) {
      return { title: { text: "Esperando datos..." } };
    }
    return {};
  })(),
  backgroundColor: "#0b0e1a",
  title: {
    text: "FastFood Express",
    subtext: "Combustible - Mendoza",
    left: layout.paddingLeft,
    top: layout.headerTop,
    textStyle: {
      color: "#ffffff",
      fontSize: 24,
      fontWeight: "bold",
    },
    subtextStyle: {
      color: "#8b93a7",
      fontSize: 14,
    },
  },
  grid: {
    left: layout.paddingLeft,
    right: layout.paddingRight,
    top: layout.chartTop,
    bottom: 32,
    containLabel: true,
  },
  tooltip: {
    trigger: "axis",
    backgroundColor: "#151b2e",
    borderColor: "#1e293b",
    textStyle: {
      color: "#ffffff",
    },
  },
  xAxis: {
    type: "category",
    data: ["6h", "5h", "4h", "3h", "2h", "1h", "0h"],
    axisLine: {
      lineStyle: { color: "#1e293b" },
    },
    axisLabel: {
      color: "#8b93a7",
    },
  },
  yAxis: {
    type: "value",
    min: 88,
    max: 94,
    axisLine: {
      lineStyle: { color: "#1e293b" },
    },
    axisLabel: {
      color: "#8b93a7",
      formatter: "{value}%",
    },
    splitLine: {
      lineStyle: { color: "#1e293b", opacity: 0.3 },
    },
  },
  graphic: graphicElements,
  series: [
    {
      type: "line",
      data: [90, 89.5, 90.5, 91, 91.5, 91.2, 91],
      smooth: true,
      lineStyle: {
        color: "#00d9a5",
        width: 3,
      },
      areaStyle: {
        color: {
          type: "linear",
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            { offset: 0, color: "rgba(0, 217, 165, 0.3)" },
            { offset: 1, color: "rgba(0, 217, 165, 0)" },
          ],
        },
      },
      symbol: "circle",
      symbolSize: 6,
      itemStyle: {
        color: "#00d9a5",
      },
    },
  ],
};

return options;
