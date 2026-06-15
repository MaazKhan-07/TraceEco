import { useState } from 'react';
import useStore from '../useStore';
import { CATEGORIES, calculateCO2 } from '../emissions';

export default function LogActivity() {
  const addActivity = useStore((s) => s.addActivity);
  const [category, setCategory] = useState('Transport');
  const [subtypeIdx, setSubtypeIdx] = useState(0);
  const [amount, setAmount] = useState('');
  const [toast, setToast] = useState(null);

  const subtypes = CATEGORIES[category];
  const currentSubtype = subtypes[subtypeIdx] || subtypes[0];

  const handleCategoryChange = (e) => {
    setCategory(e.target.value);
    setSubtypeIdx(0);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (!numAmount || numAmount <= 0) return;

    const result = addActivity({
      category,
      subtype: currentSubtype.key,
      subtypeLabel: currentSubtype.label,
      amount: numAmount,
      unit: currentSubtype.unit,
    });

    setToast({
      message: `Logged ${numAmount} ${currentSubtype.unit} of ${currentSubtype.label}`,
      co2: result.co2,
    });

    setAmount('');
    setTimeout(() => setToast(null), 3000);
  };

  const preview = amount ? calculateCO2(currentSubtype.key, parseFloat(amount)) : 0;

  return (
    <div className="page-content">
      <h2 className="page-title">Log Activity</h2>

      {toast && (
        <div className="toast">
          <div className="toast-icon">✅</div>
          <div className="toast-content">
            <div className="toast-message">{toast.message}</div>
            <div className="toast-co2">{toast.co2.toFixed(2)} kg CO₂ added</div>
          </div>
        </div>
      )}

      <div className="card log-form-card">
        <form onSubmit={handleSubmit} className="log-form">
          <div className="form-group">
            <label htmlFor="category">Category</label>
            <select
              id="category"
              value={category}
              onChange={handleCategoryChange}
              className="form-select"
            >
              {Object.keys(CATEGORIES).map((cat) => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="subtype">Sub-type</label>
            <select
              id="subtype"
              value={subtypeIdx}
              onChange={(e) => setSubtypeIdx(parseInt(e.target.value))}
              className="form-select"
            >
              {subtypes.map((st, idx) => (
                <option key={st.key} value={idx}>{st.label}</option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="amount">Amount ({currentSubtype.unit})</label>
            <input
              id="amount"
              type="number"
              min="0"
              step="0.1"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder={`Enter ${currentSubtype.unit}`}
              required
              className="form-input"
            />
          </div>

          {preview > 0 && (
            <div className="co2-preview">
              <span className="preview-label">Estimated CO₂:</span>
              <span className="preview-value">{preview.toFixed(2)} kg</span>
            </div>
          )}

          <button type="submit" className="btn-primary submit-btn">
            Log Activity
          </button>
        </form>
      </div>
    </div>
  );
}
