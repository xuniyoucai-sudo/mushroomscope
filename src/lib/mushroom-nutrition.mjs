export const mushroomFoods = [
  {
    id: "169251", name: "White button, raw", portion: "1 cup, pieces or slices", portionGrams: 70,
    source: "https://fdc.nal.usda.gov/food-details/169251/nutrients",
    per100g: { kcal: 22, protein: 3.09, fiber: 1 },
  },
  {
    id: "169255", name: "Portobello, raw", portion: "1 whole piece", portionGrams: 84,
    source: "https://fdc.nal.usda.gov/food-details/169255/nutrients",
    per100g: { kcal: 22, protein: 2.11, fiber: 1.3 },
  },
  {
    id: "NDB-11261", name: "White button, boiled and drained without salt",
    portion: "1 cup pieces", portionGrams: 156,
    source: "https://www.ars.usda.gov/ARSUserFiles/80400535/Data/SR/SR28/reports/sr28fg11.pdf#page=1040",
    per100g: { kcal: null, protein: 2.17, fiber: 2.2 },
  },
];

export function mushroomNutrients(food, amount, unit) {
  const weight = unit === "servings" ? amount * food.portionGrams : unit === "g" ? amount : NaN;
  if (!Number.isFinite(weight) || weight < 0 || weight > 10000) throw new RangeError("Enter a weight between 0 and 10,000 g.");
  return Object.fromEntries(Object.entries(food.per100g).map(([nutrient, value]) => [
    nutrient, value === null ? null : value * weight / 100,
  ]));
}
