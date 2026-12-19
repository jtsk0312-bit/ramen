import { NextResponse } from "next/server";
import { createGameSession } from "@/lib/server/storage";

export async function POST() {
  const gameId = crypto.randomUUID();
  const session = await createGameSession(gameId);

  return NextResponse.json({
    gameId: session.gameId,
    startedAt: session.startedAt,
  });
}
