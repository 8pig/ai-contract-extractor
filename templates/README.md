## 模板说明

在此目录下放置各合同类型的Word模板文件，文件名格式：`{合同类型}模板.docx`

- `还款协议模板.docx`
- `融资租赁模板.docx`
- `综合授信模板.docx`

### 占位符格式

使用 `{{变量名}}` 格式，如：`{{debtor_companyName}}`

### 可用占位符列表

**债务人信息（乙方）**
| 占位符 | 说明 |
|--------|------|
| `{{debtor_companyName}}` | 公司名称 |
| `{{debtor_creditCode}}` | 统一社会信用代码 |
| `{{debtor_address}}` | 公司地址/住所 |
| `{{debtor_legalRepresentative}}` | 法定代表人姓名 |
| `{{debtor_gender}}` | 法定代表人性别 |
| `{{debtor_birthDate}}` | 法定代表人出生日期 |
| `{{debtor_idCard}}` | 法定代表人身份证号码 |

**债权人信息（甲方）**
| 占位符 | 说明 |
|--------|------|
| `{{creditor_companyName}}` | 公司名称 |
| `{{creditor_creditCode}}` | 统一社会信用代码 |
| `{{creditor_address}}` | 公司地址/住所 |
| `{{creditor_legalRepresentative}}` | 法定代表人姓名 |

**保证人信息**
| 占位符 | 说明 |
|--------|------|
| `{{guarantor_name}}` | 姓名 |
| `{{guarantor_gender}}` | 性别 |
| `{{guarantor_birthDate}}` | 出生日期 |
| `{{guarantor_idCard}}` | 身份证号码 |

**债务加入方**
| 占位符 | 说明 |
|--------|------|
| `{{debtJoiner_companyName}}` | 公司名称 |

**合同信息**
| 占位符 | 说明 |
|--------|------|
| `{{contractNo}}` | 合同编号 |
| `{{signDate}}` | 签署日期 |
| `{{loanAmount}}` | 贷款金额 |
| `{{notarizationDate}}` | 公证日期 |
| `{{repaymentAmount}}` | 还款金额 |
| `{{repaymentPeriods}}` | 还款期数 |

### 修改模板步骤

1. 打开Word模板
2. 将需要替换的 `xxx` 改为对应的占位符，如：
   - `xxx公司` → `{{debtor_companyName}}`
   - `xxx年xx月xx日` → `{{debtor_birthDate}}`
   - `xxxxxx`（身份证）→ `{{debtor_idCard}}`
3. 保存文件
