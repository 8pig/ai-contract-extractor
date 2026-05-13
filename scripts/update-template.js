const fs = require('fs');
const path = require('path');
const PizZip = require('pizzip');

const templatePath = path.join(__dirname, '../templates/还款协议模板.docx');
const outputPath = path.join(__dirname, '../templates/还款协议模板_new.docx');

const content = fs.readFileSync(templatePath, 'binary');
const zip = new PizZip(content);

let docXml = zip.files['word/document.xml'].asText();

// 先打印原始内容看看
const textMatches = docXml.match(/<w:t[^>]*>([^<]+)<\/w:t>/g);
if (textMatches) {
  const text = textMatches.map(m => m.replace(/<[^>]+>/g, '')).join('');
  console.log('原始文本片段:');
  // 找出包含xxx的部分
  const xxxParts = text.match(/.{0,20}xxx.{0,20}/g);
  if (xxxParts) {
    xxxParts.forEach(p => console.log('  ', p));
  }
}

// 替换规则 - 需要根据实际XML结构调整
const replacements = [
  // 债权人（甲方）
  ['xxxx有限公司', '{{creditor_companyName}}'],
  ['xxxxxxx', '{{creditor_creditCode}}'],
  ['xxxxxxx', '{{creditor_address}}'],
  
  // 债务人（乙方）
  ['xxxx公司', '{{debtor_companyName}}'],
  ['xxxxxxx', '{{debtor_creditCode}}'],
  ['xxxxxxx', '{{debtor_address}}'],
  
  // 保证人
  ['xxx', '{{guarantor_name}}'],
  ['xxxxxx', '{{guarantor_idCard}}'],
  ['xxx年xxx月xx日', '{{guarantor_birthDate}}'],
  
  // 合同信息
  ['xxx年xxx月xxx日', '{{signDate}}'],
  ['xxx年xxx月xxx日', '{{notarizationDate}}'],
  ['xxxxxx', '{{debtor_idCard}}'],
  ['xxx年xxx月xx日', '{{debtor_birthDate}}'],
];

// 注意：由于xxx重复，需要按特定顺序替换
// 先替换长的模式，再替换短的
console.log('\n开始替换...');

for (const [search, replace] of replacements) {
  const count = (docXml.match(new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length;
  if (count > 0) {
    docXml = docXml.split(search).join(replace);
    console.log(`替换 "${search}" -> "${replace}" (${count}处)`);
  }
}

zip.file('word/document.xml', docXml);

const buf = zip.generate({
  type: 'nodebuffer',
  compression: 'DEFLATE'
});

fs.writeFileSync(outputPath, buf);
console.log('\n模板已更新:', outputPath);
