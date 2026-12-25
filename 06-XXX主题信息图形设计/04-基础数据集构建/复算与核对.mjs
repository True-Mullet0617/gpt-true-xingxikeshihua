// 在任意工作目录执行 node 复算与核对.mjs。默认只读，--csv 输出图符用量。
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

function read(file) {
  const text = readFileSync(new URL(file, import.meta.url), 'utf8').replace(/^\uFEFF/, '').trimEnd();
  const [columns, ...rows] = [...text.matchAll(/((?:[^"\r\n]|"(?:[^"]|"")*")+)(?:\r?\n|$)/g)]
    .map(([, line]) => (line + ',').match(/("(?:[^"]|"")*"|[^,]*),/g)
      .map(field => field.slice(0,-1).replace(/^"|"$/g, '').replace(/""/g,'"')));
  assert.equal(columns.length, new Set(columns).size, file);
  return rows.map(row => {
    assert.equal(row.length, columns.length, file);
    return Object.fromEntries(columns.map((name, i) => [name, row[i]]));
  });
}
const load = name => read('01-规范化数据表/' + name + '.csv');
const sources = read('../03-数据搜集/来源索引.csv');
const keys = new Set(sources.map(r => r.source_id));
assert.equal(keys.size, sources.length);
const index = load('基础数据集');
const ids = index.map(r=>r.cheese_id);
assert.equal(new Set(ids).size, 8);
assert.equal(ids.length, 8);
assert.deepEqual(index.map(r=>r.sort_key), index.map(r=>r.sort_key).sort());
const data = load('L1-用奶原始记录');
const derived = load('L2-派生比较');
const ages = load('L1-熟成门槛');
const taste = load('感官描述');
const publicTable = read('../03-数据搜集/01-公共数据集/Defra-2023-12-表4.1节选.csv');
const refs = read('../03-数据搜集/02-文本文献/用奶量摘录.csv');
const copy = read('../03-数据搜集/03-自建数据集/图鉴文案转录.csv');
const chart = read('../03-数据搜集/03-自建数据集/奶瓶图转录.csv');
const raw = read('../06-视觉编码/02-图形符号与统计图形/cheese-rawgraphs.csv');
const species = load('奶源物种').map(r=>r.milk_species_id);
const groups = load('L1-工艺组').map(r=>r.process_group_id);
const products = load('L1-奶酪');
for(const r of products) assert(groups.includes(r.process_group_id));
for(const r of load('L1-奶源关系')) assert(species.includes(r.milk_species_id));
for(const group of [index,data,ages,derived,taste,chart,copy,products,load('工艺步骤'),load('补充熟成条件'),read('02-数据字典与溯源/L1-溯源关系.csv'),refs,publicTable]) {
  for (const r of group) {
    if (r.cheese_id) assert(ids.includes(r.cheese_id), r.cheese_id);
    if (r.source_id) assert(keys.has(r.source_id), r.source_id);
  }
}
for(const list of [chart,derived,data,products,raw]) assert.equal(list.length,8);
function single(rows, test) {
  const hits = rows.filter(test);
  assert.equal(hits.length,1,JSON.stringify(hits));
  return hits[0];
}
const one = x => Math.round(x*10)/10;
let previous = 0;
const output = ['cheese_id,row_order,kg_low,kg_high,full_bottles,last_fill_min,last_fill_max'];
for(const [i,line] of chart.entries()) {
  const id = line.cheese_id;
  const match = r => r.cheese_id === id;
  assert.equal(+line.row_order, i+1);
  const base = single(data,match);
  const tool = single(raw,r=>r.id===id);
  const result = single(derived,match);
  const name = single(index,match);
  single(products,match);
  for(const what of ['flavour','texture']) {
    const t = single(taste,r=>match(r)&&r.sense_type===what);
    assert.equal(t.description, single(copy,r=>r.record_id===t.record_id).content);
  }
  single(load('图像引用'),r=>r.art_id===name.art_id);
  if(id==='CHE') {
    assert.equal(base.milk_input_value,single(publicTable,r=>r.product==='Cheddar').conversion_factor);
  } else {
    const ref = single(refs,r=>r.source_id===base.source_id);
    assert.deepEqual([ref.input_value,ref.input_unit,ref.output_min,ref.output_max],
      [base.milk_input_value,base.milk_input_unit,base.cheese_mass_kg||base.mass_min_kg,base.cheese_mass_kg||base.mass_max_kg]);
  }
  assert(['L','kg'].includes(base.milk_input_unit));
  const input = +base.milk_input_value * (base.milk_input_unit==='L'?1.03:1);
  const minMass = +(base.cheese_mass_kg || base.mass_min_kg);
  const maxMass = +(base.cheese_mass_kg || base.mass_max_kg);
  assert(minMass>0 && maxMass>=minMass && input>0,id);
  const lo = one(input/maxMass), hi = one(input/minMass);
  const mid = one(input/((minMass+maxMass)/2));
  assert(lo>=previous,id);
  previous = hi;
  assert.equal(lo,+line.display_low,id);
  assert.equal(hi,+(line.display_high||line.display_low),id);
  assert.equal(mid,+tool.milk_kg_chart,id);
  assert.equal(mid,+result.milk_kg_per_kg,id);
  for(const r of [result,tool]) {
    assert.equal(r.milk_kg_low, lo===hi?'':String(lo));
    assert.equal(r.milk_kg_high, lo===hi?'':String(hi));
  }
  const days = ages.filter(match).map(r=>r.rule==='fresh'?0:Math.round(+r.threshold_value*(r.threshold_unit==='month'?30.44:1))).sort((a,b)=>a-b);
  assert.equal(days[0],+tool.maturation_days_chart,id);
  assert.equal(days[0],+result.ageing_plot_days,id);
  assert.equal(String(days[1]??''), result.ageing_alt_plot_days,id);
  assert.equal(+tool.case_weight,1);
  const full = Math.floor(lo/2.5);
  assert.equal(full,Math.floor(hi/2.5),'跨过整瓶时请改用分瓶区间');
  output.push([id,i+1,lo.toFixed(1),hi===lo?'':hi.toFixed(1),full,(lo/2.5-full).toFixed(2),(hi/2.5-full).toFixed(2)].join(','));
}
assert.equal(new Set(chart.map(r=>r.cheese_id)).size,8);
console.log(process.argv.includes('--csv')?output.join('\n'):'已核对 8 条产品、16 条感官文案、用奶量、熟成时间、图符顺序和 RAWGraphs 对照值。');
