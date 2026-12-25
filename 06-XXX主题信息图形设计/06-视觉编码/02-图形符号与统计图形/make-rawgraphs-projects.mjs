import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const dataset = new URL('cheese-rawgraphs.csv', import.meta.url);
const output = new URL('RAWGraphs/', import.meta.url);
const csv = readFileSync(dataset, 'utf8').replace(/^\uFEFF/, '');
const csvRows = [...csv.trim().matchAll(/((?:[^"\r\n]|"(?:[^"]|"")*")+)(?:\r?\n|$)/g)]
  .map(([_, line]) => (line + ',').match(/("(?:[^"]|"")*"|[^,]*),/g)
    .map(field => field.slice(0, -1).replace(/^"|"$/g, '').replace(/""/g, '"')));
const [columns, ...rows] = csvRows;
const numeric = new Set([
  'maturation_days_chart', 'milk_kg_chart', 'milk_kg_low',
  'milk_kg_high', 'density_kg_per_l', 'case_weight',
]);
const dataTypes = Object.fromEntries(columns.map(column => [
  column, { type: numeric.has(column) ? 'number' : 'string' },
]));
if (!rows.length || rows.some(row => row.length !== columns.length)) {
  throw new Error('Check the cheese CSV header and row lengths.');
}

const base = {
  version: '1.2',
  userInput: csv,
  userInputFormat: 'csv',
  dataSource: { type: 'file', name: 'cheese-rawgraphs.csv' },
  rawData: rows,
  parseError: null,
  parseOptions: {
    separator: ',', thousandsSeparator: ',', decimalsSeparator: '.',
    locale: 'en-US', unstackedData: null, unstackedColumns: null,
  },
  dataTypes,
};

function axis(value, aggregation) {
  const mapped = Array.isArray(value) ? value : [value];
  return {
    value: mapped,
    ids: mapped.map(column => 'mapping-' + column),
    isValid: true,
    mappedType: dataTypes[mapped[0]].type,
    ...(aggregation && { config: { aggregation: [aggregation] } }),
  };
}
const background = '#faf4e8';
const palette = { scaleType: 'ordinal', interpolator: 'interpolateSpectral' };
const flow = {
  chart: 'rawgraphs.alluvialdiagram',
  mapping: {
    steps: axis(['milk_group', 'process_group', 'chart_cheese']),
    size: axis('case_weight', 'sum'),
  },
  visualOptions: {
    width: 1080, height: 365, background,
    marginTop: 22, marginRight: 230, marginBottom: 4, marginLeft: 9,
    nodesWidth: 8, nodesPadding: 15, linksOpacity: 0.55, linksBlendMode: 'normal',
    sortNodesBy: 'auto', verticalAlignment: 'Center', showValues: false, colorScale: palette,
  },
};

function bars(metric, color) {
  return {
    chart: 'rawgraphs.barchart',
    mapping: {
      bars: axis('chart_cheese'), size: axis(metric, 'sum'),
      color: axis('milk_group', 'csvDistinct'),
    },
    visualOptions: {
      width: 488, height: 334, background,
      marginTop: 8, marginRight: 8, marginBottom: 24, marginLeft: 164,
      barsOrientation: 'horizontal', sortBarsBy: 'original', padding: 17,
      useSameScale: true, columnsNumber: 0, sortSeriesBy: 'totalDescending',
      showLegend: false, legendWidth: 200, showSeriesLabels: false,
      repeatAxesLabels: false, showGrid: false, colorScale: color ?? palette,
    },
  };
}

mkdirSync(output, { recursive: true });
for (const [name, chart] of Object.entries({
  '01-alluvial': flow,
  '02-milk-usage': bars('milk_kg_chart'),
  '03-maturation': bars('maturation_days_chart'),
})) {
  writeFileSync(new URL(name + '.rawgraphs', output), JSON.stringify({ ...base, ...chart }, null, 2));
}
