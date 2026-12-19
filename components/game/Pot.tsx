"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useGameStore } from "@/store/gameStore";
import type { PotStatus } from "@/types/game";

interface PotProps {
  potIndex: 0 | 1;
}

const STATUS_LABELS: Record<PotStatus, string> = {
  empty: "빈 냄비",
  pouring: "물 붓는 중",
  heating: "데우는 중",
  boiling: "보글보글 끓는 중",
  cooking: "조리 중",
  overcooked: "불었어요!",
  done: "조리 완료",
  plated: "그릇에 담김",
};

function formatCookTime(sec: number): string {
  const total = Math.floor(sec);
  const mins = Math.floor(total / 60)
    .toString()
    .padStart(2, "0");
  const secs = (total % 60).toString().padStart(2, "0");
  return `${mins}:${secs}`;
}

export function Pot({ potIndex }: PotProps) {
  const pot = useGameStore((state) => state.pots[potIndex]);
  const selectedPotIndex = useGameStore((state) => state.selectedPotIndex);
  const selectPot = useGameStore((state) => state.selectPot);
  const startPouring = useGameStore((state) => state.startPouring);
  const pourWaterTick = useGameStore((state) => state.pourWaterTick);
  const stopPouring = useGameStore((state) => state.stopPouring);
  const toggleBurner = useGameStore((state) => state.toggleBurner);

  const pourIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isSelected = selectedPotIndex === potIndex;

  const isBoilingOrCooking =
    pot.status === "boiling" ||
    pot.status === "cooking" ||
    pot.status === "overcooked";
  const showSteam =
    pot.isBurnerOn &&
    (pot.status === "heating" ||
      pot.status === "boiling" ||
      pot.status === "cooking" ||
      pot.status === "overcooked");

  const waterPercent = Math.min(100, Math.round((pot.waterMl / 800) * 100));

  const handlePourStart = () => {
    startPouring(potIndex);
    if (pourIntervalRef.current) clearInterval(pourIntervalRef.current);
    pourIntervalRef.current = setInterval(() => {
      pourWaterTick(potIndex, 25);
    }, 80);
  };

  const handlePourEnd = () => {
    if (pourIntervalRef.current) {
      clearInterval(pourIntervalRef.current);
      pourIntervalRef.current = null;
    }
    stopPouring(potIndex);
  };

  useEffect(() => {
    return () => {
      if (pourIntervalRef.current) {
        clearInterval(pourIntervalRef.current);
      }
    };
  }, []);

  return (
    <div
      draggable={pot.status !== "empty"}
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", String(potIndex));
      }}
      onClick={() => selectPot(potIndex)}
      className={`rounded-2xl p-4 border-3 transition flex flex-col items-center gap-3 cursor-pointer ${
        isSelected
          ? "bg-[#FFF3E0] border-[#E6482E] shadow-[0_4px_0_#E6482E]"
          : "bg-[#FFF8EB] border-[#231815] shadow-[0_4px_0_#231815]"
      }`}
    >
      <div className="w-full flex items-center justify-between">
        <span className="text-xs font-black text-[#231815] bg-white border-2 border-[#231815] rounded-lg px-2 py-0.5">
          {potIndex + 1}번 화구
        </span>
        <span className="text-xs font-extrabold text-[#9A3412] tabular-nums">
          {formatCookTime(pot.cookElapsedSec)}
        </span>
      </div>

      {/* 상태 및 경고 배지 */}
      <div className="w-full flex items-center justify-between gap-2 min-h-6">
        <span
          className={`text-[11px] font-black px-2 py-0.5 rounded-full border ${
            pot.status === "overcooked"
              ? "bg-[#FEE2E2] text-[#DC2626] border-[#DC2626]"
              : "bg-white text-[#231815] border-[#231815]"
          }`}
        >
          {STATUS_LABELS[pot.status]}
        </span>
        {pot.warningMessage && (
          <span className="text-[11px] font-black text-[#DC2626] bg-[#FEE2E2] border border-[#DC2626] rounded-full px-2 py-0.5">
            {pot.warningMessage}
          </span>
        )}
      </div>

      {/* 냄비 그래픽 */}
      <div className="relative w-36 h-32 flex flex-col items-center justify-end">
        {/* 김 나는 효과 (framer-motion) */}
        <AnimatePresence>
          {showSteam && (
            <div className="absolute -top-2 flex gap-3 pointer-events-none">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  initial={{ opacity: 0, y: 6, scale: 0.8 }}
                  animate={{
                    opacity: [0, 0.75, 0],
                    y: [-2, -16, -26],
                    scale: [0.8, 1.15, 0.9],
                  }}
                  transition={{
                    duration: 1.4,
                    repeat: Infinity,
                    delay: i * 0.35,
                  }}
                  className="text-base select-none"
                >
                  ☁️
                </motion.span>
              ))}
            </div>
          )}
        </AnimatePresence>

        {/* 면 넣는 애니메이션 (framer-motion) */}
        <AnimatePresence>
          {pot.lastNoodleAddedAt && (
            <motion.div
              key={pot.lastNoodleAddedAt}
              initial={{ y: -28, opacity: 0, scale: 1.2 }}
              animate={{ y: 6, opacity: [0, 1, 0], scale: 0.9 }}
              transition={{ duration: 0.55 }}
              className="absolute top-3 z-20 text-xl pointer-events-none select-none"
            >
              🍜
            </motion.div>
          )}
        </AnimatePresence>

        {/* 냄비 본체 */}
        <div className="relative w-32 h-22 rounded-b-3xl rounded-t-xl bg-[#D6D3D1] border-3 border-[#231815] overflow-hidden flex flex-col items-center justify-center shadow-inner">
          {/* 물 게이지 */}
          <div
            className="absolute bottom-0 left-0 right-0 transition-all duration-100"
            style={{
              height: `${waterPercent}%`,
              backgroundColor:
                pot.soup === "라면"
                  ? "#FB923C"
                  : pot.soup === "짜장"
                    ? "#57534E"
                    : pot.soup === "짬뽕"
                      ? "#EF4444"
                      : "#60A5FA",
              opacity: 0.75,
            }}
          />

          {/* 보글보글 애니메이션 */}
          {isBoilingOrCooking && (
            <div className="absolute inset-x-3 bottom-2 flex justify-around pointer-events-none">
              {[0, 1, 2, 3].map((b) => (
                <motion.span
                  key={b}
                  animate={{ y: [0, -8, 0], scale: [0.8, 1.2, 0.8] }}
                  transition={{
                    duration: 0.6,
                    repeat: Infinity,
                    delay: b * 0.15,
                  }}
                  className="w-2 h-2 rounded-full bg-white/80 border border-[#231815]/30"
                />
              ))}
            </div>
          )}

          <div className="relative z-10 flex flex-col items-center text-center px-1">
            <span className="text-xs font-black text-[#231815]">
              물 {pot.waterMl}ml
            </span>
            <span className="text-[11px] font-bold text-[#231815] truncate max-w-28">
              {pot.noodle ? `${pot.noodle}면` : "면 없음"} ·{" "}
              {pot.soup ? `${pot.soup}스프` : "스프 없음"}
            </span>
            {pot.toppings.length > 0 && (
              <span className="text-[10px] font-extrabold text-[#9A3412] truncate max-w-28">
                +{pot.toppings.map((t) => t.topping).join(", ")}
              </span>
            )}
          </div>
        </div>

        {/* 가스 불꽃 표시 */}
        <div className="mt-1.5 flex items-center gap-1.5 h-3">
          {pot.isBurnerOn ? (
            <>
              <motion.span
                animate={{ scale: [1, 1.25, 1] }}
                transition={{ duration: 0.4, repeat: Infinity }}
                className="w-2.5 h-2.5 rounded-full bg-[#F97316] border border-[#231815]"
              />
              <motion.span
                animate={{ scale: [1.1, 1.35, 1.1] }}
                transition={{ duration: 0.35, repeat: Infinity }}
                className="w-2.5 h-2.5 rounded-full bg-[#EF4444] border border-[#231815]"
              />
              <motion.span
                animate={{ scale: [1, 1.25, 1] }}
                transition={{ duration: 0.4, repeat: Infinity }}
                className="w-2.5 h-2.5 rounded-full bg-[#F97316] border border-[#231815]"
              />
            </>
          ) : (
            <span className="text-[10px] font-bold text-[#78716C]">불 꺼짐</span>
          )}
        </div>
      </div>

      {/* 물 붓기 / 불 켜기-끄기 버튼 */}
      <div
        className="w-full flex items-center justify-between gap-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onPointerDown={handlePourStart}
          onPointerUp={handlePourEnd}
          onPointerLeave={handlePourEnd}
          className="flex-1 rounded-xl bg-white hover:bg-[#FFE6D5] active:scale-95 border-2 border-[#231815] py-1.5 text-xs font-extrabold text-[#231815] cursor-pointer select-none"
        >
          💧 물 붓기 (꾹)
        </button>
        <button
          type="button"
          onClick={() => toggleBurner(potIndex)}
          className={`flex-1 rounded-xl border-2 border-[#231815] py-1.5 text-xs font-extrabold cursor-pointer transition ${
            pot.isBurnerOn
              ? "bg-[#231815] text-white hover:bg-[#3A2A25]"
              : "bg-[#E6482E] text-white hover:bg-[#D13B22]"
          }`}
        >
          {pot.isBurnerOn ? "🔥 불 끄기" : "🔥 불 켜기"}
        </button>
      </div>
    </div>
  );
}
