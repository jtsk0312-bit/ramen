import type { NoodleType, SoupType, ToppingType } from "@/types/game";

export const GAME_DURATION_SEC = 180;
export const CUSTOMER_PATIENCE_SEC = 50;
export const WATER_TOLERANCE_ML = 80;
export const COOK_TIME_TOLERANCE_SEC = 12;

export const NOODLE_TYPES: readonly NoodleType[] = ["일반", "짜장", "우동"];

export const SOUP_TYPES: readonly SoupType[] = ["라면", "짜장", "짬뽕"];

export const TOPPING_TYPES: readonly ToppingType[] = [
  "계란",
  "파",
  "치즈",
  "떡",
  "만두",
  "새우",
  "김치",
];
