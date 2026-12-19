"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ActionBar } from "@/components/game/ActionBar";
import { CustomerQueue } from "@/components/game/CustomerQueue";
import { IngredientShelf } from "@/components/game/IngredientShelf";
import { Stove } from "@/components/game/Stove";
import { TopBar } from "@/components/game/TopBar";
import { playSound, setBgmRate, stopBgm } from "@/lib/game/sound";
import { useGameStore } from "@/store/gameStore";

function getGrade(score: number): "S" | "A" | "B" | "C" | "D" {
  if (score >= 1000) return "S";
  if (score >= 700) return "A";
  if (score >= 400) return "B";
  if (score >= 200) return "C";
  return "D";
}

export default function GamePage() {
  const router = useRouter();
  const [countdown, setCountdown] = useState<number>(3);
  const [gameId, setGameId] = useState<string | null>(null);
  const [isSubmittingRank, setIsSubmittingRank] = useState(false);
  const [rankResultText, setRankResultText] = useState<string | null>(null);
  const [rankErrorText, setRankErrorText] = useState<string | null>(null);

  const timeLeftSec = useGameStore((state) => state.timeLeftSec);
  const score = useGameStore((state) => state.score);
  const revenue = useGameStore((state) => state.revenue);
  const isPaused = useGameStore((state) => state.isPaused);
  const cookLogs = useGameStore((state) => state.cookLogs);
  const leftCustomerCount = useGameStore((state) => state.leftCustomerCount);
  const starsSum = useGameStore((state) => state.starsSum);
  const bestDish = useGameStore((state) => state.bestDish);
  const tick = useGameStore((state) => state.tick);
  const setPaused = useGameStore((state) => state.setPaused);
  const resetGame = useGameStore((state) => state.resetGame);
  const toastMessage = useGameStore((state) => state.toastMessage);
  const clearToast = useGameStore((state) => state.clearToast);
  const serveFeedback = useGameStore((state) => state.serveFeedback);
  const clearServeFeedback = useGameStore((state) => state.clearServeFeedback);

  const isGameOver = timeLeftSec <= 0;

  // 게임 진입 시 상태 초기화 및 세션 시작 (/api/game/start)
  useEffect(() => {
    useGameStore.getState().resetGame();
    setCountdown(3);
    fetch("/api/game/start", { method: "POST" })
      .then((res) => res.json())
      .then((data: { gameId?: string }) => {
        if (data.gameId) setGameId(data.gameId);
      })
      .catch(() => {});
  }, []);

  // 시작 전 3, 2, 1 카운트다운
  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setTimeout(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [countdown]);

  // 게임 루프 (카운트다운 완료 후 실행)
  useEffect(() => {
    if (countdown > 0) return;
    playSound("bgm");
    const timer = setInterval(() => {
      tick(0.1);
    }, 100);
    return () => {
      clearInterval(timer);
      stopBgm();
    };
  }, [countdown, tick]);

  // 남은 시간 30초 이하 시 배경음 속도 증가
  useEffect(() => {
    if (timeLeftSec > 0 && timeLeftSec <= 30) {
      setBgmRate(1.25);
    } else {
      setBgmRate(1.0);
    }
  }, [timeLeftSec]);

  // 브라우저 탭 이탈 시 자동 일시정지
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden" && countdown <= 0 && timeLeftSec > 0) {
        setPaused(true);
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [countdown, timeLeftSec, setPaused]);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(clearToast, 2500);
    return () => clearTimeout(t);
  }, [toastMessage, clearToast]);

  useEffect(() => {
    if (!serveFeedback) return;
    const t = setTimeout(clearServeFeedback, 3000);
    return () => clearTimeout(t);
  }, [serveFeedback, clearServeFeedback]);

  const handleRestart = () => {
    resetGame();
    setCountdown(3);
    setRankResultText(null);
    setRankErrorText(null);
    fetch("/api/game/start", { method: "POST" })
      .then((res) => res.json())
      .then((data: { gameId?: string }) => {
        if (data.gameId) setGameId(data.gameId);
      })
      .catch(() => {});
  };

  const handleRegisterRanking = async () => {
    if (!gameId || isSubmittingRank || rankResultText) return;
    setIsSubmittingRank(true);
    setRankErrorText(null);

    try {
      const savedNickname =
        window.localStorage.getItem("inu_ramen_nickname")?.trim() || "주방장";

      const finishRes = await fetch("/api/game/finish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gameId,
          nickname: savedNickname,
          cookLogs,
        }),
      });

      const finishData = (await finishRes.json()) as {
        entry?: { id: string; score: number };
        error?: string;
      };

      if (!finishRes.ok) {
        setRankErrorText(finishData.error ?? "랭킹 등록에 실패했습니다.");
        return;
      }

      const rankRes = await fetch("/api/ranking?period=all");
      const rankData = (await rankRes.json()) as {
        ranking?: { id: string }[];
      };
      const idx = (rankData.ranking ?? []).findIndex(
        (r) => r.id === finishData.entry?.id
      );
      if (idx >= 0) {
        setRankResultText(`등록 완료! 현재 전체 ${idx + 1}위입니다 🎉`);
      } else {
        setRankResultText("랭킹에 등록되었습니다! 🎉");
      }
    } catch {
      setRankErrorText("네트워크 오류가 발생했습니다.");
    } finally {
      setIsSubmittingRank(false);
    }
  };

  const servedCount = cookLogs.length;
  const avgStars = servedCount > 0 ? (starsSum / servedCount).toFixed(1) : "0.0";
  const grade = getGrade(score);

  return (
    <main className="min-h-screen bg-[#FFF8EB] text-[#231815] p-3 sm:p-5 flex flex-col gap-4 max-w-7xl mx-auto w-full relative">
      <TopBar />

      {/* 토스트 알림 */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="fixed top-5 left-1/2 -translate-x-1/2 z-50 rounded-2xl bg-[#231815] text-[#FFF8EB] border-2 border-[#F97316] px-5 py-2.5 text-sm font-black shadow-lg"
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 서빙 결과 말풍선 */}
      <AnimatePresence>
        {serveFeedback && (
          <motion.div
            key={serveFeedback.id}
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 rounded-3xl bg-[#FFFDF8] border-3 border-[#231815] shadow-[0_6px_0_#231815] px-5 py-3 flex items-center gap-3"
          >
            <div className="text-lg">
              {"⭐".repeat(serveFeedback.stars)}
              {"☆".repeat(3 - serveFeedback.stars)}
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-extrabold text-[#9A3412]">
                {serveFeedback.customerName} (+{serveFeedback.score}점 / +
                {serveFeedback.revenue.toLocaleString()}원)
              </span>
              <span className="text-sm font-black text-[#231815]">
                &ldquo;{serveFeedback.comment}&rdquo;
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-3">
          <CustomerQueue />
        </div>
        <div className="lg:col-span-6">
          <Stove />
        </div>
        <div className="lg:col-span-3">
          <IngredientShelf />
        </div>
      </div>

      <ActionBar />

      {/* 시작 전 3, 2, 1 카운트다운 오버레이 */}
      {countdown > 0 && (
        <div className="fixed inset-0 z-[100] bg-black/65 flex flex-col items-center justify-center gap-4">
          <p className="text-white text-xl font-black">영업 준비 중...</p>
          <motion.div
            key={countdown}
            initial={false}
            animate={{ scale: [0.8, 1.1, 1], opacity: 1 }}
            transition={{ duration: 0.35 }}
            className="w-28 h-28 rounded-full bg-[#E6482E] border-4 border-[#231815] shadow-[0_8px_0_#231815] flex items-center justify-center text-5xl font-black text-white"
          >
            {countdown}
          </motion.div>
        </div>
      )}

      {/* 일시정지 모달 */}
      {isPaused && !isGameOver && countdown <= 0 && (
        <div
          className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-3xl bg-[#FFFDF8] border-4 border-[#231815] shadow-[0_10px_0_#231815] p-6 flex flex-col gap-4 text-center">
            <h2 className="text-2xl font-black text-[#231815]">⏸ 일시정지</h2>
            <p className="text-sm font-medium text-[#6B5B53]">
              잠시 숨을 고르고 다시 시작해보세요!
            </p>
            <div className="flex flex-col gap-2.5 mt-2">
              <button
                type="button"
                onClick={() => setPaused(false)}
                className="w-full rounded-2xl bg-[#E6482E] hover:bg-[#D13B22] text-white border-3 border-[#231815] shadow-[0_4px_0_#231815] py-3 text-base font-black cursor-pointer"
              >
                ▶ 계속하기
              </button>
              <button
                type="button"
                onClick={handleRestart}
                className="w-full rounded-2xl bg-[#F59E0B] hover:bg-[#D97706] text-[#231815] border-3 border-[#231815] shadow-[0_4px_0_#231815] py-3 text-base font-black cursor-pointer"
              >
                🔄 처음부터
              </button>
              <button
                type="button"
                onClick={() => router.push("/")}
                className="w-full rounded-2xl bg-[#231815] hover:bg-[#3A2A25] text-[#FFF8EB] border-3 border-[#231815] py-3 text-base font-black cursor-pointer"
              >
                🏠 메인으로
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 영업 종료 결과 모달 */}
      {isGameOver && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-3xl bg-[#FFFDF8] border-4 border-[#231815] shadow-[0_10px_0_#231815] p-6 flex flex-col gap-5">
            <div className="text-center flex flex-col items-center gap-2">
              <span className="text-xs font-extrabold text-[#9A3412] bg-[#FFE6D5] border border-[#FDBA74] px-3 py-1 rounded-full">
                영업 종료!
              </span>
              <h2 className="text-2xl font-black text-[#231815]">
                오늘의 라면가게 성적표
              </h2>
              <div className="mt-1 w-20 h-20 rounded-2xl bg-[#E6482E] border-3 border-[#231815] shadow-[0_4px_0_#231815] flex items-center justify-center text-4xl font-black text-white">
                {grade}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-sm">
              <div className="rounded-2xl bg-[#FFF3E0] border-2 border-[#231815] p-3">
                <span className="text-xs font-bold text-[#9A3412]">총점</span>
                <p className="text-lg font-black text-[#E6482E]">
                  {score.toLocaleString()}점
                </p>
              </div>
              <div className="rounded-2xl bg-[#FFF3E0] border-2 border-[#231815] p-3">
                <span className="text-xs font-bold text-[#9A3412]">오늘 매출</span>
                <p className="text-lg font-black text-[#231815]">
                  {revenue.toLocaleString()}원
                </p>
              </div>
              <div className="rounded-2xl bg-[#FFF8EB] border-2 border-[#231815] p-3">
                <span className="text-xs font-bold text-[#6B5B53]">서빙 수</span>
                <p className="text-base font-black text-[#231815]">
                  {servedCount}그릇
                </p>
              </div>
              <div className="rounded-2xl bg-[#FFF8EB] border-2 border-[#231815] p-3">
                <span className="text-xs font-bold text-[#6B5B53]">떠난 손님</span>
                <p className="text-base font-black text-[#DC2626]">
                  {leftCustomerCount}명
                </p>
              </div>
              <div className="rounded-2xl bg-[#FFF8EB] border-2 border-[#231815] p-3">
                <span className="text-xs font-bold text-[#6B5B53]">별점 평균</span>
                <p className="text-base font-black text-[#F59E0B]">
                  ⭐ {avgStars}
                </p>
              </div>
              <div className="rounded-2xl bg-[#FFF8EB] border-2 border-[#231815] p-3">
                <span className="text-xs font-bold text-[#6B5B53]">최고 요리</span>
                <p className="text-sm font-black text-[#231815] truncate">
                  {bestDish ? `${bestDish.recipeName} (${bestDish.score}점)` : "-"}
                </p>
              </div>
            </div>

            {rankResultText && (
              <p className="text-center text-sm font-black text-[#16A34A] bg-[#DCFCE7] border border-[#22C55E] rounded-xl py-2 px-3">
                {rankResultText}
              </p>
            )}
            {rankErrorText && (
              <p className="text-center text-xs font-bold text-[#DC2626] bg-[#FEE2E2] border border-[#DC2626] rounded-xl py-2 px-3">
                {rankErrorText}
              </p>
            )}

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handleRestart}
                className="w-full rounded-2xl bg-[#E6482E] hover:bg-[#D13B22] text-white border-3 border-[#231815] shadow-[0_4px_0_#231815] py-3 text-base font-black cursor-pointer"
              >
                🔄 다시 하기
              </button>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleRegisterRanking}
                  disabled={isSubmittingRank || Boolean(rankResultText)}
                  className="w-full rounded-2xl bg-[#F59E0B] hover:bg-[#D97706] disabled:opacity-60 text-[#231815] border-3 border-[#231815] shadow-[0_4px_0_#231815] py-2.5 text-sm font-black cursor-pointer"
                >
                  {isSubmittingRank
                    ? "등록 중..."
                    : rankResultText
                      ? "등록 완료"
                      : "🏆 랭킹 등록"}
                </button>
                <button
                  type="button"
                  onClick={() => router.push("/")}
                  className="w-full rounded-2xl bg-[#231815] hover:bg-[#3A2A25] text-[#FFF8EB] border-3 border-[#231815] py-2.5 text-sm font-black cursor-pointer"
                >
                  🏠 메인으로
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
