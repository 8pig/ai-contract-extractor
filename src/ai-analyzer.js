const OpenAI = require('openai');
const config = require('../config');

const client = new OpenAI({
  apiKey: config.openai.apiKey,
  baseURL: config.openai.baseURL
});

async function analyzeAllPdfs(allText) {
  const prompt = `你是一个合同分析专家。以下是一个ZIP包中所有PDF的内容，这些PDF属于同一个合同案件。

请分析所有PDF内容，返回JSON格式的结果。

要求：
1. 判断合同类型，contractType字段只能是以下三个值之一（必须严格匹配，不能返回其他值）：
   - "还款协议模板-公证书模板"：涉及还款安排、还款计划的合同，有具体的分期计划
   - "融资服务合同-公证书模板"：融资租赁合同、融资服务合同、借款额度合同、借款合同
   - "综合授信合同-公证书模板"：综合授信额度合同、补充协议
2. 如果合同内容涉及"融资服务"、"借款额度"、"借款合同"，contractType必须是"融资服务合同-公证书模板"
3. 如果合同内容涉及"综合授信"、"补充协议"，contractType必须是"综合授信合同-公证书模板"
4. 识别债务人（借款人/第二申请人）和债权人（贷款人/第一申请人）
5. 提取债务人信息：
   - 公司名称
   - 统一社会信用代码
   - 公司地址/住所
   - 法定代表人姓名
   - 法定代表人性别
   - 法定代表人出生日期（格式：xxxx年xx月xx日）
   - 法定代表人身份证号码
6. 提取债权人信息：
   - 公司名称
   - 统一社会信用代码
   - 公司地址/住所
   - 法定代表人姓名
7. 提取保证人信息（如有）：
   - 姓名
   - 性别
   - 出生日期
   - 身份证号码
8. 提取债务加入方信息（如有）：
   - 公司名称
9. 提取合同关键信息：
   - 合同编号
   - 签署日期（格式：xxxx年xx月xx日）
   - 贷款金额
   - 公证日期（向公证处申请的日期）
   - 还款金额（如有）
   - 还款期数（如有）

请严格按照以下JSON格式返回，不要包含其他内容：
{
  "contractType": "合同类型，只能是：还款协议模板-公证书模板、融资服务合同-公证书模板、综合授信合同-公证书模板",
  "debtor": {
    "companyName": "债务人公司全称",
    "creditCode": "债务人统一社会信用代码",
    "address": "债务人公司注册地址",
    "legalRepresentative": "债务人法定代表人姓名",
    "gender": "法定代表人性别（男/女）",
    "birthDate": "法定代表人出生日期，格式：xxxx年xx月xx日",
    "idCard": "法定代表人18位身份证号码"
  },
  "creditor": {
    "companyName": "债权人公司全称",
    "creditCode": "债权人统一社会信用代码",
    "address": "债权人公司注册地址",
    "legalRepresentative": "债权人法定代表人姓名"
  },
  "guarantor": {
    "name": "保证人姓名",
    "gender": "保证人性别（男/女）",
    "birthDate": "保证人出生日期，格式：xxxx年xx月xx日",
    "idCard": "保证人18位身份证号码"
  },
  "debtJoiner": {
    "companyName": "债务加入方公司全称"
  },
  "contractInfo": {
    "contractNo": "合同编号",
    "signDate": "合同签署日期，格式：xxxx年xx月xx日",
    "loanAmount": "贷款金额（含单位，如：20000000元）",
    "notarizationDate": "公证申请日期，格式：xxxx年xx月xx日",
    "repaymentAmount": "还款总金额（含单位，如有）",
    "repaymentPeriods": "还款期数（如有，如：36期）"
  }
}

所有PDF内容：
${allText}`;

  const response = await client.chat.completions.create({
    model: config.openai.model,
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' }
  });

  return JSON.parse(response.choices[0].message.content);
}

module.exports = { analyzeAllPdfs };
