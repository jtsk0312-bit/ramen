import { create } from "zustand";
import {
  CUSTOMER_PATIENCE_SEC,
  GAME_DURATION_SEC,
} from "@/lib/game/constants";
import { RECIPES, getRecipeById } from "@/lib/game/recipes";
import { calcComboMultiplier, calcDishScore } from "@/lib/game/score";
import { playSound } from "@/lib/game/sound";
import type {
  CookActionLog,
  CookActionType,
  CookLog,
  CookingPot,
  NoodleType,
  Order,
  SoupType,
  ToppingType,
} from "@/types/game";

const BOIL_REQUIRED_SEC = 5;
const DEFAULT_OPTIMAL_COOK_SEC = 20;
const OVERCOOK_EXTRA_SEC = 15;
const UNDERBOILED_PENALTY = 50;
const CUSTOMER_LEFT_PENALTY = 50;
const MAX_WATER_ML = 800;
const MAX_ORDERS = 3;

function createInitialPot(id: 0 | 1): CookingPot {
  return {
    id,
    status: "empty",
    waterMl: 0,
    noodle: null,
    soup: null,
    toppings: [],
    isBurnerOn: false,
    heatElapsedSec: 0,
    cookElapsedSec: 0,
    warningMessage: null,
    penaltyPoints: 0,
    lastNoodleAddedAt: null,
  };
}

function createLog(
  action: CookActionType,
  potIndex: 0 | 1,
  value?: string | number | Record<string, unknown>
): CookActionLog {
  return {
    action,
    potIndex,
    timestamp: Date.now(),
    value,
  };
}

function randomSpawnInterval(): number {
  return 10 + Math.random() * 7; // 10~17초
}

function pickRecipeByElapsed(elapsedSec: number) {
  const progress = Math.min(1, elapsedSec / GAME_DURATION_SEC);
  const weights = RECIPES.map((r) => {
    if (r.difficulty === 1) return Math.max(0.2, 1.5 - progress * 1.1);
    if (r.difficulty === 2) return 0.8 + progress * 0.6;
    return 0.2 + progress * 1.4;
  });
  const total = weights.reduce((sum, w) => sum + w, 0);
  let rand = Math.random() * total;
  for (let i = 0; i < RECIPES.length; i++) {
    rand -= weights[i];
    if (rand <= 0) return RECIPES[i];
  }
  return RECIPES[0];
}

function createOrder(elapsedSec: number, customerNumber: number): Order {
  const recipe = pickRecipeByElapsed(elapsedSec);
  const now = Date.now();
  return {
    id: `order-${now}-${Math.random().toString(36).slice(2, 6)}`,
    recipeId: recipe.id,
    customerName: `손님 ${customerNumber}`,
    createdAt: now,
    expiresAt: now + CUSTOMER_PATIENCE_SEC * 1000,
    patienceSec: CUSTOMER_PATIENCE_SEC,
  };
}

export interface ServeFeedback {
  id: number;
  customerName: string;
  stars: 1 | 2 | 3;
  comment: string;
  score: number;
  revenue: number;
  combo: number;
  multiplier: number;
}

export interface BestDishInfo {
  recipeName: string;
  score: number;
}

interface GameState {
  timeLeftSec: number;
  score: number;
  revenue: number;
  isPaused: boolean;
  selectedPotIndex: 0 | 1;
  pots: [CookingPot, CookingPot];
  orders: Order[];
  selectedOrderId: string | null;
  nextSpawnInSec: number;
  customerCounter: number;
  leftCustomerCount: number;
  starsSum: number;
  combo: number;
  bestDish: BestDishInfo | null;
  toastMessage: string | null;
  serveFeedback: ServeFeedback | null;
  cookLogs: CookLog[];
  actionLogs: CookActionLog[];

