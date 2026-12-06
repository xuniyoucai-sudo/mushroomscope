import assert from "node:assert/strict";
import test from "node:test";
import { mushroomFoods, mushroomNutrients } from "../src/lib/mushroom-nutrition.mjs";

test("reference portions agree with gram input and preserve missing values", () => {
  for (const food of mushroomFoods) {
    assert.deepEqual(mushroomNutrients(food, 100, "g"), food.per100g);
    assert.deepEqual(mushroomNutrients(food, 1, "servings"), mushroomNutrients(food, food.portionGrams, "g"));
  }
  assert.equal(mushroomNutrients(mushroomFoods[2], 1, "servings").kcal, null);
  assert.equal(mushroomNutrients(mushroomFoods[0], 0, "g").protein, 0);
});

test("rejects unsupported units and unsafe numeric inputs", () => {
  for (const [amount, unit] of [[1, "oz"], [-1, "g"], [Infinity, "g"], [10001, "g"]]) {
    assert.throws(() => mushroomNutrients(mushroomFoods[0], amount, unit), RangeError);
  }
});
