import { create } from 'zustand';
import { calculateCO2 } from './emissions';

// Generate sample data for the last 7 days
function generateSampleData() {
  const activities = [];
  const now = new Date();

  const samples = [
    { category: 'Transport', subtype: 'car_petrol', subtypeLabel: 'Car (petrol)', amount: 15, unit: 'km' },
    { category: 'Food', subtype: 'beef', subtypeLabel: 'Beef', amount: 1, unit: 'meals' },
    { category: 'Energy', subtype: 'ac', subtypeLabel: 'AC', amount: 3, unit: 'hours' },
    { category: 'Shopping', subtype: 'clothing', subtypeLabel: 'Clothing', amount: 1, unit: 'items' },
    { category: 'Waste', subtype: 'landfill', subtypeLabel: 'Landfill', amount: 2, unit: 'kg' },
    { category: 'Transport', subtype: 'bus', subtypeLabel: 'Bus', amount: 10, unit: 'km' },
    { category: 'Food', subtype: 'chicken', subtypeLabel: 'Chicken', amount: 2, unit: 'meals' },
    { category: 'Energy', subtype: 'washing_machine', subtypeLabel: 'Washing Machine', amount: 1, unit: 'hours' },
    { category: 'Food', subtype: 'vegetarian', subtypeLabel: 'Vegetarian', amount: 2, unit: 'meals' },
    { category: 'Transport', subtype: 'train', subtypeLabel: 'Train', amount: 20, unit: 'km' },
    { category: 'Energy', subtype: 'lights', subtypeLabel: 'Lights', amount: 5, unit: 'hours' },
    { category: 'Waste', subtype: 'recycled', subtypeLabel: 'Recycled', amount: 3, unit: 'kg' },
    { category: 'Shopping', subtype: 'delivery', subtypeLabel: 'Delivery', amount: 1, unit: 'items' },
    { category: 'Transport', subtype: 'car_petrol', subtypeLabel: 'Car (petrol)', amount: 25, unit: 'km' },
    { category: 'Food', subtype: 'vegan', subtypeLabel: 'Vegan', amount: 1, unit: 'meals' },
    { category: 'Energy', subtype: 'ac', subtypeLabel: 'AC', amount: 2, unit: 'hours' },
    { category: 'Transport', subtype: 'flight', subtypeLabel: 'Flight', amount: 5, unit: 'km' },
    { category: 'Food', subtype: 'beef', subtypeLabel: 'Beef', amount: 1, unit: 'meals' },
    { category: 'Shopping', subtype: 'electronics', subtypeLabel: 'Electronics', amount: 1, unit: 'items' },
    { category: 'Waste', subtype: 'landfill', subtypeLabel: 'Landfill', amount: 1, unit: 'kg' },
    { category: 'Transport', subtype: 'bus', subtypeLabel: 'Bus', amount: 8, unit: 'km' },
  ];

  for (let day = 6; day >= 0; day--) {
    const date = new Date(now);
    date.setDate(date.getDate() - day);
    date.setHours(9 + Math.floor(Math.random() * 8), 0, 0, 0);

    // Add 2-4 activities per day
    const count = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < count; i++) {
      const sample = samples[(day * 3 + i) % samples.length];
      const co2 = calculateCO2(sample.subtype, sample.amount);
      activities.push({
        id: `sample-${day}-${i}`,
        category: sample.category,
        subtype: sample.subtype,
        subtypeLabel: sample.subtypeLabel,
        amount: sample.amount,
        unit: sample.unit,
        co2,
        timestamp: date.toISOString(),
        date: date.toISOString().split('T')[0],
      });
    }
  }

  return activities;
}

// Load state from localStorage
function loadState() {
  try {
    const stored = localStorage.getItem('traceeco-state');
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.error('Failed to load state:', e);
  }
  return null;
}

// Save state to localStorage
function saveState(state) {
  try {
    localStorage.setItem('traceeco-state', JSON.stringify({
      user: state.user,
      activities: state.activities,
      joinedChallenges: state.joinedChallenges,
    }));
  } catch (e) {
    console.error('Failed to save state:', e);
  }
}

