import React from 'react';
import { createRoot } from 'react-dom/client';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import './styles.css';

const initialInputs = {
  pileCount: 20,
  powerPerPile: 120,
  utilizationRate: 35,
  operationHours: 14,
  electricityPrice: 1.2,
  serviceFee: 0.45,
  electricityCost: 0.72,
  equipmentInvestment: 2600000,
  constructionInvestment: 900000,
  siteRent: 360000,
  annualMaintenance: 180000,
  otherCosts: 80000
};

const fieldGroups = [
  {
    title: '运营参数',
    fields: [
      { key: 'pileCount', label: '充电桩数量', suffix: '台', min: 0, step: 1 },
      { key: 'powerPerPile', label: '单桩功率', suffix: 'kW', min: 0, step: 10 },
      { key: 'utilizationRate', label: '日均利用率', suffix: '%', min: 0, max: 100, step: 1 },
      { key: 'operationHours', label: '日运营小时数', suffix: '小时', min: 0, max: 24, step: 1 }
    ]
  },
  {
    title: '价格与成本',
    fields: [
      { key: 'electricityPrice', label: '充电电价', suffix: '元/度', min: 0, step: 0.01 },
      { key: 'serviceFee', label: '服务费', suffix: '元/度', min: 0, step: 0.01 },
      { key: 'electricityCost', label: '单度电成本', suffix: '元/度', min: 0, step: 0.01 },
      { key: 'otherCosts', label: '其他成本', suffix: '元/年', min: 0, step: 1000 }
    ]
  },
  {
    title: '投资与固定支出',
    fields: [
      { key: 'equipmentInvestment', label: '设备投资', suffix: '元', min: 0, step: 10000 },
      { key: 'constructionInvestment', label: '施工投资', suffix: '元', min: 0, step: 10000 },
      { key: 'siteRent', label: '场地租金', suffix: '元/年', min: 0, step: 1000 },
      { key: 'annualMaintenance', label: '年运维成本', suffix: '元/年', min: 0, step: 1000 }
    ]
  }
];

const moneyFields = new Set([
  'equipmentInvestment',
  'constructionInvestment',
  'siteRent',
  'annualMaintenance',
  'otherCosts'
]);

const chartColors = ['#0f766e', '#0ea5e9', '#f59e0b', '#ef4444', '#64748b'];

function formatMoney(value) {
  return Number(value || 0).toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });
}

function formatCompact(value) {
  if (!Number.isFinite(value)) return '无法回收';
  if (value >= 10000) return `${formatMoney(value / 10000)} 万`;
  return formatMoney(value);
}

function clampNumber(value, min = 0, max = Number.POSITIVE_INFINITY) {
  const nextValue = Number(value);
  if (Number.isNaN(nextValue)) return min;
  return Math.min(Math.max(nextValue, min), max);
}

function calculate(inputs) {
  const dailyChargingVolume =
    inputs.pileCount *
    inputs.powerPerPile *
    inputs.operationHours *
    (inputs.utilizationRate / 100);
  const unitRevenue = inputs.electricityPrice + inputs.serviceFee;
  const dailyRevenue = dailyChargingVolume * unitRevenue;
  const monthlyRevenue = dailyRevenue * 30;
  const annualRevenue = dailyRevenue * 365;
  const annualElectricityCost = dailyChargingVolume * inputs.electricityCost * 365;
  const fixedAnnualCost = inputs.siteRent + inputs.annualMaintenance + inputs.otherCosts;
  const annualTotalCost = annualElectricityCost + fixedAnnualCost;
  const annualNetProfit = annualRevenue - annualTotalCost;
  const totalInvestment = inputs.equipmentInvestment + inputs.constructionInvestment;
  const paybackYears = annualNetProfit > 0 ? totalInvestment / annualNetProfit : Number.POSITIVE_INFINITY;

  return {
    dailyChargingVolume,
    dailyRevenue,
    monthlyRevenue,
    annualRevenue,
    annualElectricityCost,
    fixedAnnualCost,
    annualTotalCost,
    annualNetProfit,
    totalInvestment,
    paybackYears
  };
}

