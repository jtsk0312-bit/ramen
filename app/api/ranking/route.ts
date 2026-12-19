import { NextRequest, NextResponse } from "next/server";
import { getRanking, type RankingPeriod } from "@/lib/server/storage";

export async function GET(req: NextRequest) {
  const periodParam = req.nextUrl.searchParams.get("period");
  const period: RankingPeriod =
    periodParam === "today" || periodParam === "week" ? periodParam : "all";

  const ranking = await getRanking(period, 20);
  return NextResponse.json({
    period,
    ranking,
  });
}
