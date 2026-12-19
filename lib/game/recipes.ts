import type { Recipe } from "@/types/game";

export const RECIPES: readonly Recipe[] = [
  {
    id: "basic-ramen",
    name: "기본 라면",
    waterMl: 550,
    noodle: "일반",
    soup: "라면",
    requiredToppings: ["파"],
    optimalCookTimeSec: 20,
    basePrice: 4000,
    difficulty: 1,
  },
  {
    id: "jjajang-ramen",
    name: "짜장 라면",
    waterMl: 350,
    noodle: "짜장",
    soup: "짜장",
    requiredToppings: [],
    optimalCookTimeSec: 30,
    basePrice: 5500,
    difficulty: 1,
  },
  {
    id: "cheese-ramen",
    name: "치즈 라면",
    waterMl: 500,
    noodle: "일반",
    soup: "라면",
    requiredToppings: ["치즈", "파"],
    optimalCookTimeSec: 25,
    basePrice: 5000,
    difficulty: 2,
  },
  {
    id: "egg-ramen",
    name: "계란 라면",
    waterMl: 550,
    noodle: "일반",
    soup: "라면",
    requiredToppings: ["계란", "파"],
    optimalCookTimeSec: 25,
    basePrice: 4500,
    difficulty: 2,
  },
  {
    id: "seafood-jjamppong-ramen",
    name: "해물 짬뽕 라면",
    waterMl: 600,
    noodle: "우동",
    soup: "짬뽕",
    requiredToppings: ["새우", "파", "만두"],
    optimalCookTimeSec: 35,
    basePrice: 6500,
    difficulty: 3,
  },
  {
    id: "tteok-ramen",
    name: "떡라면",
    waterMl: 550,
    noodle: "일반",
    soup: "라면",
    requiredToppings: ["떡", "계란", "파"],
    optimalCookTimeSec: 30,
    basePrice: 5500,
    difficulty: 2,
  },
];

export function getRecipeById(recipeId: string): Recipe | undefined {
  return RECIPES.find((recipe) => recipe.id === recipeId);
}
