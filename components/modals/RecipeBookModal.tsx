"use client";

import { useEffect, useState } from "react";
import { RECIPES } from "@/lib/game/recipes";

export const MASTER_RECIPES_KEY = "inu_ramen_master_recipes";

interface RecipeBookModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const RECIPE_EMOJI: Record<string, string> = {
  "basic-ramen": "🍜",
  "egg-ramen": "🥚",
  "cheese-ramen": "🧀",
  "jjajang-ramen": "🥢",
  "seafood-jjamppong-ramen": "🦐",
  "tteok-ramen": "🍡",
};

export function RecipeBookModal({ isOpen, onClose }: RecipeBookModalProps) {
  const [masterIds, setMasterIds] = useState<string[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    try {
      const raw = window.localStorage.getItem(MASTER_RECIPES_KEY);
      if (raw) {
        setMasterIds(JSON.parse(raw) as string[]);
      }
    } catch {
      setMasterIds([]);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-3xl bg-[#FFFDF8] border-4 border-[#231815] shadow-[0_10px_0_#231815] p-6 flex flex-col gap-4 max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b-2 border-[#FDE68A] pb-3">
          <h2 className="text-xl font-black text-[#231815]">📖 라면 레시피 도감</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="모달 닫기"
            className="w-8 h-8 rounded-full bg-[#FFE6D5] border-2 border-[#231815] font-black text-sm flex items-center justify-center hover:bg-[#FDBA74] cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-3 pr-1">
          {RECIPES.map((recipe) => {
            const isMaster = masterIds.includes(recipe.id);

            return (
              <div
                key={recipe.id}
                className="rounded-2xl bg-[#FFF3E0] border-2 border-[#231815] p-4 flex flex-col gap-2 relative"
              >
                {isMaster && (
                  <span className="absolute top-3 right-3 rounded-full bg-[#E6482E] text-white border border-[#231815] px-2.5 py-0.5 text-[11px] font-black">
                    마스터
                  </span>
                )}

                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-white border-2 border-[#231815] flex items-center justify-center text-2xl">
                    {RECIPE_EMOJI[recipe.id] ?? "🍜"}
                  </div>
                  <div>
                    <h3 className="text-base font-black text-[#231815]">
                      {recipe.name}
                    </h3>
                    <p className="text-xs font-bold text-[#F59E0B]">
                      난이도 {"★".repeat(recipe.difficulty)}
                      {"☆".repeat(3 - recipe.difficulty)}
                    </p>
                  </div>
                </div>

                <div className="text-xs font-bold text-[#3F2E26] flex flex-wrap gap-x-3 gap-y-1">
                  <span>💧 물 {recipe.waterMl}ml</span>
                  <span>⏱ 조리 {recipe.optimalCookTimeSec}초</span>
                  <span>🍜 {recipe.noodle}면 · {recipe.soup}스프</span>
                </div>

                <div className="flex flex-wrap gap-1 mt-1">
                  {recipe.requiredToppings.map((t) => (
                    <span
                      key={t}
                      className="text-[11px] font-bold bg-white border border-[#F59E0B] rounded-md px-2 py-0.5 text-[#231815]"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
