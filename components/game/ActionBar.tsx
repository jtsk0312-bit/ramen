"use client";

import { useGameStore } from "@/store/gameStore";

export function ActionBar() {
  const platePot = useGameStore((state) => state.platePot);
  const discardPot = useGameStore((state) => state.discardPot);
  const serveOrder = useGameStore((state) => state.serveOrder);

  return (
    <footer className="w-full rounded-2xl bg-[#FFFDF8] border-3 border-[#231815] shadow-[0_6px_0_#231815] p-3 sm:p-4 grid grid-cols-3 gap-3">
      <button
        type="button"
        onClick={() => platePot()}
        className="rounded-2xl bg-[#F59E0B] hover:bg-[#D97706] active:translate-y-0.5 text-[#231815] border-3 border-[#231815] shadow-[0_3px_0_#231815] py-3 text-sm sm:text-base font-black transition cursor-pointer"
      >
        🥣 그릇에 담기
      </button>
      <button
        type="button"
        onClick={() => serveOrder()}
        className="rounded-2xl bg-[#E6482E] hover:bg-[#D13B22] active:translate-y-0.5 text-white border-3 border-[#231815] shadow-[0_3px_0_#231815] py-3 text-sm sm:text-base font-black transition cursor-pointer"
      >
        🍜 서빙하기
      </button>
      <button
        type="button"
        onClick={() => discardPot()}
        className="rounded-2xl bg-[#231815] hover:bg-[#3A2A25] active:translate-y-0.5 text-[#FFF8EB] border-3 border-[#231815] shadow-[0_3px_0_#F97316] py-3 text-sm sm:text-base font-black transition cursor-pointer"
      >
        🗑 버리기
      </button>
    </footer>
  );
}
