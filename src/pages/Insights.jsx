import useStore from '../useStore';
import { CATEGORY_COLORS } from '../emissions';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';

const TIPS = {
  Transport: [
    { tip: 'Try carpooling to work 3 days a week', saving: '~3.2 kg CO₂/week' },
    { tip: 'Switch to public transit for daily commute', saving: '~5.1 kg CO₂/week' },
    { tip: 'Consider an electric vehicle for your next car', saving: '~8.4 kg CO₂/week' },
  ],
  Food: [
    { tip: 'Replace 2 beef meals with plant-based alternatives', saving: '~12.2 kg CO₂/week' },
    { tip: 'Try "Meatless Mondays" to reduce impact', saving: '~6.6 kg CO₂/week' },
    { tip: 'Buy local and seasonal produce', saving: '~2.1 kg CO₂/week' },
  ],
  Energy: [
    { tip: 'Set AC to 24°C instead of 20°C', saving: '~3.7 kg CO₂/week' },
    { tip: 'Switch to LED bulbs throughout your home', saving: '~1.2 kg CO₂/week' },
    { tip: 'Unplug devices when not in use', saving: '~0.8 kg CO₂/week' },
  ],
  Shopping: [
    { tip: 'Buy second-hand electronics when possible', saving: '~22 kg CO₂/item' },
    { tip: 'Consolidate online orders to reduce deliveries', saving: '~1.5 kg CO₂/week' },
    { tip: 'Choose sustainable clothing brands', saving: '~5 kg CO₂/item' },
  ],
  Waste: [
    { tip: 'Start composting food scraps', saving: '~2.3 kg CO₂/week' },
    { tip: 'Recycle all paper, plastic, and metal', saving: '~1.1 kg CO₂/week' },
    { tip: 'Reduce single-use plastics', saving: '~0.9 kg CO₂/week' },
  ],
};

const BAR_COLORS = ['#2D6A4F', '#40916C', '#52B788', '#74C69D', '#95D5B2'];

export default function Insights() {
  const thisWeek = useStore((s) => s.getThisWeekTotal());
  const lastWeek = useStore((s) => s.getLastWeekTotal());
  const topCat = useStore((s) => s.getTopCategory());
  const categoryTotals = useStore((s) => s.getCategoryTotals());

  const diff = thisWeek - lastWeek;
  const diffPercent = lastWeek > 0 ? ((diff / lastWeek) * 100).toFixed(0) : 0;
  const isUp = diff > 0;

  const barData = Object.entries(categoryTotals)
    .map(([name, value]) => ({ name, value: parseFloat(value.toFixed(2)) }))
    .sort((a, b) => b.value - a.value);

  const tips = TIPS[topCat.category] || TIPS.Transport;

  return (
    <div className="page-content">
      <h2 className="page-title">Insights</h2>

      <div className="insights-grid">
        {/* Week comparison */}
        <div className="card comparison-card">
          <div className="card-header">
            <span className="card-icon">📊</span>
            <span className="card-label">Weekly Comparison</span>
          </div>
          <div className="comparison-content">
            <div className="comparison-block">
              <div className="comparison-label">This Week</div>
              <div className="comparison-value">{thisWeek.toFixed(1)}</div>
              <div className="comparison-unit">kg CO₂</div>
            </div>
            <div className="comparison-arrow">
              <span className={`arrow ${isUp ? 'arrow-up' : 'arrow-down'}`}>
                {isUp ? '▲' : '▼'}
              </span>
              <span className={`diff-value ${isUp ? 'diff-up' : 'diff-down'}`}>
                {Math.abs(diffPercent)}%
              </span>
            </div>
            <div className="comparison-block">
              <div className="comparison-label">Last Week</div>
              <div className="comparison-value">{lastWeek.toFixed(1)}</div>
              <div className="comparison-unit">kg CO₂</div>
            </div>
          </div>
        </div>

        {/* Top source */}
        <div className="card source-card">
          <div className="card-header">
            <span className="card-icon">🎯</span>
            <span className="card-label">Biggest Emission Source</span>
          </div>
          <div className="top-source">
            <span className="top-source-name">{topCat.category}</span>
            <span className="top-source-value">{topCat.total.toFixed(1)} kg CO₂</span>
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#666' }} />
                <YAxis tick={{ fontSize: 11, fill: '#666' }} />
                <Tooltip
                  formatter={(value) => [`${value} kg CO₂`, 'Emissions']}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #e0e0e0' }}
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {barData.map((entry, index) => (
                    <Cell key={entry.name} fill={BAR_COLORS[index % BAR_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Tips */}
        <div className="card tips-card">
          <div className="card-header">
            <span className="card-icon">💡</span>
            <span className="card-label">Personalized Tips</span>
          </div>
          <div className="tips-list">
            {tips.map((t, i) => (
              <div key={i} className="tip-item">
                <div className="tip-number">{i + 1}</div>
                <div className="tip-content">
                  <div className="tip-text">{t.tip}</div>
                  <div className="tip-saving">Save {t.saving}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