  selectPot: (potIndex: 0 | 1) => void;
  selectOrder: (orderId: string | null) => void;
  clearToast: () => void;
  clearServeFeedback: () => void;
  setPaused: (paused: boolean) => void;
  togglePause: () => void;
  resetGame: () => void;
  startPouring: (potIndex: 0 | 1) => void;
  pourWaterTick: (potIndex: 0 | 1, amountMl: number) => void;
  stopPouring: (potIndex: 0 | 1) => void;
  toggleBurner: (potIndex: 0 | 1) => void;
  addNoodle: (noodle: NoodleType) => void;
  addSoup: (soup: SoupType) => void;
  addTopping: (topping: ToppingType) => void;
  platePot: (potIndex?: 0 | 1) => void;
  discardPot: (potIndex?: 0 | 1) => void;
  serveOrder: (orderId?: string, potIndex?: 0 | 1) => void;
  tick: (deltaSec: number) => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  timeLeftSec: GAME_DURATION_SEC,
  score: 0,
  revenue: 0,
  isPaused: false,
  selectedPotIndex: 0,
  pots: [createInitialPot(0), createInitialPot(1)],
  orders: [],
  selectedOrderId: null,
  nextSpawnInSec: 1,
  customerCounter: 0,
  leftCustomerCount: 0,
  starsSum: 0,
  combo: 0,
  bestDish: null,
  toastMessage: null,
  serveFeedback: null,
  cookLogs: [],
  actionLogs: [],

  selectPot: (potIndex) => set({ selectedPotIndex: potIndex }),

  selectOrder: (orderId) => set({ selectedOrderId: orderId }),

  clearToast: () => set({ toastMessage: null }),

  clearServeFeedback: () => set({ serveFeedback: null }),

  setPaused: (paused) => set({ isPaused: paused }),

  togglePause: () => set((state) => ({ isPaused: !state.isPaused })),

  resetGame: () =>
    set({
      timeLeftSec: GAME_DURATION_SEC,
      score: 0,
      revenue: 0,
      isPaused: false,
      selectedPotIndex: 0,
      pots: [createInitialPot(0), createInitialPot(1)],
      orders: [createOrder(0, 1)],
      selectedOrderId: null,
      nextSpawnInSec: randomSpawnInterval(),
      customerCounter: 1,
      leftCustomerCount: 0,
      starsSum: 0,
      combo: 0,
      bestDish: null,
      toastMessage: null,
      serveFeedback: null,
      cookLogs: [],
      actionLogs: [],
    }),

  startPouring: (potIndex) =>
    set((state) => {
      const pots = [...state.pots] as [CookingPot, CookingPot];
      const pot = pots[potIndex];
      if (pot.status === "plated") return state;

      playSound("pour");
      pots[potIndex] = {
        ...pot,
        status: "pouring",
        warningMessage: null,
      };
      return { pots, selectedPotIndex: potIndex };
    }),

  pourWaterTick: (potIndex, amountMl) =>
    set((state) => {
      const pots = [...state.pots] as [CookingPot, CookingPot];
      const pot = pots[potIndex];
      const nextWater = Math.min(MAX_WATER_ML, pot.waterMl + amountMl);
      pots[potIndex] = {
        ...pot,
        status: "pouring",
        waterMl: nextWater,
      };
      return { pots };
    }),

  stopPouring: (potIndex) =>
    set((state) => {
      const pots = [...state.pots] as [CookingPot, CookingPot];
      const pot = pots[potIndex];
      if (pot.status !== "pouring") return state;

      const nextStatus = pot.isBurnerOn
        ? pot.heatElapsedSec >= BOIL_REQUIRED_SEC
          ? "boiling"
          : "heating"
        : pot.waterMl > 0
          ? "pouring"
          : "empty";

      pots[potIndex] = {
        ...pot,
        status: nextStatus,
      };

      return {
        pots,
        actionLogs: [
          ...state.actionLogs,
          createLog("POUR_WATER", potIndex, pot.waterMl),
        ],
      };
    }),

