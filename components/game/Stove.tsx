import { Pot } from "@/components/game/Pot";

export function Stove() {
  return (
    <section className="rounded-3xl bg-[#FFFDF8] border-3 border-[#231815] shadow-[0_6px_0_#231815] p-4 sm:p-5 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-black text-[#231815]">🔥 가스레인지 (2구)</h2>
        <span className="text-xs font-bold text-[#6B5B53]">
          냄비를 선택해 조리하세요
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Pot potIndex={0} />
        <Pot potIndex={1} />
      </div>
    </section>
  );
}
