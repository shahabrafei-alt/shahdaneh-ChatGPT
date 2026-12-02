
import { NextRequest, NextResponse } from "next/server";

const ACCESS_COOKIE = "shahdaneh_access";
const REFRESH_COOKIE = "shahdaneh_refresh";

function cookieOptions(expires: Date) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    expires,
  };
}

export function setAuthCookies(
  response: NextResponse,
  accessToken: string,
  accessExpiresAtUtc: string,
  refreshToken: string,
  refreshExpiresAtUtc: string
) {
  response.cookies.set(
    ACCESS_COOKIE,
    accessToken,
    cookieOptions(new Date(accessExpiresAtUtc))
  );

  response.cookies.set(
    REFRESH_COOKIE,
    refreshToken,
    cookieOptions(new Date(refreshExpiresAtUtc))
  );

  return response;
}

export function getAccessToken(request: NextRequest) {
  return request.cookies.get(ACCESS_COOKIE)?.value ?? null;
}

export function getRefreshToken(request: NextRequest) {
  return request.cookies.get(REFRESH_COOKIE)?.value ?? null;
}

export function clearAuthCookies(response: NextResponse) {
  response.cookies.set(ACCESS_COOKIE, "", {
    ...cookieOptions(new Date(0)),
    maxAge: 0,
  });

  response.cookies.set(REFRESH_COOKIE, "", {
    ...cookieOptions(new Date(0)),
    maxAge: 0,
  });

  return response;
}
