# AI Contract Extractor

从PDF中提取合同信息，自动生成doc文档的AI工具。

## 功能

- 解压ZIP包，批量处理PDF文件
- AI智能识别合同类型（融资服务、综合授信、还款协议）
- 自动提取债务人、债权人、保证人等关键信息
- 根据模板生成Word公证书文档
- 输出HTML处理报告

## 安装

```bash
git clone https://github.com/8pig/ai-contract-extractor.git
cd ai-contract-extractor
npm install
```

## 配置

复制 `.env.example` 为 `.env`，填入API配置：

```bash
cp .env.example .env
```

```env
OPENAI_API_KEY=your_api_key
OPENAI_BASE_URL=https://api.example.com/v1
MODEL_NAME=model-name
```

## 使用

1. 将ZIP文件放入 `input` 目录
2. 在 `templates` 目录放置Word模板
3. 运行程序：

```bash
npm start
```

4. 在 `output` 目录查看结果

## 模板占位符

Word模板中使用 `{{变量名}}` 格式：

| 占位符                               | 说明               |
| ------------------------------------ | ------------------ |
| `{{debtor_companyName}}`           | 债务人公司名称     |
| `{{debtor_creditCode}}`            | 统一社会信用代码   |
| `{{debtor_address}}`               | 公司地址           |
| `{{debtor_legalRepresentative}}`   | 法定代表人         |
| `{{debtor_gender}}`                | 性别               |
| `{{debtor_birthDate}}`             | 出生日期           |
| `{{debtor_idCard}}`                | 身份证号           |
| `{{creditor_companyName}}`         | 债权人公司名称     |
| `{{creditor_creditCode}}`          | 统一社会信用代码   |
| `{{creditor_address}}`             | 公司地址           |
| `{{creditor_legalRepresentative}}` | 法定代表人         |
| `{{guarantor_name}}`               | 保证人姓名         |
| `{{guarantor_gender}}`             | 保证人性别         |
| `{{guarantor_birthDate}}`          | 保证人出生日期     |
| `{{guarantor_idCard}}`             | 保证人身份证号     |
| `{{debtJoiner_companyName}}`       | 债务加入方公司名称 |
| `{{contractNo}}`                   | 合同编号           |
| `{{signDate}}`                     | 签署日期           |
| `{{loanAmount}}`                   | 贷款金额           |
| `{{notarizationDate}}`             | 公证日期           |
| `{{repaymentAmount}}`              | 还款金额           |
| `{{repaymentPeriods}}`             | 还款期数           |

## 目录结构

```
ai-contract-extractor/
├── src/
│   ├── index.js          # 主程序
│   ├── ai-analyzer.js    # AI分析模块
│   ├── pdf-parser.js     # PDF解析模块
│   ├── word-generator.js # Word生成模块
│   └── zip-handler.js    # ZIP解压模块
├── templates/            # Word模板目录
├── input/                # 输入ZIP文件
├── output/               # 输出目录
├── config.js             # 配置文件
└── package.json
```

## License

MIT