  toggleBurner: (potIndex) =>
    set((state) => {
      const pots = [...state.pots] as [CookingPot, CookingPot];
      const pot = pots[potIndex];
      const logs = [...state.actionLogs];

      if (!pot.isBurnerOn) {
        if (pot.waterMl <= 0) {
          pots[potIndex] = {
            ...pot,
            warningMessage: "먼저 물을 부어주세요!",
          };
          return { pots, selectedPotIndex: potIndex };
        }

        const nextStatus =
          pot.noodle || pot.soup
            ? "cooking"
            : pot.heatElapsedSec >= BOIL_REQUIRED_SEC
              ? "boiling"
              : "heating";

        pots[potIndex] = {
          ...pot,
          isBurnerOn: true,
          status: nextStatus,
          warningMessage: null,
        };
        logs.push(createLog("TURN_ON_BURNER", potIndex));
      } else {
        const nextStatus =
          pot.status === "cooking" || pot.status === "overcooked"
            ? "done"
            : pot.status;

        pots[potIndex] = {
          ...pot,
          isBurnerOn: false,
          status: nextStatus,
        };
        logs.push(createLog("TURN_OFF_BURNER", potIndex, pot.cookElapsedSec));
      }

      return { pots, actionLogs: logs, selectedPotIndex: potIndex };
    }),

  addNoodle: (noodle) =>
    set((state) => {
      const potIndex = state.selectedPotIndex;
      const pots = [...state.pots] as [CookingPot, CookingPot];
      const pot = pots[potIndex];
      const logs = [...state.actionLogs];

      if (pot.waterMl <= 0) {
        pots[potIndex] = {
          ...pot,
          warningMessage: "먼저 물을 부어주세요!",
        };
        return { pots };
      }

      const isBoiled =
        pot.status === "boiling" ||
        pot.status === "cooking" ||
        pot.heatElapsedSec >= BOIL_REQUIRED_SEC;

      let nextScore = state.score;
      let warningMessage: string | null = null;
      let penaltyPoints = pot.penaltyPoints;

      if (!isBoiled) {
        warningMessage = "덜 끓었어요! (-50점)";
        nextScore = Math.max(0, state.score - UNDERBOILED_PENALTY);
        penaltyPoints += UNDERBOILED_PENALTY;
        logs.push(createLog("UNDERBOILED_PENALTY", potIndex, UNDERBOILED_PENALTY));
      }

      logs.push(createLog("ADD_NOODLE", potIndex, noodle));
      playSound("noodle");

      pots[potIndex] = {
        ...pot,
        noodle,
        status: pot.isBurnerOn ? "cooking" : pot.status,
        warningMessage,
        penaltyPoints,
        lastNoodleAddedAt: Date.now(),
      };

      return { pots, score: nextScore, actionLogs: logs };
    }),

  addSoup: (soup) =>
    set((state) => {
      const potIndex = state.selectedPotIndex;
      const pots = [...state.pots] as [CookingPot, CookingPot];
      const pot = pots[potIndex];

      if (pot.waterMl <= 0) {
        pots[potIndex] = {
          ...pot,
          warningMessage: "먼저 물을 부어주세요!",
        };
        return { pots };
      }

      pots[potIndex] = {
        ...pot,
        soup,
        status:
          pot.isBurnerOn && pot.status === "boiling" ? "cooking" : pot.status,
        warningMessage: null,
      };

      return {
        pots,
        actionLogs: [...state.actionLogs, createLog("ADD_SOUP", potIndex, soup)],
      };
    }),

  addTopping: (topping) =>
    set((state) => {
      const potIndex = state.selectedPotIndex;
      const pots = [...state.pots] as [CookingPot, CookingPot];
      const pot = pots[potIndex];

      const canAddTopping =
        pot.status === "boiling" ||
        pot.status === "cooking" ||
        pot.status === "overcooked";

      if (!canAddTopping) {
        pots[potIndex] = {
          ...pot,
          warningMessage: "물이 끓는 중일 때 토핑을 넣을 수 있어요!",
        };
        return { pots };
      }

      const order = pot.toppings.length + 1;
      const addedAtSec = Number(pot.cookElapsedSec.toFixed(1));

      pots[potIndex] = {
        ...pot,
        toppings: [...pot.toppings, { topping, order, addedAtSec }],
        warningMessage: null,
      };

      return {
        pots,
        actionLogs: [
          ...state.actionLogs,
          createLog("ADD_TOPPING", potIndex, { topping, order, addedAtSec }),
        ],
      };
    }),

