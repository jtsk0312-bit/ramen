"use client";

import { useEffect, useState } from "react";
import { applyMuteState, getSavedMuteState } from "@/lib/game/sound";
import { useGameStore } from "@/store/gameStore";

function formatTimer(sec: number): string {
  const total = Math.ceil(sec);
  const mins = Math.floor(total / 60)
    .toString()
    .padStart(2, "0");
  const secs = (total % 60).toString().padStart(2, "0");
  return `${mins}:${secs}`;
}

export function TopBar() {
  const timeLeftSec = useGameStore((state) => state.timeLeftSec);
  const score = useGameStore((state) => state.score);
  const revenue = useGameStore((state) => state.revenue);
  const combo = useGameStore((state) => state.combo);
  const isPaused = useGameStore((state) => state.isPaused);
  const togglePause = useGameStore((state) => state.togglePause);

  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    const saved = getSavedMuteState();
    setIsMuted(saved);
    applyMuteState(saved);
  }, []);

  const handleToggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    applyMuteState(next);
  };

  const isUrgent = timeLeftSec > 0 && timeLeftSec <= 30;

  return (
    <header className="w-full rounded-2xl bg-[#FFFDF8] border-3 border-[#231815] shadow-[0_4px_0_#231815] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <span className="rounded-xl bg-[#E6482E] text-white border-2 border-[#231815] px-3 py-1 text-sm font-black">
          INU 라면가게
        </span>
        <div
          className={`flex items-center gap-1.5 rounded-xl border-2 px-3 py-1 ${
            isUrgent
              ? "bg-[#FEE2E2] border-[#DC2626] animate-pulse"
              : "bg-[#FFF3E0] border-[#F59E0B]"
          }`}
        >
          <span
            className={`text-xs font-bold ${
              isUrgent ? "text-[#DC2626]" : "text-[#9A3412]"
            }`}
          >
            남은 시간
          </span>
          <span
            className={`text-base font-black tabular-nums ${
              isUrgent ? "text-[#DC2626]" : "text-[#231815]"
            }`}
          >
            {formatTimer(timeLeftSec)}
          </span>
        </div>
        {combo >= 2 && (
          <span className="rounded-xl bg-[#F59E0B] text-[#231815] border-2 border-[#231815] px-2.5 py-1 text-xs font-black">
            🔥 {combo}콤보!
          </span>
        )}
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <div className="flex items-center gap-1.5 rounded-xl bg-[#FFF8EB] border-2 border-[#231815] px-3 py-1">
          <span className="text-xs font-bold text-[#6B5B53]">점수</span>
          <span className="text-base font-black tabular-nums text-[#E6482E]">
            {score.toLocaleString()}점
          </span>
        </div>
        <div className="flex items-center gap-1.5 rounded-xl bg-[#FFF8EB] border-2 border-[#231815] px-3 py-1">
          <span className="text-xs font-bold text-[#6B5B53]">오늘 매출</span>
          <span className="text-base font-black tabular-nums text-[#231815]">
            {revenue.toLocaleString()}원
          </span>
        </div>
        <button
          type="button"
          onClick={handleToggleMute}
          aria-label={isMuted ? "소리 켜기" : "음소거"}
          className="rounded-xl bg-[#FFF3E0] hover:bg-[#FFEAD0] text-[#231815] border-2 border-[#231815] px-3 py-1.5 text-sm font-extrabold transition cursor-pointer"
        >
          {isMuted ? "🔇" : "🔊"}
        </button>
        <button
          type="button"
          onClick={togglePause}
          className="rounded-xl bg-[#231815] hover:bg-[#3A2A25] text-[#FFF8EB] border-2 border-[#231815] px-3.5 py-1.5 text-sm font-extrabold transition cursor-pointer"
        >
          {isPaused ? "▶ 재개" : "⏸ 일시정지"}
        </button>
      </div>
    </header>
  );
}
