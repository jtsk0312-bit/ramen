"use client";

import {
  NOODLE_TYPES,
  SOUP_TYPES,
  TOPPING_TYPES,
} from "@/lib/game/constants";
import { useGameStore } from "@/store/gameStore";

export function IngredientShelf() {
  const selectedPotIndex = useGameStore((state) => state.selectedPotIndex);
  const addNoodle = useGameStore((state) => state.addNoodle);
  const addSoup = useGameStore((state) => state.addSoup);
  const addTopping = useGameStore((state) => state.addTopping);

  return (
    <section className="rounded-3xl bg-[#FFFDF8] border-3 border-[#231815] shadow-[0_6px_0_#231815] p-4 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-black text-[#231815]">🧺 재료 선반</h2>
        <span className="text-xs font-bold text-[#E6482E]">
          {selectedPotIndex + 1}번 화구 선택됨
        </span>
      </div>

      {/* 면 */}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-extrabold text-[#9A3412]">면 종류</span>
        <div className="grid grid-cols-3 gap-2">
          {NOODLE_TYPES.map((noodle) => (
            <button
              key={noodle}
              type="button"
              onClick={() => addNoodle(noodle)}
              className="rounded-xl bg-[#FFF3E0] hover:bg-[#FDE68A] active:scale-95 border-2 border-[#231815] py-2 text-xs font-extrabold text-[#231815] transition cursor-pointer"
            >
              {noodle}면
            </button>
          ))}
        </div>
      </div>

      {/* 스프 */}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-extrabold text-[#9A3412]">스프</span>
        <div className="grid grid-cols-3 gap-2">
          {SOUP_TYPES.map((soup) => (
            <button
              key={soup}
              type="button"
              onClick={() => addSoup(soup)}
              className="rounded-xl bg-[#FFE6D5] hover:bg-[#FDBA74] active:scale-95 border-2 border-[#231815] py-2 text-xs font-extrabold text-[#231815] transition cursor-pointer"
            >
              {soup} 스프
            </button>
          ))}
        </div>
      </div>

      {/* 토핑 */}
      <div className="flex flex-col gap-2">
        <span className="text-xs font-extrabold text-[#9A3412]">토핑</span>
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-2 gap-2">
          {TOPPING_TYPES.map((topping) => (
            <button
              key={topping}
              type="button"
              onClick={() => addTopping(topping)}
              className="rounded-xl bg-white hover:bg-[#FFF3E0] active:scale-95 border-2 border-[#231815] py-2 text-xs font-extrabold text-[#231815] transition cursor-pointer"
            >
              {topping}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
