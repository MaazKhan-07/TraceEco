export const FACTORS = {
  car_petrol: 0.21,      // per km
  bus: 0.089,            // per km
  train: 0.041,          // per km
  flight: 0.255,         // per km
  bicycle: 0,
  beef: 6.61,            // per meal
  chicken: 1.26,
  vegetarian: 0.70,
  vegan: 0.50,
  ac: 1.23,              // per hour
  washing_machine: 0.41,
  lights: 0.082,
  electronics: 44,       // per item
  clothing: 10,
  delivery: 0.5,
  landfill: 0.57,        // per kg
  recycled: 0.02,
};

export const CATEGORIES = {
  Transport: [
    { label: 'Car (petrol)', key: 'car_petrol', unit: 'km' },
    { label: 'Bus', key: 'bus', unit: 'km' },
    { label: 'Train', key: 'train', unit: 'km' },
    { label: 'Flight', key: 'flight', unit: 'km' },
    { label: 'Bicycle', key: 'bicycle', unit: 'km' },
  ],
  Food: [
    { label: 'Beef', key: 'beef', unit: 'meals' },
    { label: 'Chicken', key: 'chicken', unit: 'meals' },
    { label: 'Vegetarian', key: 'vegetarian', unit: 'meals' },
    { label: 'Vegan', key: 'vegan', unit: 'meals' },
  ],
  Energy: [
    { label: 'AC', key: 'ac', unit: 'hours' },
    { label: 'Washing Machine', key: 'washing_machine', unit: 'hours' },
    { label: 'Lights', key: 'lights', unit: 'hours' },
  ],
  Shopping: [
    { label: 'Electronics', key: 'electronics', unit: 'items' },
    { label: 'Clothing', key: 'clothing', unit: 'items' },
    { label: 'Delivery', key: 'delivery', unit: 'items' },
  ],
  Waste: [
    { label: 'Landfill', key: 'landfill', unit: 'kg' },
    { label: 'Recycled', key: 'recycled', unit: 'kg' },
  ],
};

export const CATEGORY_COLORS = {
  Transport: '#2D6A4F',
  Food: '#52B788',
  Energy: '#40916C',
  Shopping: '#74C69D',
  Waste: '#95D5B2',
};

export function calculateCO2(subtype, amount) {
  const factor = FACTORS[subtype] || 0;
  return parseFloat((factor * amount).toFixed(3));
}
