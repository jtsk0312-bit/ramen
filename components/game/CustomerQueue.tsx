"use client";

import { CUSTOMER_PATIENCE_SEC } from "@/lib/game/constants";
import { getRecipeById } from "@/lib/game/recipes";
import { useGameStore } from "@/store/gameStore";

function getCustomerFace(patiencePercent: number): string {
  if (patiencePercent >= 50) return "😊";
  if (patiencePercent >= 20) return "😐";
  return "😠";
}

export function CustomerQueue() {
  const orders = useGameStore((state) => state.orders);
  const selectedOrderId = useGameStore((state) => state.selectedOrderId);
  const selectOrder = useGameStore((state) => state.selectOrder);
  const serveOrder = useGameStore((state) => state.serveOrder);

  return (
    <section className="rounded-3xl bg-[#FFFDF8] border-3 border-[#231815] shadow-[0_6px_0_#231815] p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-black text-[#231815]">🧾 손님 주문</h2>
        <span className="text-xs font-bold text-[#9A3412] bg-[#FFE6D5] px-2.5 py-0.5 rounded-full border border-[#FDBA74]">
          {orders.length} / 3명
        </span>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl bg-[#FFF8EB] border-2 border-dashed border-[#D6D3D1] p-6 text-center text-xs font-bold text-[#78716C]">
          손님을 기다리는 중이에요...
        </div>
      ) : (
        <div className="grid grid-cols-3 lg:grid-cols-1 gap-2.5">
          {orders.map((order) => {
            const recipe = getRecipeById(order.recipeId);
            const patiencePercent = Math.max(
              0,
              Math.min(100, Math.round((order.patienceSec / CUSTOMER_PATIENCE_SEC) * 100))
            );
            const isSelected = selectedOrderId === order.id;

            return (
              <div
                key={order.id}
                onClick={() => selectOrder(isSelected ? null : order.id)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const potIndexStr = e.dataTransfer.getData("text/plain");
                  const potIndex = Number(potIndexStr);
                  if (potIndex === 0 || potIndex === 1) {
                    serveOrder(order.id, potIndex);
                  }
                }}
                className={`rounded-2xl p-3 flex flex-col gap-2 border-2 transition cursor-pointer ${
                  isSelected
                    ? "bg-[#FFE6D5] border-[#E6482E] shadow-[0_3px_0_#E6482E]"
                    : "bg-[#FFF3E0] border-[#231815] hover:bg-[#FFEAD0]"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-extrabold text-[#9A3412] flex items-center gap-1">
                    <span className="text-base">{getCustomerFace(patiencePercent)}</span>
                    {order.customerName ?? "손님"}
                  </span>
                  <span className="text-[11px] font-bold tabular-nums text-[#6B5B53]">
                    {Math.ceil(order.patienceSec)}초
                  </span>
                </div>

                <p className="text-sm font-black text-[#231815] truncate">
                  {recipe?.name ?? "라면"}
                </p>

                <div className="flex flex-wrap gap-1">
                  {recipe?.requiredToppings.map((topping) => (
                    <span
                      key={topping}
                      className="text-[11px] font-bold bg-white border border-[#F59E0B] rounded-md px-1.5 py-0.5 text-[#231815]"
                    >
                      {topping}
                    </span>
                  ))}
                </div>

                {/* 대기시간 게이지 */}
                <div className="w-full h-2.5 rounded-full bg-white border border-[#231815] overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-100 ${
                      patiencePercent >= 50
                        ? "bg-[#22C55E]"
                        : patiencePercent >= 20
                          ? "bg-[#F59E0B]"
                          : "bg-[#E6482E]"
                    }`}
                    style={{ width: `${patiencePercent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
