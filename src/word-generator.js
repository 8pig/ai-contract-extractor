const fs = require('fs');
const path = require('path');
const PizZip = require('pizzip');
const Docxtemplater = require('docxtemplater');
const config = require('../config');

async function generateWord(data, outputPath) {
  const templatePath = path.join(config.paths.templateDir, `${data.contractType}.docx`);

  if (!fs.existsSync(templatePath)) {
    throw new Error(`模板不存在: ${templatePath}`);
  }

  const content = fs.readFileSync(templatePath, 'binary');
  const zip = new PizZip(content);
  const doc = new Docxtemplater(zip, {
    paragraphLoop: true,
    linebreaks: true,
    delimiters: {
      start: '{{',
      end: '}}'
    }
  });

  const templateData = {
    // 债务人信息
    debtor_companyName: data.debtor?.companyName || '',
    debtor_creditCode: data.debtor?.creditCode || '',
    debtor_address: data.debtor?.address || '',
    debtor_legalRepresentative: data.debtor?.legalRepresentative || '',
    debtor_gender: data.debtor?.gender || '',
    debtor_birthDate: data.debtor?.birthDate || '',
    debtor_idCard: data.debtor?.idCard || '',
    
    // 债权人信息
    creditor_companyName: data.creditor?.companyName || '',
    creditor_creditCode: data.creditor?.creditCode || '',
    creditor_address: data.creditor?.address || '',
    creditor_legalRepresentative: data.creditor?.legalRepresentative || '',
    
    // 保证人信息
    guarantor_name: data.guarantor?.name || '',
    guarantor_gender: data.guarantor?.gender || '',
    guarantor_birthDate: data.guarantor?.birthDate || '',
    guarantor_idCard: data.guarantor?.idCard || '',
    
    // 债务加入方
    debtJoiner_companyName: data.debtJoiner?.companyName || '赋强（文安）科技有限公司',
    
    // 合同信息
    contractNo: data.contractInfo?.contractNo || '',
    signDate: data.contractInfo?.signDate || '',
    loanAmount: data.contractInfo?.loanAmount || '',
    notarizationDate: data.contractInfo?.notarizationDate || '',
    repaymentAmount: data.contractInfo?.repaymentAmount || '',
    repaymentPeriods: data.contractInfo?.repaymentPeriods || ''
  };

  doc.render(templateData);

  const buf = doc.getZip().generate({
    type: 'nodebuffer',
    compression: 'DEFLATE'
  });

  fs.writeFileSync(outputPath, buf);
}

module.exports = { generateWord };
