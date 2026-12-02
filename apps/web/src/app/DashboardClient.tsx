
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type IconName =
  | "cart"
  | "receipt"
  | "package"
  | "clipboard"
  | "chart"
  | "users"
  | "plus"
  | "building"
  | "bell"
  | "menu"
  | "close"
  | "logout";

function AppIcon({
  name,
  size = 32,
}: {
  name: IconName;
  size?: number;
}) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  const paths: Record<IconName, React.ReactNode> = {
    cart: (
      <>
        <circle cx="9" cy="21" r="1" />
        <circle cx="20" cy="21" r="1" />
        <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
      </>
    ),
    receipt: (
      <>
        <path d="M4 2h16v20l-3-2-3 2-3-2-3 2-4-2V2Z" />
        <path d="M8 8h8M8 12h8M8 16h5" />
      </>
    ),
    package: (
      <>
        <path d="m12 2 9 5v10l-9 5-9-5V7l9-5Z" />
        <path d="m3 7 9 5 9-5M12 12v10M7.5 4.5l9 5" />
      </>
    ),
    clipboard: (
      <>
        <rect x="4" y="4" width="16" height="18" rx="2" />
        <path d="M9 4.5V3a2 2 0 0 1 4 0v1.5" />
        <path d="m8 11 1.5 1.5L12 10M14 12h3M8 17l1.5 1.5L12 16M14 18h3" />
      </>
    ),
    chart: (
      <>
        <path d="M3 3v18h18" />
        <path d="M8 16v-5M13 16V7M18 16v-9" />
      </>
    ),
    users: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    building: (
      <>
        <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-5h6v5M9 9h.01M15 9h.01M9 12h.01M15 12h.01" />
      </>
    ),
    bell: (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
        <path d="M10 21h4" />
      </>
    ),
    menu: <path d="M4 6h16M4 12h16M4 18h16" />,
    close: <path d="m18 6-12 12M6 6l12 12" />,
    logout: (
      <>
        <path d="M10 17l5-5-5-5M15 12H3" />
        <path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" />
      </>
    ),
  };

  return <svg {...common}>{paths[name]}</svg>;
}

const dashboardItems: {
  title: string;
  description: string;
  icon: IconName;
}[] = [
  {
    title: "خرید",
    description: "ثبت و مدیریت خریدها",
    icon: "cart",
  },
  {
    title: "فروش",
    description: "ثبت و مدیریت فروش‌ها",
    icon: "receipt",
  },
  {
    title: "موجودی انبار",
    description: "مشاهده موجودی محصولات",
    icon: "package",
  },
  {
    title: "لیست خرید",
    description: "مدیریت اقلام موردنیاز",
    icon: "clipboard",
  },
  {
    title: "انبارگردانی",
    description: "ثبت و کنترل موجودی واقعی",
    icon: "chart",
  },
  {
    title: "مدیریت کاربران",
    description: "مدیریت حساب‌ها و دسترسی‌ها",
    icon: "users",
  },
];

const secondaryItems: {
  title: string;
  icon: IconName;
}[] = [
  { title: "محصولات", icon: "plus" },
  { title: "تأمین‌کنندگان", icon: "building" },
  { title: "گزارش‌ها", icon: "chart" },
];

export default function DashboardClient() {
  const router = useRouter();

  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);
    setError("");

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        cache: "no-store",
      });

      if (response.ok || response.status === 401) {
        router.replace("/login");
        router.refresh();
        return;
      }

      setError("خروج از حساب انجام نشد. دوباره تلاش کنید.");
      setLoggingOut(false);
    } catch {
      setError("ارتباط با سرور برقرار نشد. دوباره تلاش کنید.");
      setLoggingOut(false);
    }
  }

  return (
    <>
      <main className="dashboard">
        <header className="dashboard-header">
          <button
            className="icon-button"
            type="button"
            aria-label="باز کردن منو"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
          >
            <AppIcon name="menu" size={25} />
          </button>

          <div className="brand">
            <h1>شاهدانه</h1>
            <p>سامانه مدیریت کسب‌وکار</p>
          </div>

          <button
            className="icon-button"
            type="button"
            aria-label="اعلان‌ها"
          >
            <AppIcon name="bell" size={23} />
          </button>
        </header>

        <section className="welcome">
          <h2>داشبورد مدیریت</h2>
          <p>به سامانه مدیریت کسب‌وکار شاهدانه خوش آمدید.</p>
        </section>

        <section
          className="dashboard-grid"
          aria-label="بخش‌های اصلی"
        >
          {dashboardItems.map((item) => (
            <button
              className="dashboard-card"
              key={item.title}
              type="button"
            >
              <span className="card-icon">
                <AppIcon name={item.icon} size={32} />
              </span>

              <span className="card-title">{item.title}</span>

              <span className="card-description">
                {item.description}
              </span>
            </button>
          ))}
        </section>

        <nav
          className="secondary-navigation"
          aria-label="دسترسی‌های دیگر"
        >
          {secondaryItems.map((item) => (
            <button
              className="secondary-item"
              key={item.title}
              type="button"
            >
              <span className="secondary-icon">
                <AppIcon name={item.icon} size={25} />
              </span>
              <span>{item.title}</span>
            </button>
          ))}
        </nav>

        <footer className="dashboard-footer">
          <span>شاهدانه</span>
          <span>سامانه مدیریت کسب‌وکار</span>
        </footer>
      </main>

      {menuOpen && (
        <div
          className="drawer-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setMenuOpen(false);
            }
          }}
        >
          <aside
            className="side-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="منوی اصلی"
          >
            <div className="drawer-header">
              <div>
                <h2>شاهدانه</h2>
                <p>سامانه مدیریت کسب‌وکار</p>
              </div>

              <button
                className="icon-button"
                type="button"
                aria-label="بستن منو"
                onClick={() => setMenuOpen(false)}
              >
                <AppIcon name="close" size={22} />
              </button>
            </div>

            <div className="drawer-content">
              <p className="drawer-section-title">دسترسی سریع</p>

              {dashboardItems.map((item) => (
                <div className="drawer-item" key={item.title}>
                  <AppIcon name={item.icon} size={21} />
                  <span>{item.title}</span>
                </div>
              ))}

              <div className="drawer-divider" />

              <p className="drawer-section-title">سایر بخش‌ها</p>

              {secondaryItems.map((item) => (
                <div className="drawer-item" key={item.title}>
                  <AppIcon name={item.icon} size={21} />
                  <span>{item.title}</span>
                </div>
              ))}
            </div>

            <div className="drawer-footer">
              {error && (
                <p className="drawer-error">{error}</p>
              )}

              <button
                className="logout-button"
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
              >
                <AppIcon name="logout" size={21} />
                <span>
                  {loggingOut ? "در حال خروج..." : "خروج از حساب"}
                </span>
              </button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
