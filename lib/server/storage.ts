import "server-only";

import { promises as fs } from "fs";
import path from "path";

export type RankingPeriod = "today" | "week" | "all";
export type Grade = "S" | "A" | "B" | "C" | "D";

export interface RankingEntry {
  id: string;
  nickname: string;
  score: number;
  grade: Grade;
  createdAt: string;
}

export interface GameSession {
  gameId: string;
  startedAt: number;
  finished: boolean;
}

const DATA_DIR = path.join(process.cwd(), "data");
const RANKING_FILE = path.join(DATA_DIR, "ranking.json");
const SESSIONS_FILE = path.join(DATA_DIR, "sessions.json");

// Vercel 등 읽기 전용 파일 시스템 환경을 위한 메모리 폴백
const globalStore = globalThis as unknown as {
  __ramenRanking?: RankingEntry[];
  __ramenSessions?: Record<string, GameSession>;
};

async function ensureDataDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

async function readJsonFile<T>(filePath: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeJsonFile<T>(filePath: string, data: T): Promise<void> {
  try {
    await ensureDataDir();
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
  } catch {
    // Vercel 서버리스 등 읽기 전용 환경에서는 파일 쓰기 생략
  }
}

export async function createGameSession(gameId: string): Promise<GameSession> {
  const sessions =
    globalStore.__ramenSessions ??
    (await readJsonFile<Record<string, GameSession>>(SESSIONS_FILE, {}));
  const session: GameSession = {
    gameId,
    startedAt: Date.now(),
    finished: false,
  };
  sessions[gameId] = session;
  globalStore.__ramenSessions = sessions;
  await writeJsonFile(SESSIONS_FILE, sessions);
  return session;
}

export async function getGameSession(
  gameId: string
): Promise<GameSession | null> {
  const sessions =
    globalStore.__ramenSessions ??
    (await readJsonFile<Record<string, GameSession>>(SESSIONS_FILE, {}));
  return sessions[gameId] ?? null;
}

export async function markGameSessionFinished(gameId: string): Promise<void> {
  const sessions =
    globalStore.__ramenSessions ??
    (await readJsonFile<Record<string, GameSession>>(SESSIONS_FILE, {}));
  if (sessions[gameId]) {
    sessions[gameId].finished = true;
    globalStore.__ramenSessions = sessions;
    await writeJsonFile(SESSIONS_FILE, sessions);
  }
}

export async function getRanking(
  period: RankingPeriod = "all",
  limit = 20
): Promise<RankingEntry[]> {
  const entries =
    globalStore.__ramenRanking ??
    (await readJsonFile<RankingEntry[]>(RANKING_FILE, []));
  const now = new Date();

  const filtered = entries.filter((entry) => {
    if (period === "all") return true;
    const created = new Date(entry.createdAt);
    if (period === "today") {
      return (
        created.getFullYear() === now.getFullYear() &&
        created.getMonth() === now.getMonth() &&
        created.getDate() === now.getDate()
      );
    }
    if (period === "week") {
      const diffMs = now.getTime() - created.getTime();
      return diffMs <= 7 * 24 * 60 * 60 * 1000;
    }
    return true;
  });

  return filtered.sort((a, b) => b.score - a.score).slice(0, limit);
}

export async function saveScore(
  entry: Omit<RankingEntry, "id" | "createdAt">
): Promise<RankingEntry> {
  const entries =
    globalStore.__ramenRanking ??
    (await readJsonFile<RankingEntry[]>(RANKING_FILE, []));
  const newEntry: RankingEntry = {
    id: crypto.randomUUID(),
    nickname: entry.nickname,
    score: entry.score,
    grade: entry.grade,
    createdAt: new Date().toISOString(),
  };
  entries.push(newEntry);
  globalStore.__ramenRanking = entries;
  await writeJsonFile(RANKING_FILE, entries);
  return newEntry;
}