  platePot: (targetIndex) =>
    set((state) => {
      const potIndex = targetIndex ?? state.selectedPotIndex;
      const pots = [...state.pots] as [CookingPot, CookingPot];
      const pot = pots[potIndex];

      if (pot.status === "empty" || pot.waterMl <= 0) {
        return state;
      }

      pots[potIndex] = {
        ...pot,
        isBurnerOn: false,
        status: "plated",
        warningMessage: null,
      };

      return {
        pots,
        actionLogs: [...state.actionLogs, createLog("PLATE_POT", potIndex)],
      };
    }),

  discardPot: (targetIndex) =>
    set((state) => {
      const potIndex = targetIndex ?? state.selectedPotIndex;
      const pots = [...state.pots] as [CookingPot, CookingPot];
      pots[potIndex] = createInitialPot(potIndex);

      return {
        pots,
        actionLogs: [...state.actionLogs, createLog("DISCARD_POT", potIndex)],
      };
    }),

  serveOrder: (targetOrderId, targetPotIndex) =>
    set((state) => {
      const orderId =
        targetOrderId ?? state.selectedOrderId ?? state.orders[0]?.id;
      if (!orderId) {
        return { toastMessage: "서빙할 손님이 없어요!" };
      }

      const order = state.orders.find((o) => o.id === orderId);
      if (!order) return state;

      const potIndex = targetPotIndex ?? state.selectedPotIndex;
      const pot = state.pots[potIndex];

      if (pot.status === "empty" || pot.waterMl <= 0) {
        return { toastMessage: "먼저 라면을 조리해주세요!" };
      }

      const recipe = getRecipeById(order.recipeId);
      if (!recipe) return state;

      const result = calcDishScore(pot, recipe, order.patienceSec);
      const nextCombo = result.stars === 3 ? state.combo + 1 : 0;
      const multiplier = calcComboMultiplier(nextCombo);
      const finalDishScore = Math.round(result.score * multiplier);
      playSound("serve");

      if (result.stars === 3 && typeof window !== "undefined") {
        try {
          const raw = window.localStorage.getItem("inu_ramen_master_recipes");
          const prev = raw ? (JSON.parse(raw) as string[]) : [];
          if (!prev.includes(recipe.id)) {
            window.localStorage.setItem(
              "inu_ramen_master_recipes",
              JSON.stringify([...prev, recipe.id])
            );
          }
        } catch {
          // ignore storage errors
        }
      }

      const pots = [...state.pots] as [CookingPot, CookingPot];
      pots[potIndex] = createInitialPot(potIndex);

      const remainingOrders = state.orders.filter((o) => o.id !== order.id);
      const cookLog: CookLog = {
        orderId: order.id,
        recipeId: order.recipeId,
        waterMl: pot.waterMl,
        noodle: pot.noodle,
        soup: pot.soup,
        toppings: pot.toppings.map((t) => t.topping),
        cookTimeSec: Number(pot.cookElapsedSec.toFixed(1)),
        remainingPatienceSec: Number(order.patienceSec.toFixed(1)),
        servedAt: Date.now(),
      };

      const nextBestDish =
        !state.bestDish || finalDishScore >= state.bestDish.score
          ? { recipeName: recipe.name, score: finalDishScore }
          : state.bestDish;

      return {
        pots,
        orders: remainingOrders,
        selectedOrderId:
          state.selectedOrderId === order.id ? null : state.selectedOrderId,
        score: state.score + finalDishScore,
        revenue: state.revenue + result.revenue,
        starsSum: state.starsSum + result.stars,
        combo: nextCombo,
        bestDish: nextBestDish,
        cookLogs: [...state.cookLogs, cookLog],
        actionLogs: [
          ...state.actionLogs,
          createLog("SERVE_ORDER", potIndex, {
            orderId: order.id,
            recipeId: order.recipeId,
            score: finalDishScore,
            revenue: result.revenue,
          }),
        ],
        serveFeedback: {
          id: Date.now(),
          customerName: order.customerName ?? "손님",
          stars: result.stars,
          comment: result.comment,
          score: finalDishScore,
          revenue: result.revenue,
          combo: nextCombo,
          multiplier,
        },
      };
    }),

