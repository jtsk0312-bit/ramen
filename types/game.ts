export type NoodleType = "일반" | "짜장" | "우동";

export type SoupType = "라면" | "짜장" | "짬뽕";

export type ToppingType =
  | "계란"
  | "파"
  | "치즈"
  | "떡"
  | "만두"
  | "새우"
  | "김치";

export type Difficulty = 1 | 2 | 3;

export interface Recipe {
  id: string;
  name: string;
  waterMl: number;
  noodle: NoodleType;
  soup: SoupType;
  requiredToppings: ToppingType[];
  optimalCookTimeSec: number;
  basePrice: number;
  difficulty: Difficulty;
}

export interface Order {
  id: string;
  recipeId: string;
  customerName?: string;
  createdAt: number;
  expiresAt: number;
  patienceSec: number;
}

export type PotStatus =
  | "empty"
  | "pouring"
  | "heating"
  | "boiling"
  | "cooking"
  | "overcooked"
  | "done"
  | "plated";

export interface ToppingRecord {
  topping: ToppingType;
  order: number;
  addedAtSec: number;
}

export interface CookingPot {
  id: 0 | 1;
  status: PotStatus;
  waterMl: number;
  noodle: NoodleType | null;
  soup: SoupType | null;
  toppings: ToppingRecord[];
  isBurnerOn: boolean;
  heatElapsedSec: number;
  cookElapsedSec: number;
  warningMessage: string | null;
  penaltyPoints: number;
  lastNoodleAddedAt: number | null;
}

export type CookActionType =
  | "POUR_WATER"
  | "TURN_ON_BURNER"
  | "BOIL_READY"
  | "ADD_NOODLE"
  | "ADD_SOUP"
  | "ADD_TOPPING"
  | "UNDERBOILED_PENALTY"
  | "OVERCOOKED"
  | "TURN_OFF_BURNER"
  | "PLATE_POT"
  | "DISCARD_POT"
  | "SERVE_ORDER";

export interface CookActionLog {
  action: CookActionType;
  potIndex: 0 | 1;
  timestamp: number;
  value?: string | number | Record<string, unknown>;
}

export interface CookLog {
  orderId: string;
  recipeId: string;
  waterMl: number;
  noodle: NoodleType | null;
  soup: SoupType | null;
  toppings: ToppingType[];
  cookTimeSec: number;
  remainingPatienceSec: number;
  servedAt: number;
}

export interface GameResult {
  nickname: string;
  totalScore: number;
  servedCount: number;
  perfectCount: number;
  failedCount: number;
  maxCombo: number;
  cookLogs: CookLog[];
  actionLogs: CookActionLog[];
  playedAt: number;
}
