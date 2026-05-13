const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
const config = require('../config');
const { extractZip } = require('./zip-handler');
const { parsePdf } = require('./pdf-parser');
const { analyzeAllPdfs } = require('./ai-analyzer');
const { generateWord } = require('./word-generator');

async function main() {
  const { inputDir, outputDir } = config.paths;
  const results = [];

  // 创建带时间戳的输出文件夹
  const now = new Date();
  const timestamp = now.getFullYear().toString() +
    (now.getMonth() + 1).toString().padStart(2, '0') +
    now.getDate().toString().padStart(2, '0') +
    now.getHours().toString().padStart(2, '0') +
    now.getMinutes().toString().padStart(2, '0') +
    now.getSeconds().toString().padStart(2, '0');
  const currentOutputDir = path.join(outputDir, timestamp);

  if (!fs.existsSync(inputDir)) {
    fs.mkdirSync(inputDir, { recursive: true });
    console.log(`请将ZIP文件放入 ${inputDir} 目录`);
    return;
  }

  if (!fs.existsSync(currentOutputDir)) {
    fs.mkdirSync(currentOutputDir, { recursive: true });
  }

  const zipFiles = fs.readdirSync(inputDir).filter(f => f.endsWith('.zip'));

  if (zipFiles.length === 0) {
    console.log('未找到ZIP文件，请将ZIP包放入input目录');
    return;
  }

  for (const zipFile of zipFiles) {
    console.log(`\n处理: ${zipFile}`);
    const zipPath = path.join(inputDir, zipFile);
    const pdfFiles = await extractZip(zipPath);

    if (pdfFiles.length === 0) {
      console.log('ZIP中未找到PDF文件');
      results.push({ type: '-', file: zipFile, result: '失败：无PDF文件' });
      continue;
    }

    // 解析所有PDF并合并
    let allText = '';
    let pdfCount = 0;
    for (const pdfBuffer of pdfFiles) {
      try {
        const text = await parsePdf(pdfBuffer.buffer);
        allText += `\n\n========== ${pdfBuffer.name} ==========\n${text}`;
        pdfCount++;
        console.log(`解析PDF: ${pdfBuffer.name}`);
      } catch (err) {
        console.error(`解析 ${pdfBuffer.name} 失败:`, err.message);
      }
    }

    if (!allText) {
      console.log('所有PDF解析失败');
      results.push({ type: '-', file: zipFile, result: '失败：PDF解析失败' });
      continue;
    }

    // 一次性发给大模型分析
    console.log('\nAI分析中...');
    const result = await analyzeAllPdfs(allText);

    console.log('\n===== AI分析结果 =====');
    console.log(JSON.stringify(result, null, 2));
    console.log('=====================\n');

    console.log(`合同类型: ${result.contractType}`);
    console.log(`债务人: ${result.debtor?.companyName}`);
    console.log(`债权人: ${result.creditor?.companyName}`);

    // 生成Word
    const companyName = result.debtor?.companyName || '未知公司';
    const outputFileName = `企业-微业贷${companyName}-公证书.docx`;
    const outputPath = path.join(currentOutputDir, outputFileName);
    
    try {
      await generateWord(result, outputPath);
      console.log(`生成Word: ${outputPath}`);
      results.push({ 
        type: result.contractType, 
        file: outputFileName, 
        result: '成功' 
      });
    } catch (err) {
      console.error(`生成Word失败:`, err.message);
      results.push({ 
        type: result.contractType, 
        file: outputFileName, 
        result: `失败：${err.message}` 
      });
    }
  }


  console.log(`共处理 ${results.length} 个文件`);

  // 生成HTML报告
  const htmlContent = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>合同处理结果汇总</title>
  <style>
    body { font-family: 'Microsoft YaHei', sans-serif; margin: 40px; background: #f5f5f5; }
    .container { max-width: 1000px; margin: 0 auto; background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
    h1 { color: #333; text-align: center; margin-bottom: 30px; }
    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
    th, td { padding: 12px 15px; text-align: left; border-bottom: 1px solid #ddd; }
    th { background: #4CAF50; color: white; font-weight: bold; }
    tr:hover { background: #f5f5f5; }
    .success { color: #4CAF50; font-weight: bold; }
    .failed { color: #f44336; font-weight: bold; }
    .summary { margin-top: 20px; padding: 15px; background: #e8f5e9; border-radius: 5px; }
    .time { text-align: center; color: #666; margin-top: 20px; font-size: 14px; }
  </style>
</head>
<body>
  <div class="container">
    <h1>合同处理结果汇总</h1>
    <table>
      <thead>
        <tr>
          <th>序号</th>
          <th>合同类型</th>
          <th>文件名</th>
          <th>生成结果</th>
        </tr>
      </thead>
      <tbody>
        ${results.map((r, i) => `
        <tr>
          <td>${i + 1}</td>
          <td>${r.type}</td>
          <td>${r.file}</td>
          <td class="${r.result === '成功' ? 'success' : 'failed'}">${r.result}</td>
        </tr>`).join('')}
      </tbody>
    </table>
    <div class="summary">
      <strong>统计：</strong>共处理 ${results.length} 个文件，成功 ${results.filter(r => r.result === '成功').length} 个，失败 ${results.filter(r => r.result !== '成功').length} 个
    </div>
    <div class="time">生成时间：${new Date().toLocaleString('zh-CN')}</div>
  </div>
</body>
</html>`;

  const htmlPath = path.join(currentOutputDir, '处理结果汇总.html');
  fs.writeFileSync(htmlPath, htmlContent, 'utf-8');
  console.log(`\nHTML报告已生成: ${htmlPath}`);

  // 自动打开HTML报告
  exec(`start "" "${htmlPath}"`, (err) => {
    if (err) {
      console.error('打开HTML失败:', err.message);
    }
  });
}

main().catch(console.error).finally(() => {
  console.log('\n请检查证件是否过期');
  process.exit();
});
