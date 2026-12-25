// 用现有素材和转录记录重建便于改字的 SVG 母版。成图 PNG 保持独立。
import { readFileSync, writeFileSync } from 'node:fs';
const root = '../../', base = import.meta.url;
const iconDir = '06-视觉编码/02-图形符号与统计图形/';
const tables = '04-基础数据集构建/01-规范化数据表/';
const own = '03-数据搜集/03-自建数据集/';
const file = p => new URL(root+p,base);
const text = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const embed = process.argv.includes('--embed');
const img = p => embed?'data:image/png;base64,'+readFileSync(file(p)).toString('base64'):root+p;
function csv(p) {
  const [keys,...lines] = readFileSync(file(p),'utf8').replace(/^\uFEFF/,'').trim().split(/\r?\n/).map(row=>
    (row+',').match(/("(?:[^"]|"")*"|[^,]*),/g).map(v=>v.slice(0,-1).replace(/^"|"$/g,'').replace(/""/g,'"')));
  return lines.map(line=>Object.fromEntries(keys.map((k,i)=>[k,line[i]])));
}
const indexed = (p,k) => Object.fromEntries(csv(p).map(r=>[r[k],r]));
const data = indexed(tables+'基础数据集.csv','cheese_id');
const art = indexed(tables+'图像引用.csv','art_id');
const copy = indexed(own+'图鉴文案转录.csv','record_id');
const positions = csv(own+'版面位置.csv');
const bottles = csv(iconDir+'奶瓶分量.csv');
const ink='#4b3023',red='#ae431d',leaf='#4d6c57',gold='#df870e';
let out=[];
const put=s=>out.push(s);
function label(x,y,s,size,fill=ink,weight=400,anchor='middle',latin=false){
  put(`<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}"${latin?' font-family="Georgia,serif"':''}>${text(s)}</text>`);
}
put(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="3400" height="5440" viewBox="0 0 3400 5440" font-family="Microsoft YaHei, Noto Sans CJK SC, sans-serif">
<title>奶酪的秘密 · 可编辑复排稿</title>
<desc>八种奶酪的风味、口感和熟成条件，左下按每公斤估计用奶量升序比较。</desc>
<defs>
<pattern id="paper" width="880" height="720" patternUnits="userSpaceOnUse"><rect width="880" height="720" fill="#ffcf60"/>
<g fill="#efaa31" stroke="#ffe5a5" stroke-width="6"><circle cx="64" cy="60" r="116"/><circle cx="375" cy="4" r="154"/><circle cx="739" cy="123" r="60"/><circle cx="68" cy="425" r="46"/><circle cx="670" cy="579" r="152"/><circle cx="327" cy="485" r="95"/><circle cx="844" cy="355" r="79"/></g></pattern>
<image id="board" xlink:href="${img(art.CHE.asset_path)}" width="1024" height="1536"/>
<path id="bottle" d="M11 0H35V7H32V19Q46 27 46 36V68Q46 72 42 72H4Q0 72 0 68V36Q0 27 14 19V7H11Z"/>
<clipPath id="bottleClip"><use xlink:href="#bottle"/></clipPath>
<clipPath id="sheet"><rect x="140" y="140" width="3120" height="5160"/></clipPath>

</defs>
<rect width="3400" height="5440" fill="url(#paper)"/>
<rect x="140" y="140" width="3120" height="5160" fill="#fffefa"/>
<circle cx="1700" cy="2490" r="746" fill="#faefd7"/>
<image x="620" y="93" width="2160" height="720" xlink:href="${img(art.TITLE.asset_path)}"/>
<g clip-path="url(#sheet)"><image x="1060" y="2306" width="1280" height="3201" xlink:href="${img(art.WHEEL.asset_path)}"/></g>`);
for(const a of positions){
  const id=a.cheese_id, item=data[id], box=art[item.art_id], x=+a.label_center_x, y=+a.label_baseline_y;
  const content=k=>copy[id+'-'+k].content;
  put('<g id="cheese-'+id+'">');
  if(id==='MAN'){
    const advances=[130,74,87,67,85,73,80,77];
    let start=-advances.reduce((a,b)=>a+b,0)/2;
    [...item.display_name].forEach((c,i)=>{
      const dx=start+advances[i]/2;
      put(`<g transform="translate(${x+dx} ${y+dx*dx/1380}) rotate(${Math.atan(dx/690)*180/Math.PI})">`);
      label(0,0,c,+a.latin_size,red,700,'middle',true);put('</g>');
      start+=advances[i];
    });
  }else{
    const w=+a.image_width, h=w*box.height_px/box.width_px;
    put(`<g transform="translate(${a.image_center_x} ${a.image_anchor_y}) rotate(${a.rotation_rad*180/Math.PI})">
<svg x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" viewBox="${box.x_px} ${box.y_px} ${box.width_px} ${box.height_px}" overflow="hidden"><use xlink:href="#board"/></svg></g>`);
    label(x,y,item.display_name,a.latin_size,red,700,'middle',true);
  }
  const metaY=y+(id==='MAN'?145:76);
  label(x,metaY,item.display_zh+' · '+item.place_label+' / '+content('M'),41,ink,700);
  let top=metaY+(id==='MAN'?76:82);
  const left=x-a.body_width/2, font=+a.body_size;
  for(const [key,prefix,color] of [['F','• 风味',red],['T','• 口感',leaf]]){
    label(left,top,prefix,font,color,700,'start');
    const str=content(key), max=Math.floor((a.body_width-108)/font);
    let parts=[str];
    if(str.length>max+1){
      const cut=str.lastIndexOf('，',max-1)+1 || max;
      parts=[str.slice(0,cut),str.slice(cut)];
    }
    for(const line of parts){label(left+132,top,line,Math.min(font,Math.floor((a.body_width-112)/line.length)),ink,400,'start');top+=font+15;}
    top+=9;
  }
  const clockX=left+19;
  put(`<path d="M ${clockX} ${top-28} v13 l9 4" fill="none" stroke="${gold}" stroke-width="4"/><circle cx="${clockX}" cy="${top-15}" r="16" fill="none" stroke="${gold}" stroke-width="4"/>`);
  label(left+51,top,content('A'),35,'#76523b',500,'start');
  put('</g>');
}
put('<g id="milk-comparison">');
label(284,3765,'每公斤成品奶酪的用奶量',77,ink,700,'start');
label(1185,3765,'(kg)',57,ink,700,'start',true);
function bottle(x,y,min=1,max=1){
  put(`<g transform="translate(${x} ${y})"><use xlink:href="#bottle" fill="#e8d5b9"/><g clip-path="url(#bottleClip)"><rect y="${72*(1-max)}" width="46" height="${72*max}" fill="#f79851"/><rect y="${72*(1-min)}" width="46" height="${72*min}" fill="#b84529"/></g></g>`);
}
for(const line of bottles){
  const y=3837+(line.row_order-1)*100;
  label(633,y+54,data[line.cheese_id].chart_zh,41,ink,700,'end');
  let x=686;
  for(let i=0;i<line.full_bottles;i++){bottle(x,y);x+=77;}
  if(+line.last_fill_max>0){bottle(x,y,+line.last_fill_min,+line.last_fill_max);x+=77;}
  label(x+9,y+57,'≈'+line.kg_low+(line.kg_high?'–'+line.kg_high:''),49,red,700,'start',true);
}
bottle(290,4680);
label(365,4734,'每满瓶代表 2.5 kg 原料乳',41,ink,700,'start');
['用奶量为估算值，体积按 1 L ≈ 1.03 kg 折算。','奶种、含水量及称重时的熟成程度因来源而异。','切达采用英国同类统计值，曼彻格取自乳坊实例。','罗克福按整轮重量折算，橙色部分表示估算区间。','','资料来源　各产区奶酪协会、欧盟地理标志规范、','英国 Defra、fi-compass 及 Fuente Lázaro 乳坊'].forEach((s,i)=>label(290,4810+i*54,s,35,'#76523b',400,'start'));
put('</g></svg>');
writeFileSync(new URL(embed?'奶酪的秘密-内嵌复排.svg':'奶酪的秘密-可编辑复排.svg',base),out.join('\n')+'\n');
