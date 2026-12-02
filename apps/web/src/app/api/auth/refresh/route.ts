
import { NextRequest, NextResponse } from "next/server";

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

    if (
      typeof body.refreshToken !== "string" ||
      body.refreshToken.trim().length === 0
    ) {
      return NextResponse.json(
        { message: "توکن تمدید معتبر نیست." },
        { status: 400 }
      );
    }

    const response = await fetch(
      `${apiBaseUrl.replace(/\/+$/, "")}/api/v1/auth/refresh`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          refreshToken: body.refreshToken,
        }),
        cache: "no-store",
      }
    );

    const responseBody = await response.text();

    return new Response(responseBody, {
      status: response.status,
      headers: {
        "Content-Type":
          response.headers.get("Content-Type") ?? "application/json",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json(
      { message: "ارتباط با سرور برقرار نشد. دوباره تلاش کنید." },
      { status: 502 }
    );
  }
}