function getConclusion(inputs, result) {
  if (!Number.isFinite(result.paybackYears)) {
    return `在当前参数下，项目年净利润为 ${formatMoney(result.annualNetProfit)} 元，暂未覆盖年度运营成本。建议优先优化利用率、电价服务费结构或压降电费、租金与运维成本后再推进投资决策。`;
  }

  const level = result.paybackYears <= 4 ? '回收周期较短，项目具备较强投资吸引力' : result.paybackYears <= 7 ? '回收周期处于常见投资评估区间' : '回收周期偏长，需要进一步验证客流和电量增长空间';
  return `按 ${inputs.pileCount} 台、单桩 ${inputs.powerPerPile}kW、日均利用率 ${inputs.utilizationRate}% 测算，项目年营业收入约 ${formatMoney(result.annualRevenue)} 元，年净利润约 ${formatMoney(result.annualNetProfit)} 元，静态投资回收期约 ${formatMoney(result.paybackYears)} 年。${level}。`;
}

function NumberInput({ field, value, onChange }) {
  const displayValue = moneyFields.has(field.key) ? Math.round(value) : value;

  return (
    <label className="block">
      <span className="mb-2 flex items-center justify-between text-sm font-medium text-slate-700">
        {field.label}
        <span className="text-xs font-normal text-slate-500">{field.suffix}</span>
      </span>
      <div className="flex h-11 items-center overflow-hidden rounded-md border border-line bg-white focus-within:border-primary focus-within:ring-2 focus-within:ring-teal-100">
        <input
          className="h-full min-w-0 flex-1 px-3 text-sm text-ink outline-none"
          type="number"
          min={field.min}
          max={field.max}
          step={field.step}
          value={displayValue}
          onChange={(event) => onChange(field, event.target.value)}
        />
        <span className="shrink-0 border-l border-line bg-soft px-3 text-xs text-slate-500">
          {field.suffix}
        </span>
      </div>
      {field.key === 'utilizationRate' ? (
        <input
          className="mt-3 w-full accent-teal-700"
          type="range"
          min="0"
          max="100"
          step="1"
          value={value}
          onChange={(event) => onChange(field, event.target.value)}
        />
      ) : null}
    </label>
  );
}

function MetricCard({ label, value, unit, tone }) {
  return (
    <section className={`metric-card ${tone}`}>
      <p className="text-sm text-slate-600">{label}</p>
      <div className="mt-3 flex items-end gap-2">
        <strong className="text-2xl font-semibold tracking-normal text-ink">{value}</strong>
        <span className="pb-1 text-sm text-slate-500">{unit}</span>
      </div>
    </section>
  );
}

