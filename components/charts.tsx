'use client';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  ReferenceLine,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const colors = [
  '#36d9ba',
  '#f4b65b',
  '#7896ef',
  '#ee817a',
  '#8da5b9',
  '#9d82d7',
  '#589ecc',
];
const tooltip = {
  background: '#142a3e',
  border: '1px solid #2e4559',
  borderRadius: 8,
  color: '#f5f8fa',
};
type Value = { name: string; value: number };
export function Bars({ data }: { data: Value[] }) {
  return (
    <div className="chart">
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <BarChart
          data={data}
          margin={{ left: -22, right: 12, top: 10, bottom: 8 }}
        >
          <CartesianGrid vertical={false} stroke="#25394b" />
          <XAxis
            dataKey="name"
            tick={{ fill: '#a1b4c3', fontSize: 11 }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fill: '#a1b4c3', fontSize: 11 }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip
            contentStyle={tooltip}
            itemStyle={{ color: '#f5f8fa' }}
            cursor={{ fill: '#22384b' }}
          />
          <Bar
            dataKey="value"
            name="Count"
            radius={[5, 5, 0, 0]}
            maxBarSize={36}
          >
            {data.map((item, index) => (
              <Cell key={item.name} fill={colors[index % colors.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
export function Areas<T extends object>({
  data,
  keys,
  label = 'time',
  fitDomain = false,
  threshold,
  seriesLabel,
  unit,
}: {
  data: T[];
  keys: string[];
  label?: string;
  fitDomain?: boolean;
  threshold?: number;
  seriesLabel?: string;
  unit?: string;
}) {
  return (
    <div className="chart">
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <AreaChart
          data={data}
          margin={{ left: -10, right: 16, top: 10, bottom: 8 }}
        >
          <CartesianGrid vertical={false} stroke="#25394b" />
          <XAxis
            dataKey={label}
            tick={{ fill: '#a1b4c3', fontSize: 11 }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            domain={fitDomain ? ['dataMin', 'dataMax'] : undefined}
            tick={{ fill: '#a1b4c3', fontSize: 11 }}
            tickLine={false}
            axisLine={false}
          />
          <Tooltip contentStyle={tooltip} itemStyle={{ color: '#f5f8fa' }} />
          {threshold !== undefined && (
            <ReferenceLine
              y={threshold}
              stroke="#f4b65b"
              strokeDasharray="5 4"
              ifOverflow="extendDomain"
            />
          )}
          {keys.map((key, index) => (
            <Area
              key={key}
              dataKey={key}
              name={seriesLabel ?? key}
              unit={unit ? ' ' + unit : undefined}
              isAnimationActive={false}
              type="monotone"
              stroke={colors[index]}
              fill={colors[index]}
              fillOpacity={0.12}
              strokeWidth={2}
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
export function Donut({ data }: { data: Value[] }) {
  const total = data.reduce((count, item) => count + item.value, 0);
  return (
    <div className="donut-layout">
      <div className="donut">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <PieChart>
            <Pie
              data={total ? data : [{ name: 'No records', value: 1 }]}
              dataKey="value"
              stroke="none"
              innerRadius="68%"
              outerRadius="92%"
            >
              {(total ? data : [{ name: 'No records' }]).map((item, i) => (
                <Cell key={item.name} fill={total ? colors[i] : '#25394b'} />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltip} itemStyle={{ color: '#f5f8fa' }} />
          </PieChart>
        </ResponsiveContainer>
        <strong>{total}</strong>
      </div>
      <ul>
        {data.map((item, index) => (
          <li key={item.name}>
            <i style={{ background: colors[index] }} />
            {item.name}
            <b>{item.value}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}
