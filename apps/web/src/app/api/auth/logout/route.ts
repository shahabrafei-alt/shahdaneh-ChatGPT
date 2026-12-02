
import { NextRequest, NextResponse } from "next/server";
import {
  clearAuthCookies,
  getAccessToken,
} from "@/lib/auth-cookies";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const apiBaseUrl = process.env.API_BASE_URL;
  const accessToken = getAccessToken(request);

  if (!apiBaseUrl) {
    return NextResponse.json(
      { message: "تنظیم آدرس سرور API انجام نشده است." },
      { status: 500 }
    );
  }

  if (!accessToken) {
    return clearAuthCookies(
      NextResponse.json(
        { message: "نشست کاربری معتبر نیست." },
        { status: 401 }
      )
    );
  }

  try {
    const response = await fetch(
      `${apiBaseUrl.replace(/\/+$/, "")}/api/v1/auth/logout`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        cache: "no-store",
      }
    );

    if (!response.ok) {
      const responseBody = await response.text();

      const errorResponse = new NextResponse(responseBody || null, {
        status: response.status,
        headers: {
          "Cache-Control": "no-store",
          ...(response.headers.get("Content-Type")
            ? { "Content-Type": response.headers.get("Content-Type")! }
            : {}),
        },
      });

      if (response.status === 401) {
        return clearAuthCookies(errorResponse);
      }

      return errorResponse;
    }

    return clearAuthCookies(
      NextResponse.json(
        { message: "خروج از حساب با موفقیت انجام شد." },
        {
          status: 200,
          headers: { "Cache-Control": "no-store" },
        }
      )
    );
  } catch {
    return NextResponse.json(
      { message: "ارتباط با سرور برقرار نشد. دوباره تلاش کنید." },
      { status: 502 }
    );
  }
}
