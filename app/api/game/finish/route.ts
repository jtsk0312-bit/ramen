import { NextRequest, NextResponse } from "next/server";
import { GAME_DURATION_SEC } from "@/lib/game/constants";
import { getRecipeById } from "@/lib/game/recipes";
import { calcComboMultiplier, calcDishScore } from "@/lib/game/score";
import {
  getGameSession,
  markGameSessionFinished,
  saveScore,
  type Grade,
} from "@/lib/server/storage";
import type { CookLog, CookingPot } from "@/types/game";

const BANNED_WORDS = ["시발", "씨발", "병신", "개새끼", "존나", "fuck", "shit"];
const DURATION_TOLERANCE_SEC = 10;

function getGrade(score: number): Grade {
  if (score >= 1000) return "S";
  if (score >= 700) return "A";
  if (score >= 400) return "B";
  if (score >= 200) return "C";
  return "D";
}

function hasProfanity(nickname: string): boolean {
  const lower = nickname.toLowerCase();
  return BANNED_WORDS.some((word) => lower.includes(word));
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      gameId?: string;
      nickname?: string;
      cookLogs?: CookLog[];
    };

    const { gameId, nickname, cookLogs } = body;

    if (!gameId || typeof gameId !== "string") {
      return NextResponse.json(
        { error: "유효하지 않은 gameId입니다." },
        { status: 400 }
      );
    }

    const trimmedNickname = (nickname ?? "").trim();
    if (trimmedNickname.length < 2 || trimmedNickname.length > 10) {
      return NextResponse.json(
        { error: "닉네임은 2~10자여야 합니다." },
        { status: 400 }
      );
    }

    if (hasProfanity(trimmedNickname)) {
      return NextResponse.json(
        { error: "닉네임에 사용할 수 없는 단어가 포함되어 있습니다." },
        { status: 400 }
      );
    }

    const session = await getGameSession(gameId);
    if (!session) {
      return NextResponse.json(
        { error: "존재하지 않는 게임 세션입니다." },
        { status: 404 }
      );
    }

    if (session.finished) {
      return NextResponse.json(
        { error: "이미 제출된 게임 세션입니다." },
        { status: 409 }
      );
    }

    const elapsedSec = (Date.now() - session.startedAt) / 1000;
    if (elapsedSec < GAME_DURATION_SEC - DURATION_TOLERANCE_SEC) {
      return NextResponse.json(
        { error: "영업시간 검증에 실패했습니다." },
        { status: 400 }
      );
    }

    const logs = Array.isArray(cookLogs) ? cookLogs : [];
    let totalScore = 0;
    let totalRevenue = 0;
    let combo = 0;

    for (const log of logs) {
      const recipe = getRecipeById(log.recipeId);
      if (!recipe) continue;

      const reconstructedPot: CookingPot = {
        id: 0,
        status: "done",
        waterMl: log.waterMl,
        noodle: log.noodle,
        soup: log.soup,
        toppings: (log.toppings ?? []).map((t, idx) => ({
          topping: t,
          order: idx + 1,
          addedAtSec: 0,
        })),
        isBurnerOn: false,
        heatElapsedSec: 5,
        cookElapsedSec: log.cookTimeSec,
        warningMessage: null,
        penaltyPoints: 0,
        lastNoodleAddedAt: null,
      };

      const dishResult = calcDishScore(
        reconstructedPot,
        recipe,
        log.remainingPatienceSec
      );
      combo = dishResult.stars === 3 ? combo + 1 : 0;
      const multiplier = calcComboMultiplier(combo);
      totalScore += Math.round(dishResult.score * multiplier);
      totalRevenue += dishResult.revenue;
    }

    const grade = getGrade(totalScore);
    await markGameSessionFinished(gameId);
    const saved = await saveScore({
      nickname: trimmedNickname,
      score: totalScore,
      grade,
    });

    const scriptUrl = process.env.NEXT_PUBLIC_GOOGLE_SCRIPT_URL;
    if (scriptUrl) {
      try {
        await fetch(scriptUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            status: "completed",
            timestamp: saved.createdAt,
            name: saved.nickname,
            score: saved.score,
            rank: saved.grade,
          }),
        });
      } catch {
        // 구글 시트 전송 실패 시에도 로컬 랭킹 저장은 유지
      }
    }

    return NextResponse.json({
      entry: saved,
      totalScore,
      totalRevenue,
      grade,
    });
  } catch {
    return NextResponse.json(
      { error: "요청 처리 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
