
import { NextRequest, NextResponse } from "next/server";
import { setAuthCookies } from "@/lib/auth-cookies";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const apiBaseUrl = process.env.API_BASE_URL;

  if (!apiBaseUrl) {
    return NextResponse.json(
      { message: "تنظیم آدرس سرور API انجام نشده است." },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();

    const response = await fetch(
      `${apiBaseUrl.replace(/\/+$/, "")}/api/v1/auth/login`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
        cache: "no-store",
      }
    );

    const result = await response.json();

    if (!response.ok) {
      return NextResponse.json(result, {
        status: response.status,
        headers: { "Cache-Control": "no-store" },
      });
    }

    const {
      accessToken,
      expiresAtUtc,
      refreshToken,
      refreshTokenExpiresAtUtc,
      mustChangePassword,
    } = result;

    if (
      typeof accessToken !== "string" ||
      typeof refreshToken !== "string" ||
      typeof mustChangePassword !== "boolean" ||
      !Number.isFinite(Date.parse(expiresAtUtc)) ||
      !Number.isFinite(Date.parse(refreshTokenExpiresAtUtc))
    ) {
      return NextResponse.json(
        { message: "پاسخ سرور برای ورود معتبر نیست." },
        { status: 502 }
      );
    }

    const secureResponse = NextResponse.json(
      {
        mustChangePassword,
        expiresAtUtc,
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      }
    );

    return setAuthCookies(
      secureResponse,
      accessToken,
      expiresAtUtc,
      refreshToken,
      refreshTokenExpiresAtUtc
    );
  } catch {
    return NextResponse.json(
      { message: "ارتباط با سرور برقرار نشد. دوباره تلاش کنید." },
      { status: 502 }
    );
  }
}
