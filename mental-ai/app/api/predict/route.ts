import { NextResponse } from "next/server";

const FASTAPI_URL = process.env.FASTAPI_URL || "http://127.0.0.1:8000";

export async function POST(req: Request) {
  try {
    const data = await req.json();

    const res = await fetch(`${FASTAPI_URL}/predict`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `FastAPI returned ${res.status}` },
        { status: res.status }
      );
    }

    const result = await res.json();
    return NextResponse.json(result);

  } catch (err: any) {
    console.error("FastAPI proxy error:", err.message);
    return NextResponse.json(
      { error: "Could not connect to prediction server. Make sure FastAPI is running on port 8000." },
      { status: 503 }
    );
  }
}
