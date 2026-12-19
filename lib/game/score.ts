import {
  COOK_TIME_TOLERANCE_SEC,
  CUSTOMER_PATIENCE_SEC,
  WATER_TOLERANCE_ML,
} from "@/lib/game/constants";
import type { CookingPot, Recipe } from "@/types/game";

export interface DishScoreResult {
  score: number;
  stars: 1 | 2 | 3;
  comment: string;
  revenue: number;
  tip: number;
}

export function calcComboMultiplier(combo: number): number {
  if (combo >= 3) return 1.5;
  if (combo === 2) return 1.2;
  return 1.0;
}

export function calcDishScore(
  pot: CookingPot,
  recipe: Recipe,
  remainingPatienceSec: number
): DishScoreResult {
  if (pot.noodle !== recipe.noodle || pot.soup !== recipe.soup) {
    return {
      score: 0,
      stars: 1,
      comment: "주문한 라면이 아니에요…",
      revenue: 0,
      tip: 0,
    };
  }

  // 1. 물 양 정확도 (30점)
  const waterDiff = Math.abs(pot.waterMl - recipe.waterMl);
  const waterScore =
    waterDiff <= WATER_TOLERANCE_ML
      ? Math.round(30 * (1 - waterDiff / (WATER_TOLERANCE_ML * 2)))
      : Math.max(0, Math.round(15 - (waterDiff - WATER_TOLERANCE_ML) / 20));

  // 2. 조리시간 정확도 (30점)
  const timeDiff = Math.abs(pot.cookElapsedSec - recipe.optimalCookTimeSec);
  const timeScore =
    timeDiff <= COOK_TIME_TOLERANCE_SEC
      ? Math.round(30 * (1 - timeDiff / (COOK_TIME_TOLERANCE_SEC * 2)))
      : Math.max(0, Math.round(15 - (timeDiff - COOK_TIME_TOLERANCE_SEC) * 1.5));

  // 3. 필수 토핑 일치 (30점)
  const potToppings = pot.toppings.map((t) => t.topping);
  const matchedCount = recipe.requiredToppings.filter((req) =>
    potToppings.includes(req)
  ).length;
  const toppingScore =
    recipe.requiredToppings.length > 0
      ? Math.round((matchedCount / recipe.requiredToppings.length) * 30)
      : 30;

  // 4. 대기시간 보너스 (최대 10점)
  const patienceRatio = Math.max(
    0,
    Math.min(1, remainingPatienceSec / CUSTOMER_PATIENCE_SEC)
  );
  const patienceBonus = Math.round(patienceRatio * 10);

  const rawScore = waterScore + timeScore + toppingScore + patienceBonus;
  const totalScore = Math.max(0, Math.min(100, rawScore - pot.penaltyPoints));

  const stars: 1 | 2 | 3 = totalScore >= 80 ? 3 : totalScore >= 50 ? 2 : 1;

  let comment = "다음엔 더 맛있게 끓여주세요!";
  if (stars === 3) {
    comment = "완벽해요! 정말 맛있어요!";
  } else if (pot.status === "overcooked" || pot.cookElapsedSec > recipe.optimalCookTimeSec + COOK_TIME_TOLERANCE_SEC) {
    comment = "좀 불었네요…";
  } else if (stars === 2) {
    comment = "괜찮네요! 잘 먹었습니다.";
  }

  const tip = stars === 3 ? 500 : 0;
  const revenue = Math.round(recipe.basePrice * (totalScore / 100)) + tip;

  return {
    score: totalScore,
    stars,
    comment,
    revenue,
    tip,
  };
}
