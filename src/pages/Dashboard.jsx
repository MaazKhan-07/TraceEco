import useStore from '../useStore';
import { CATEGORY_COLORS } from '../emissions';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';

const QUICK_LOGS = [
  { label: '🚗 Drove 10km', category: 'Transport', subtype: 'car_petrol', subtypeLabel: 'Car (petrol)', amount: 10, unit: 'km' },
  { label: '🥩 Beef meal', category: 'Food', subtype: 'beef', subtypeLabel: 'Beef', amount: 1, unit: 'meals' },
  { label: '❄️ AC 2hrs', category: 'Energy', subtype: 'ac', subtypeLabel: 'AC', amount: 2, unit: 'hours' },
  { label: '✈️ Short flight', category: 'Transport', subtype: 'flight', subtypeLabel: 'Flight', amount: 50, unit: 'km' },
  { label: '🛍️ Online order', category: 'Shopping', subtype: 'delivery', subtypeLabel: 'Delivery', amount: 1, unit: 'items' },
];

const PIE_COLORS = ['#2D6A4F', '#40916C', '#52B788', '#74C69D', '#95D5B2'];

export default function Dashboard() {
  const todayTotal = useStore((s) => s.getTodayTotal());
  const weeklyData = useStore((s) => s.getWeeklyData());
  const categoryTotals = useStore((s) => s.getCategoryTotals());
  const addActivity = useStore((s) => s.addActivity);

  const scoreColor = todayTotal < 5 ? '#2D6A4F' : todayTotal <= 15 ? '#B8860B' : '#C0392B';
  const scoreLabel = todayTotal < 5 ? 'Great!' : todayTotal <= 15 ? 'Moderate' : 'High';
  const scoreBg = todayTotal < 5 ? '#D8F3DC' : todayTotal <= 15 ? '#FFF3CD' : '#FADBD8';

  const pieData = Object.entries(categoryTotals)
    .map(([name, value]) => ({ name, value }))
    .filter(d => d.value > 0);

  const handleQuickLog = (item) => {
    addActivity({
      category: item.category,
      subtype: item.subtype,
      subtypeLabel: item.subtypeLabel,
      amount: item.amount,
      unit: item.unit,
    });
  };

  return (
    <div className="page-content">
      <h2 className="page-title">Dashboard</h2>

      <div className="dashboard-grid">
        {/* Today's Carbon Score */}
        <div className="card score-card" style={{ backgroundColor: scoreBg, borderLeft: `4px solid ${scoreColor}` }}>
          <div className="card-header">
            <span className="card-icon">🌍</span>
            <span className="card-label">Today's Carbon Score</span>
          </div>
          <div className="score-value" style={{ color: scoreColor }}>
            {todayTotal.toFixed(1)} <span className="score-unit">kg CO₂</span>
          </div>
          <div className="score-label" style={{ color: scoreColor }}>{scoreLabel}</div>
        </div>

        {/* Weekly Trend */}
        <div className="card chart-card">
          <div className="card-header">
            <span className="card-icon">📈</span>
            <span className="card-label">Weekly Trend</span>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={weeklyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCo2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2D6A4F" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#2D6A4F" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#666' }} />
                <YAxis tick={{ fontSize: 12, fill: '#666' }} />
                <Tooltip
                  formatter={(value) => [`${value} kg CO₂`, 'Emissions']}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #e0e0e0' }}
                />
                <Area
                  type="monotone"
                  dataKey="co2"
                  stroke="#2D6A4F"
                  strokeWidth={2}
                  fill="url(#colorCo2)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="card chart-card">
          <div className="card-header">
            <span className="card-icon">🥧</span>
            <span className="card-label">Category Breakdown</span>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={3}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  labelLine={{ stroke: '#999' }}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={entry.name} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `${value.toFixed(2)} kg CO₂`} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Log */}
        <div className="card quick-log-card">
          <div className="card-header">
            <span className="card-icon">⚡</span>
            <span className="card-label">Quick Log</span>
          </div>
          <div className="quick-log-buttons">
            {QUICK_LOGS.map((item) => (
              <button
                key={item.subtype + item.amount}
                className="quick-log-btn"
                onClick={() => handleQuickLog(item)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
