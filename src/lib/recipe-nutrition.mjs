export const nutrientFields = [
  ['calories', 'Calories', 'kcal'],
  ['proteinContent', 'Protein', 'g'],
  ['fatContent', 'Total fat', 'g'],
  ['carbohydrateContent', 'Total carbohydrates', 'g'],
  ['fiberContent', 'Fiber', 'g'],
  ['sugarContent', 'Sugar', 'g'],
  ['sodiumContent', 'Sodium', 'mg'],
];

export function calculateRecipeNutrition(recipe, evidence, foods) {
  const servings = recipe.recipeYield.match(/^(\d+)\s+(?:(?:side(?:-dish)?|generous)\s+)?servings?\b/i);
  if (!servings || Number(servings[1]) !== evidence.servings || evidence.servings < 1) {
    throw new Error('Nutrition evidence servings must match the published yield');
  }
  if (evidence.inputs.length !== recipe.ingredients.length) {
    throw new Error('Every ingredient needs a nutrition input or a documented exclusion');
  }

  const totals = new Map(nutrientFields.map(([key]) => [key, 0]));
  const sources = new Map();
  for (const [index, input] of evidence.inputs.entries()) {
    if (input.ingredient !== recipe.ingredients[index]) {
      throw new Error(`Stale nutrition evidence for ingredient ${index + 1}`);
    }
    if ('exclude' in input) {
      for (const key of input.unknown) totals.delete(key);
      continue;
    }
    const food = foods[input.food];
    if (!food || !/^https:\/\//.test(food.url) || !Number.isFinite(food.basis) || food.basis <= 0 ||
        food.unit !== input.unit || !Number.isFinite(input.amount) || input.amount <= 0) {
      throw new Error(`Invalid nutrition quantity, unit or source for ${input.ingredient}`);
    }
    sources.set(food.url, food.name);
    for (const [key, total] of totals) {
      const value = food.nutrients[key];
      if (!Number.isFinite(value) || value < 0) totals.delete(key);
      else totals.set(key, total + (value * input.amount / food.basis));
    }
  }

  const rows = nutrientFields.flatMap(([key, label, unit]) => {
    const value = totals.get(key);
    const precision = unit === 'g' ? 10 : 1;
    const rounded = Math.round((value ?? 0) / evidence.servings * precision) / precision;
    return rounded > 0 ? [{ key, label, value: `${rounded} ${unit}` }] : [];
  });
  return { rows, sources: [...sources].map(([url, name]) => ({ url, name })),
    schema: Object.fromEntries(rows.map(({ key, value }) => [key, value])) };
}
