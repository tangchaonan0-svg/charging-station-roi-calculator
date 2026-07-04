# 充电站收益测算器

面向充电站投资人、运营商和新能源售前人员的收益测算工具。项目使用 React、Tailwind CSS 和 Recharts 构建，数据仅保存在本地状态中，不依赖登录和后端服务。

## 功能

- 输入充电桩数量、单桩功率、利用率、运营小时、价格、成本和投资参数
- 实时计算日充电量、收入、成本、利润和静态投资回收期
- 展示日营业收入、月营业收入、年净利润、投资回收期核心卡片
- 使用图表展示收入构成、成本构成和年度累计现金流
- 自动生成专业测算结论

## 本地运行

```bash
pnpm install
pnpm run dev
```

打开 `http://127.0.0.1:5173/` 查看页面。

## 构建

```bash
pnpm run build
```

## 发布到公网

项目已包含 `netlify.toml`，可直接部署到 Netlify：

```bash
pnpm dlx netlify-cli login
pnpm dlx netlify-cli init
pnpm dlx netlify-cli deploy --prod
```

构建命令为 `pnpm run build`，发布目录为 `dist`。首次发布后，Netlify 会提供长期有效的 `*.netlify.app` 公网地址；后续再次执行生产部署即可更新线上版本。
