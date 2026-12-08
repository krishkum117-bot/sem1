import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const STATE_PATH = path.join(process.cwd(), "data", "user_progress.json");

export async function GET() {
  try {
    const raw = await fs.readFile(STATE_PATH, "utf-8");
    return NextResponse.json(JSON.parse(raw));
  } catch {
    return NextResponse.json({});
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    await fs.mkdir(path.dirname(STATE_PATH), { recursive: true });
    await fs.writeFile(STATE_PATH, JSON.stringify(body, null, 2), "utf-8");
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to save state" },
      { status: 500 }
    );
  }
}
