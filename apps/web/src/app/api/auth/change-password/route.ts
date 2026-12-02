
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
    const body = await request.json();

    if (
      typeof body.currentPassword !== "string" ||
      typeof body.newPassword !== "string"
    ) {
      return NextResponse.json(
        { message: "اطلاعات تغییر رمز عبور معتبر نیست." },
        { status: 400 }
      );
    }

    const response = await fetch(
      `${apiBaseUrl.replace(/\/+$/, "")}/api/v1/auth/change-password`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          currentPassword: body.currentPassword,
          newPassword: body.newPassword,
        }),
        cache: "no-store",
      }
    );

    const responseBody = await response.text();

    if (response.ok) {
      const successResponse = new NextResponse(
        responseBody || null,
        {
          status: response.status,
          headers: { "Cache-Control": "no-store" },
        }
      );

      return clearAuthCookies(successResponse);
    }

    return new NextResponse(responseBody || null, {
      status: response.status,
      headers: {
        "Cache-Control": "no-store",
        ...(response.headers.get("Content-Type")
          ? { "Content-Type": response.headers.get("Content-Type")! }
          : {}),
      },
    });
  } catch {
    return NextResponse.json(
      { message: "ارتباط با سرور برقرار نشد. دوباره تلاش کنید." },
      { status: 502 }
    );
  }
}
