import { NextRequest, NextResponse } from "next/server";
import { serialize } from "cookie";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export async function POST(request: NextRequest) {
  const token = request.cookies.get("sellfy_token")?.value;

  if (!token) {
    return NextResponse.json({ message: "Não autenticado" }, { status: 401 });
  }

  const res = await fetch(`${API_URL}/auth/refresh-token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await res.json();

  if (!res.ok) {
    return NextResponse.json(
      { message: data.message || "Erro ao renovar token" },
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
