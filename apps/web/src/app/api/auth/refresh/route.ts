
import { NextRequest, NextResponse } from "next/server";
import {
  clearAuthCookies,
  getRefreshToken,
  setAuthCookies,
} from "@/lib/auth-cookies";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const apiBaseUrl = process.env.API_BASE_URL;
  const refreshToken = getRefreshToken(request);

  if (!apiBaseUrl) {
    return NextResponse.json(
      { message: "تنظیم آدرس سرور API انجام نشده است." },
      { status: 500 }
    );
  }

  if (!refreshToken) {
    return NextResponse.json(
      { message: "نشست کاربری معتبر نیست." },
      { status: 401 }
    );
  }

  try {
    const response = await fetch(
      `${apiBaseUrl.replace(/\/+$/, "")}/api/v1/auth/refresh`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ refreshToken }),
        cache: "no-store",
      }
    );

    const result = await response.json();

    if (!response.ok) {
      const errorResponse = NextResponse.json(
        result,
        {
          status: response.status,
          headers: { "Cache-Control": "no-store" },
        }
      );

      if (response.status === 401) {
        clearAuthCookies(errorResponse);
      }

      return errorResponse;
    }

    const {
      accessToken,
      expiresAtUtc,
      refreshToken: newRefreshToken,
      refreshTokenExpiresAtUtc,
      mustChangePassword,
    } = result;

    if (
      typeof accessToken !== "string" ||
      typeof newRefreshToken !== "string" ||
      typeof mustChangePassword !== "boolean" ||
      !Number.isFinite(Date.parse(expiresAtUtc)) ||
      !Number.isFinite(Date.parse(refreshTokenExpiresAtUtc))
    ) {
      return NextResponse.json(
        { message: "پاسخ سرور برای تمدید نشست معتبر نیست." },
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
      newRefreshToken,
      refreshTokenExpiresAtUtc
    );
  } catch {
    return NextResponse.json(
      { message: "ارتباط با سرور برقرار نشد. دوباره تلاش کنید." },
      { status: 502 }
    );
  }
}