const stored = loadState();
const sampleActivities = generateSampleData();

const useStore = create((set, get) => ({
  user: stored?.user || { name: 'Alex', loggedIn: false },
  activities: stored?.activities || sampleActivities,
  joinedChallenges: stored?.joinedChallenges || [],

  login: (email, password) => {
    if (email === 'demo@eco.com' && password === 'demo123') {
      const newUser = { name: 'Alex', loggedIn: true };
      set({ user: newUser });
      localStorage.setItem('traceeco-user', JSON.stringify(newUser));
      saveState({ ...get(), user: newUser });
      return true;
    }
    return false;
  },

  logout: () => {
    const newUser = { name: '', loggedIn: false };
    set({ user: newUser });
    localStorage.removeItem('traceeco-state');
    localStorage.removeItem('traceeco-user');
  },

  addActivity: (activity) => {
    const now = new Date();
    const co2 = calculateCO2(activity.subtype, activity.amount);
    const newActivity = {
      ...activity,
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      co2,
      timestamp: now.toISOString(),
      date: now.toISOString().split('T')[0],
    };
    const newActivities = [...get().activities, newActivity];
    set({ activities: newActivities });
    saveState({ ...get(), activities: newActivities });
    return newActivity;
  },

  getWeeklyData: () => {
    const activities = get().activities;
    const now = new Date();
    const days = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
      const total = activities
        .filter(a => a.date === dateStr)
        .reduce((sum, a) => sum + a.co2, 0);
      days.push({ date: dateStr, day: dayName, co2: parseFloat(total.toFixed(2)) });
    }

    return days;
  },

  getCategoryTotals: () => {
    const activities = get().activities;
    const totals = {};
    const categories = ['Transport', 'Food', 'Energy', 'Shopping', 'Waste'];

    categories.forEach(cat => {
      totals[cat] = parseFloat(
        activities
          .filter(a => a.category === cat)
          .reduce((sum, a) => sum + a.co2, 0)
          .toFixed(2)
      );
    });

    return totals;
  },

  getTodayTotal: () => {
    const activities = get().activities;
    const today = new Date().toISOString().split('T')[0];
    return parseFloat(
      activities
        .filter(a => a.date === today)
        .reduce((sum, a) => sum + a.co2, 0)
        .toFixed(2)
    );
  },

  getThisWeekTotal: () => {
    const activities = get().activities;
    const now = new Date();
    const weekAgo = new Date(now);
    weekAgo.setDate(weekAgo.getDate() - 7);
    return parseFloat(
      activities
        .filter(a => new Date(a.timestamp) >= weekAgo)
        .reduce((sum, a) => sum + a.co2, 0)
        .toFixed(2)
    );
  },

  getLastWeekTotal: () => {
    const activities = get().activities;
    const now = new Date();
    const weekAgo = new Date(now);
    weekAgo.setDate(weekAgo.getDate() - 7);
    const twoWeeksAgo = new Date(now);
    twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);
    return parseFloat(
      activities
        .filter(a => {
          const d = new Date(a.timestamp);
          return d >= twoWeeksAgo && d < weekAgo;
        })
        .reduce((sum, a) => sum + a.co2, 0)
        .toFixed(2)
    );
  },

  getTopCategory: () => {
    const totals = get().getCategoryTotals();
    let top = 'Transport';
    let max = 0;
    Object.entries(totals).forEach(([cat, val]) => {
      if (val > max) {
        max = val;
        top = cat;
      }
    });
    return { category: top, total: max };
  },

  getThisWeekActivities: () => {
    const activities = get().activities;
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    return activities.filter(a => new Date(a.timestamp) >= startOfWeek);
  },

  toggleChallenge: (challengeId) => {
    const joined = get().joinedChallenges;
    let newJoined;
    if (joined.includes(challengeId)) {
      newJoined = joined.filter(id => id !== challengeId);
    } else {
      newJoined = [...joined, challengeId];
    }
    set({ joinedChallenges: newJoined });
    saveState({ ...get(), joinedChallenges: newJoined });
  },
}));

export default useStore;
