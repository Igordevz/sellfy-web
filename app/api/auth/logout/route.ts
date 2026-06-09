import { NextResponse } from "next/server";
import { serialize } from "cookie";

export async function POST() {
  const headers = new Headers();
  headers.append(
    "Set-Cookie",
    serialize("sellfy_token", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    })
  );

  return NextResponse.json({ message: "Logged out" }, { headers });
}
