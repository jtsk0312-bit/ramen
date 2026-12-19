"use client";

import { useEffect, useState } from "react";
import type { RankingEntry, RankingPeriod } from "@/lib/server/storage";

interface RankingModalProps {
  isOpen: boolean;
  onClose: () => void;
  myNickname?: string;
}

const PERIOD_TABS: { key: RankingPeriod; label: string }[] = [
  { key: "today", label: "오늘" },
  { key: "week", label: "이번 주" },
  { key: "all", label: "전체" },
];

function getRankBadge(index: number): string {
  if (index === 0) return "🥇";
  if (index === 1) return "🥈";
  if (index === 2) return "🥉";
  return `${index + 1}위`;
}

export function RankingModal({
  isOpen,
  onClose,
  myNickname = "",
}: RankingModalProps) {
  const [period, setPeriod] = useState<RankingPeriod>("all");
  const [entries, setEntries] = useState<RankingEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;
    setIsLoading(true);

    fetch(`/api/ranking?period=${period}`)
      .then((res) => res.json())
      .then((data: { ranking?: RankingEntry[] }) => {
        if (!cancelled) {
          setEntries(data.ranking ?? []);
        }
      })
      .catch(() => {
        if (!cancelled) setEntries([]);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, period]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-3xl bg-[#FFFDF8] border-4 border-[#231815] shadow-[0_10px_0_#231815] p-6 flex flex-col gap-4 max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b-2 border-[#FDE68A] pb-3">
          <h2 className="text-xl font-black text-[#231815]">🏆 명예의 전당</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="모달 닫기"
            className="w-8 h-8 rounded-full bg-[#FFE6D5] border-2 border-[#231815] font-black text-sm flex items-center justify-center hover:bg-[#FDBA74] cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* 기간 탭 */}
        <div className="grid grid-cols-3 gap-2">
          {PERIOD_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setPeriod(tab.key)}
              className={`rounded-xl py-2 text-sm font-black border-2 border-[#231815] transition cursor-pointer ${
                period === tab.key
                  ? "bg-[#E6482E] text-white"
                  : "bg-[#FFF3E0] text-[#231815] hover:bg-[#FFEAD0]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* 랭킹 리스트 */}
        <div className="flex-1 overflow-y-auto flex flex-col gap-2 pr-1">
          {isLoading ? (
            <p className="py-10 text-center text-sm font-bold text-[#78716C]">
              랭킹을 불러오는 중...
            </p>
          ) : entries.length === 0 ? (
            <p className="py-10 text-center text-sm font-bold text-[#78716C]">
              아직 등록된 기록이 없어요!
            </p>
          ) : (
            entries.map((entry, idx) => {
              const isMe =
                myNickname.trim().length > 0 &&
                entry.nickname === myNickname.trim();

              return (
                <div
                  key={entry.id}
                  className={`rounded-2xl px-4 py-2.5 border-2 flex items-center justify-between gap-2 ${
                    isMe
                      ? "bg-[#FFE6D5] border-[#E6482E] shadow-[0_2px_0_#E6482E]"
                      : "bg-[#FFF8EB] border-[#231815]"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-8 text-center text-base font-black">
                      {getRankBadge(idx)}
                    </span>
                    <span className="font-black text-sm text-[#231815] truncate">
                      {entry.nickname}
                      {isMe && (
                        <span className="ml-1.5 text-[11px] font-extrabold text-[#E6482E]">
                          (나)
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="rounded-lg bg-[#231815] text-[#FFF8EB] px-2 py-0.5 text-xs font-black">
                      {entry.grade}
                    </span>
                    <span className="text-sm font-black tabular-nums text-[#E6482E]">
                      {entry.score.toLocaleString()}점
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
