// 将同目录的十个分卷依次拼接，还原上一级的高清原版。不覆盖已有文件。
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const base = import.meta.url;
const output = new URL('../奶酪的秘密.png',base);
const digest = buf=>createHash('sha256').update(buf).digest('hex');
const expected = '7bff58127c563a923b66351a33042d3573a3e67c505c3bf45deb0a9b10fe8c76';
const list = [
  [
    "奶酪的秘密.png.001",
    3000000,
    "ec57b729d2df937b5b1081323be676d5b32599a93b6260fbc333b92846099454"
  ],
  [
    "奶酪的秘密.png.002",
    3000000,
    "68c3f706a67d0d715a129b85e32127e04fc5cea97221e92243bddba283715660"
  ],
  [
    "奶酪的秘密.png.003",
    3000000,
    "6ae6256af238890c004013c551d5bbe219b648dbf0126c91cccff4cc7299278a"
  ],
  [
    "奶酪的秘密.png.004",
    3000000,
    "8277e9fcbc3e294e14683c0d33c58dd00be136ac203590efc58a05e035c5b167"
  ],
  [
    "奶酪的秘密.png.005",
    3000000,
    "11001f10e10a0f73ff1d89766fd899653047f098142b829e13c3c9e1b4539e26"
  ],
  [
    "奶酪的秘密.png.006",
    3000000,
    "a122ca7796223dbccfa0a3791b7ec6f81333f83e5176c7bc9d3f570b4c993928"
  ],
  [
    "奶酪的秘密.png.007",
    3000000,
    "347d9b7f54e11dcbef774dd968a16a1d96221c02eac97dcf37be65bb27d24be9"
  ],
  [
    "奶酪的秘密.png.008",
    3000000,
    "cff04243ed44e17939a5a23462f9fff1a4c41d5659fb746adb710ef79a9c101d"
  ],
  [
    "奶酪的秘密.png.009",
    3000000,
    "e9b66c84f5cd5b854eb0cbb9616791cc5a6b354380e5e296e2c81ae46e78422f"
  ],
  [
    "奶酪的秘密.png.010",
    1104089,
    "a7552cdf91d44b6f208d39ce41058414a1c36d4031540c6242078b09fcc3aa81"
  ]
];
const png=Buffer.concat(list.map(([file,bytes,hash])=>{
  const part=readFileSync(new URL(file,base));
  if(part.length!==bytes||digest(part)!==hash)throw Error('文件缺失或内容不符 '+file);
  return part;
}));
if(digest(png)!==expected)throw Error('原图校验失败');
if(!existsSync(output)) writeFileSync(output,png,{flag:'wx'});
if(digest(readFileSync(output))!==expected)throw Error('已有同名文件与原图不同，已保留该文件');
console.log('原图与十个分卷核对一致，文件大小 '+png.length+' 字节。');
