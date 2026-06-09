import { NextRequest, NextResponse } from "next/server";
import { serialize } from "cookie";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export async function POST(request: NextRequest) {
  const body = await request.json();

  const res = await fetch(`${API_URL}/auth/verify-magic-link`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await res.json();

  if (!res.ok) {
    return NextResponse.json(
      { message: data.message || "Erro ao verificar link" },
      { status: res.status }
    );
  }

  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: 60 * 60 * 24, 
  };

  const headers = new Headers();
  headers.append(
    "Set-Cookie",
    serialize("sellfy_token", data.token, cookieOptions)
  );

  return NextResponse.json(
    { user: data.user, token: data.token },
    { headers }
  );
}
