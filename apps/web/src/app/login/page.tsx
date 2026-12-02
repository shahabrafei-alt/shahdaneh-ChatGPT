
"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

const BUSINESS_ID = "25a5e2a2-0acf-4435-8fe9-30df7a885af7";

type PageMode = "login" | "change-password";

export default function LoginPage() {
  const router = useRouter();

  const [mode, setMode] = useState<PageMode>("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessId: BUSINESS_ID,
          username: username.trim(),
          password,
          clientType: "web",
        }),
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.message ?? "نام کاربری یا رمز عبور صحیح نیست.");
        return;
      }

      if (result.mustChangePassword) {
        setMode("change-password");
        setError("");
        return;
      }

      router.replace("/");
    } catch {
      setError("ارتباط با سرور برقرار نشد. دوباره تلاش کنید.");
    } finally {
      setLoading(false);
    }
  }

  async function handleChangePassword(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");

    if (newPassword.length < 6 || newPassword.length > 15) {
      setError("رمز عبور جدید باید بین ۶ تا ۱۵ نویسه باشد.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("رمز عبور جدید و تکرار آن یکسان نیستند.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: password,
          newPassword,
        }),
        cache: "no-store",
      });

      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        setError(result.message ?? "تغییر رمز عبور انجام نشد.");
        return;
      }

      setPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setMode("login");
      setError("رمز عبور با موفقیت تغییر کرد. اکنون با رمز جدید وارد شوید.");
    } catch {
      setError("ارتباط با سرور برقرار نشد. دوباره تلاش کنید.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page" dir="rtl">
      <section className="login-card">
        <header className="login-header">
          <h1>شاهدانه</h1>
          <p>سامانه مدیریت کسب‌وکار</p>
        </header>

        {mode === "login" ? (
          <>
            <h2>ورود به حساب کاربری</h2>

            <form onSubmit={handleLogin} className="login-form">
              <label htmlFor="username">نام کاربری</label>
              <input
                id="username"
                type="text"
                autoComplete="username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                required
                disabled={loading}
              />

              <label htmlFor="password">رمز عبور</label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                disabled={loading}
              />

              {error && (
                <p className="login-message" role="alert">
                  {error}
                </p>
              )}

              <button type="submit" disabled={loading}>
                {loading ? "در حال ورود..." : "ورود"}
              </button>
            </form>
          </>
        ) : (
          <>
            <h2>تغییر رمز عبور اولیه</h2>
            <p className="login-description">
              برای ادامه کار، رمز عبور اولیه خود را تغییر دهید.
            </p>

            <form
              onSubmit={handleChangePassword}
              className="login-form"
            >
              <label htmlFor="new-password">رمز عبور جدید</label>
              <input
                id="new-password"
                type="password"
                autoComplete="new-password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                minLength={6}
                maxLength={15}
                required
                disabled={loading}
              />

              <label htmlFor="confirm-password">
                تکرار رمز عبور جدید
              </label>
              <input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) =>
                  setConfirmPassword(event.target.value)
                }
                minLength={6}
                maxLength={15}
                required
                disabled={loading}
              />

              {error && (
                <p className="login-message" role="alert">
                  {error}
                </p>
              )}

              <button type="submit" disabled={loading}>
                {loading ? "در حال ثبت..." : "ثبت رمز عبور جدید"}
              </button>
            </form>
          </>
        )}
      </section>
    </main>
  );
}