  tick: (deltaSec) => {
    const state = get();
    if (state.isPaused || state.timeLeftSec <= 0) return;

    const nextTimeLeft = Math.max(0, state.timeLeftSec - deltaSec);
    const elapsedSec = GAME_DURATION_SEC - nextTimeLeft;
    const logs = [...state.actionLogs];

    // 1. 냄비 타이머 업데이트
    const nextPots = state.pots.map((pot, idx) => {
      const potIndex = idx as 0 | 1;
      if (!pot.isBurnerOn) return pot;

      if (pot.status === "heating") {
        const nextHeat = pot.heatElapsedSec + deltaSec;
        if (nextHeat >= BOIL_REQUIRED_SEC) {
          logs.push(createLog("BOIL_READY", potIndex));
          playSound("boil");
          return {
            ...pot,
            heatElapsedSec: nextHeat,
            status: "boiling" as const,
          };
        }
        return {
          ...pot,
          heatElapsedSec: nextHeat,
        };
      }

      if (pot.status === "cooking") {
        const nextCook = pot.cookElapsedSec + deltaSec;
        const overcookThreshold = DEFAULT_OPTIMAL_COOK_SEC + OVERCOOK_EXTRA_SEC;
        if (nextCook >= overcookThreshold) {
          logs.push(
            createLog("OVERCOOKED", potIndex, Number(nextCook.toFixed(1)))
          );
          return {
            ...pot,
            cookElapsedSec: nextCook,
            status: "overcooked" as const,
            warningMessage: "불었어요!",
          };
        }
        return {
          ...pot,
          cookElapsedSec: nextCook,
        };
      }

      return pot;
    }) as [CookingPot, CookingPot];

    // 2. 손님 대기시간 감소 & 이탈 처리
    let nextScore = state.score;
    let leftCustomerCount = state.leftCustomerCount;
    let toastMessage = state.toastMessage;
    const survivingOrders: Order[] = [];

    for (const order of state.orders) {
      const nextPatience = order.patienceSec - deltaSec;
      if (nextPatience <= 0) {
        nextScore = Math.max(0, nextScore - CUSTOMER_LEFT_PENALTY);
        leftCustomerCount += 1;
        toastMessage = "-50점, 손님이 떠났어요";
        playSound("angry");
      } else {
        survivingOrders.push({ ...order, patienceSec: nextPatience });
      }
    }

    // 3. 손님 랜덤 등장 (8~15초 간격, 최대 3명)
    let nextSpawnInSec = state.nextSpawnInSec - deltaSec;
    let customerCounter = state.customerCounter;

    if (nextSpawnInSec <= 0) {
      if (survivingOrders.length < MAX_ORDERS) {
        customerCounter += 1;
        survivingOrders.push(createOrder(elapsedSec, customerCounter));
      }
      nextSpawnInSec = randomSpawnInterval();
    }

    if (nextTimeLeft === 0 && state.timeLeftSec > 0) {
      playSound("finish");
    }

    set({
      timeLeftSec: nextTimeLeft,
      score: nextScore,
      pots: nextPots,
      orders: survivingOrders,
      nextSpawnInSec,
      customerCounter,
      leftCustomerCount,
      toastMessage,
      actionLogs: logs,
    });
  },
}));