function App() {
  const [inputs, setInputs] = React.useState(initialInputs);
  const result = React.useMemo(() => calculate(inputs), [inputs]);
  const conclusion = React.useMemo(() => getConclusion(inputs, result), [inputs, result]);

  const updateInput = (field, rawValue) => {
    setInputs((current) => ({
      ...current,
      [field.key]: clampNumber(rawValue, field.min, field.max)
    }));
  };

  const revenueData = [
    { name: '电费收入', value: result.dailyChargingVolume * inputs.electricityPrice * 365 },
    { name: '服务费收入', value: result.dailyChargingVolume * inputs.serviceFee * 365 }
  ];

  const costData = [
    { name: '用电成本', value: result.annualElectricityCost },
    { name: '场地租金', value: inputs.siteRent },
    { name: '运维成本', value: inputs.annualMaintenance },
    { name: '其他成本', value: inputs.otherCosts }
  ];

  const cashflowData = Array.from({ length: 8 }, (_, index) => {
    const year = index + 1;
    return {
      year: `第${year}年`,
      cashflow: result.annualNetProfit * year - result.totalInvestment
    };
  });

  return (
    <main className="min-h-screen bg-soft text-ink">
      <div className="mx-auto max-w-[1440px] px-8 py-8">
        <header className="mb-6 flex items-end justify-between border-b border-line pb-5">
          <div>
            <p className="text-sm font-medium text-primary">新能源项目测算工具</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-normal">充电站收益测算器</h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
              面向投资人、运营商和售前团队，快速评估充电站收入、成本、利润和静态投资回收周期。
            </p>
          </div>
          <div className="rounded-md border border-line bg-white px-4 py-3 text-right shadow-panel">
            <p className="text-xs text-slate-500">年充电量</p>
            <p className="mt-1 text-lg font-semibold text-primary">
              {formatCompact(result.dailyChargingVolume * 365)} 度
            </p>
          </div>
        </header>

        <div className="grid grid-cols-[420px_minmax(0,1fr)] gap-6">
          <aside className="space-y-4">
            {fieldGroups.map((group) => (
              <section key={group.title} className="rounded-lg border border-line bg-panel p-5 shadow-panel">
                <h2 className="mb-4 text-base font-semibold">{group.title}</h2>
                <div className="grid grid-cols-2 gap-4">
                  {group.fields.map((field) => (
                    <NumberInput
                      key={field.key}
                      field={field}
                      value={inputs[field.key]}
                      onChange={updateInput}
                    />
                  ))}
                </div>
              </section>
            ))}
          </aside>

          <section className="min-w-0 space-y-6">
            <div className="grid grid-cols-4 gap-4">
              <MetricCard label="日营业收入" value={formatMoney(result.dailyRevenue)} unit="元" tone="tone-teal" />
              <MetricCard label="月营业收入" value={formatMoney(result.monthlyRevenue)} unit="元" tone="tone-blue" />
              <MetricCard label="年净利润" value={formatMoney(result.annualNetProfit)} unit="元" tone="tone-amber" />
              <MetricCard
                label="投资回收期"
                value={Number.isFinite(result.paybackYears) ? formatMoney(result.paybackYears) : '无法回收'}
                unit={Number.isFinite(result.paybackYears) ? '年' : ''}
                tone="tone-slate"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <section className="chart-panel">
                <div className="panel-title">
                  <h2>收入构成</h2>
                  <span>年收入</span>
                </div>
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie data={revenueData} dataKey="value" nameKey="name" innerRadius={54} outerRadius={86}>
                      {revenueData.map((entry, index) => (
                        <Cell key={entry.name} fill={chartColors[index]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => `${formatMoney(value)} 元`} />
                    <Legend iconType="circle" />
                  </PieChart>
                </ResponsiveContainer>
              </section>

              <section className="chart-panel">
                <div className="panel-title">
                  <h2>成本构成</h2>
                  <span>年成本</span>
                </div>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={costData} margin={{ left: 4, right: 4, top: 18, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tickFormatter={(value) => `${Math.round(value / 10000)}万`} tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(value) => `${formatMoney(value)} 元`} />
                    <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                      {costData.map((entry, index) => (
                        <Cell key={entry.name} fill={chartColors[index]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </section>

              <section className="chart-panel">
                <div className="panel-title">
                  <h2>年度现金流</h2>
                  <span>累计现金流</span>
                </div>
                <ResponsiveContainer width="100%" height={260}>
                  <AreaChart data={cashflowData} margin={{ left: 0, right: 8, top: 18, bottom: 0 }}>
                    <defs>
                      <linearGradient id="cashflow" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0f766e" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#0f766e" stopOpacity={0.03} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="year" tick={{ fontSize: 12 }} />
                    <YAxis tickFormatter={(value) => `${Math.round(value / 10000)}万`} tick={{ fontSize: 12 }} />
                    <Tooltip formatter={(value) => `${formatMoney(value)} 元`} />
                    <Area type="monotone" dataKey="cashflow" stroke="#0f766e" fill="url(#cashflow)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </section>
            </div>

            <div className="grid grid-cols-[1fr_360px] gap-4">
              <section className="rounded-lg border border-line bg-white p-5 shadow-panel">
                <div className="panel-title">
                  <h2>测算结论</h2>
                  <span>自动生成</span>
                </div>
                <p className="mt-4 rounded-md border border-teal-100 bg-teal-50 px-4 py-4 text-sm leading-7 text-slate-700">
                  {conclusion}
                </p>
              </section>

              <section className="rounded-lg border border-line bg-white p-5 shadow-panel">
                <h2 className="text-base font-semibold">详细指标</h2>
                <dl className="mt-4 space-y-3 text-sm">
                  <Detail label="日充电量" value={`${formatMoney(result.dailyChargingVolume)} 度`} />
                  <Detail label="年营业收入" value={`${formatMoney(result.annualRevenue)} 元`} />
                  <Detail label="年用电成本" value={`${formatMoney(result.annualElectricityCost)} 元`} />
                  <Detail label="年总成本" value={`${formatMoney(result.annualTotalCost)} 元`} />
                  <Detail label="总投资" value={`${formatMoney(result.totalInvestment)} 元`} />
                </dl>
              </section>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

function Detail({ label, value }) {
  return (
    <div className="flex items-center justify-between border-b border-slate-100 pb-3 last:border-0 last:pb-0">
      <dt className="text-slate-500">{label}</dt>
      <dd className="font-medium text-slate-800">{value}</dd>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
