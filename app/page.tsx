"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { RankingModal } from "@/components/modals/RankingModal";
import { RecipeBookModal } from "@/components/modals/RecipeBookModal";

const NICKNAME_STORAGE_KEY = "inu_ramen_nickname";

export default function Home() {
  const router = useRouter();
  const [nickname, setNickname] = useState("");
  const [nicknameError, setNicknameError] = useState<string | null>(null);
  const [isHowToPlayOpen, setIsHowToPlayOpen] = useState(false);
  const [isRecipeBookOpen, setIsRecipeBookOpen] = useState(false);
  const [isRankingOpen, setIsRankingOpen] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem(NICKNAME_STORAGE_KEY);
    if (saved) {
      setNickname(saved);
    }
  }, []);

  const handleNicknameChange = (value: string) => {
    const trimmed = value.slice(0, 10);
    setNickname(trimmed);
    setNicknameError(null);
    window.localStorage.setItem(NICKNAME_STORAGE_KEY, trimmed);
  };

  const isNicknameValid = nickname.trim().length >= 2 && nickname.trim().length <= 10;

  const handleStartGame = () => {
    if (!isNicknameValid) {
      setNicknameError("닉네임을 입력해 주세요.");
      return;
    }
    router.push("/game");
  };

  return (
    <main className="min-h-screen bg-[#FFF8EB] text-[#231815] flex items-center justify-center px-4 py-8 sm:py-12">
      <div className="w-full max-w-md rounded-3xl bg-[#FFFDF8] border-4 border-[#231815] shadow-[0_10px_0_#231815] p-6 sm:p-8 flex flex-col items-center gap-6">
        {/* 상단 로고 & 라면 그릇 일러스트 */}
        <header className="flex flex-col items-center text-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#FFE6D5] border-2 border-[#E6482E] px-3.5 py-1 text-xs font-extrabold tracking-wide text-[#C9331B]">
            <span>따끈따끈 분식집</span>
          </div>

          {/* 임시 SVG 라면 그릇 일러스트 */}
          <div className="relative flex items-center justify-center w-28 h-28 rounded-full bg-[#FFF0D6] border-3 border-[#F59E0B] shadow-inner">
            <svg
              viewBox="0 0 120 120"
              className="w-22 h-22"
              aria-label="라면 그릇 일러스트"
            >
              {/* 김 모락모락 */}
              <path
                d="M42 26 C38 18, 46 14, 42 6"
                fill="none"
                stroke="#F97316"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <path
                d="M60 22 C56 14, 64 10, 60 2"
                fill="none"
                stroke="#EF4444"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <path
                d="M78 26 C74 18, 82 14, 78 6"
                fill="none"
                stroke="#F97316"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              {/* 면발 & 계란 */}
              <ellipse cx="60" cy="54" rx="38" ry="12" fill="#FDE047" stroke="#231815" strokeWidth="3" />
              <circle cx="72" cy="51" r="8" fill="#FFFFFF" stroke="#231815" strokeWidth="2.5" />
              <circle cx="73" cy="51" r="4" fill="#F97316" />
              <rect x="38" y="47" width="14" height="5" rx="2.5" fill="#22C55E" transform="rotate(-12 45 49)" />
              {/* 그릇 */}
              <path
                d="M20 54 C20 84, 38 96, 60 96 C82 96, 100 84, 100 54 Z"
                fill="#E6482E"
                stroke="#231815"
                strokeWidth="3.5"
                strokeLinejoin="round"
              />
              {/* 그릇 띠 */}
              <path
                d="M24 64 Q60 72 96 64"
                fill="none"
                stroke="#FDBA74"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              {/* 받침 */}
              <rect x="44" y="96" width="32" height="7" rx="3.5" fill="#C9331B" stroke="#231815" strokeWidth="3" />
            </svg>
          </div>

          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-[#231815]">
            <span className="text-[#E6482E]">INU</span> 라면가게
          </h1>
          <p className="text-sm font-medium text-[#6B5B53]">
            주문 밀려오기 전에 맛있는 라면을 완성하세요!
          </p>
        </header>

        {/* 플레이어 닉네임 입력칸 */}
        <section className="w-full rounded-2xl bg-[#FFF3E0] border-2 border-[#F59E0B] p-4 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor="nickname-input"
              className="text-sm font-extrabold text-[#231815]"
            >
              주방장 닉네임
            </label>
            <span className="text-xs font-semibold text-[#9A3412]">
              {nickname.trim().length}/10자 (2~10자)
            </span>
          </div>
          <input
            id="nickname-input"
            type="text"
            value={nickname}
            onChange={(e) => handleNicknameChange(e.target.value)}
            placeholder="닉네임을 입력하세요 (2~10자)"
            maxLength={10}
            className="w-full rounded-xl bg-white border-2 border-[#231815] px-3.5 py-2.5 text-base font-bold text-[#231815] placeholder:text-[#A89B93] focus:outline-none focus:ring-2 focus:ring-[#F97316]"
          />
          {(nicknameError || (nickname.length > 0 && !isNicknameValid)) && (
            <p className="text-xs font-bold text-[#DC2626]">
              {nicknameError ?? "닉네임은 공백 제외 2~10자로 입력해 주세요."}
            </p>
          )}
        </section>

        {/* 메뉴 버튼 */}
        <nav className="w-full flex flex-col gap-3">
          <button
            type="button"
            onClick={handleStartGame}
            className="w-full rounded-2xl bg-[#E6482E] hover:bg-[#D13B22] active:translate-y-0.5 text-white border-3 border-[#231815] shadow-[0_4px_0_#231815] py-3.5 text-lg font-black tracking-wide transition cursor-pointer"
          >
            🍜 게임 시작
          </button>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setIsRecipeBookOpen(true)}
              className="w-full rounded-2xl bg-[#231815] hover:bg-[#3A2A25] active:translate-y-0.5 text-[#FFF8EB] border-3 border-[#231815] shadow-[0_4px_0_#F97316] py-3 text-base font-extrabold transition cursor-pointer"
            >
              📖 레시피 도감
            </button>
            <button
              type="button"
              onClick={() => setIsRankingOpen(true)}
              className="w-full rounded-2xl bg-[#231815] hover:bg-[#3A2A25] active:translate-y-0.5 text-[#FFF8EB] border-3 border-[#231815] shadow-[0_4px_0_#F97316] py-3 text-base font-extrabold transition cursor-pointer"
            >
              🏆 랭킹
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsHowToPlayOpen(true)}
            className="w-full rounded-2xl bg-[#FFF8EB] hover:bg-[#FFEAD0] active:translate-y-0.5 text-[#231815] border-3 border-[#231815] shadow-[0_4px_0_#231815] py-3 text-base font-extrabold transition cursor-pointer"
          >
            ❓ 게임 방법
          </button>
        </nav>
      </div>

      {/* 게임 방법 모달 */}
      {isHowToPlayOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="how-to-play-title"
          onClick={() => setIsHowToPlayOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-3xl bg-[#FFFDF8] border-4 border-[#231815] shadow-[0_10px_0_#231815] p-6 flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b-2 border-[#FDE68A] pb-3">
              <h2
                id="how-to-play-title"
                className="text-xl font-black text-[#231815]"
              >
                🍜 INU 라면가게 게임 방법
              </h2>
              <button
                type="button"
                onClick={() => setIsHowToPlayOpen(false)}
                aria-label="모달 닫기"
                className="w-8 h-8 rounded-full bg-[#FFE6D5] border-2 border-[#231815] font-black text-sm flex items-center justify-center hover:bg-[#FDBA74] cursor-pointer"
              >
                ✕
              </button>
            </div>

            <ol className="flex flex-col gap-3 text-sm font-semibold text-[#3F2E26] leading-relaxed">
              <li className="rounded-xl bg-[#FFF3E0] p-3 border border-[#FDBA74]">
                <span className="font-black text-[#E6482E]">1. 주문 확인</span>
                <p className="mt-0.5 font-medium">
                  손님이 원하는 라면 레시피와 토핑을 빠르게 확인하세요.
                </p>
              </li>
              <li className="rounded-xl bg-[#FFF3E0] p-3 border border-[#FDBA74]">
                <span className="font-black text-[#E6482E]">2. 냄비 조리</span>
                <p className="mt-0.5 font-medium">
                  물, 면, 스프, 토핑을 순서와 타이밍에 맞게 넣어 끓이세요.
                </p>
              </li>
              <li className="rounded-xl bg-[#FFF3E0] p-3 border border-[#FDBA74]">
                <span className="font-black text-[#E6482E]">3. 서빙 &amp; 고득점</span>
                <p className="mt-0.5 font-medium">
                  완성된 라면을 손님에게 서빙하고 콤보를 이어가며 최고 점수에 도전하세요!
                </p>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setIsHowToPlayOpen(false)}
              className="w-full rounded-2xl bg-[#231815] hover:bg-[#3A2A25] text-[#FFF8EB] border-3 border-[#231815] py-3 text-base font-black transition cursor-pointer"
            >
              확인했어요!
            </button>
          </div>
        </div>
      )}

      <RecipeBookModal
        isOpen={isRecipeBookOpen}
        onClose={() => setIsRecipeBookOpen(false)}
      />

      <RankingModal
        isOpen={isRankingOpen}
        onClose={() => setIsRankingOpen(false)}
        myNickname={nickname}
      />
    </main>
  );
}
