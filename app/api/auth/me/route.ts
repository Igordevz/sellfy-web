import { NextRequest, NextResponse } from "next/server";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

export async function GET(request: NextRequest) {
  const token = request.cookies.get("sellfy_token")?.value;

  if (!token) {
    return NextResponse.json({ message: "Não autenticado" }, { status: 401 });
  }

  const res = await fetch(`${API_URL}/auth/validate-jwt`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    return NextResponse.json(
      { message: "Token inválido ou expirado" },
      { status: 401 }
    );
  }

  const user = await res.json();
  return NextResponse.json({ user });
}
