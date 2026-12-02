
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const dashboardItems = [
  { title: "خرید", description: "ثبت و مدیریت خریدها", icon: "🛒" },
  { title: "فروش", description: "ثبت و مدیریت فروش‌ها", icon: "🧾" },
  { title: "موجودی انبار", description: "مشاهده موجودی محصولات", icon: "📦" },
  { title: "لیست خرید", description: "مدیریت اقلام موردنیاز", icon: "📋" },
  { title: "انبارگردانی", description: "ثبت و کنترل موجودی واقعی", icon: "📊" },
  { title: "مدیریت کاربران", description: "مدیریت حساب‌ها و دسترسی‌ها", icon: "👥" },
];

const secondaryItems = [
  { title: "محصولات", icon: "＋" },
  { title: "تأمین‌کنندگان", icon: "🏢" },
  { title: "گزارش‌ها", icon: "📈" },
];

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("shahdaneh_access")?.value;

  if (!accessToken) {
    redirect("/login");
  }

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <button className="icon-button" aria-label="باز کردن منو">
          <span>☰</span>
        </button>

        <div className="brand">
          <h1>شاهدانه</h1>
          <p>سامانه مدیریت کسب‌وکار</p>
        </div>

        <button className="icon-button" aria-label="اعلان‌ها">
          <span>🔔</span>
        </button>
      </header>

      <section className="welcome">
        <h2>داشبورد مدیریت</h2>
        <p>به سامانه مدیریت کسب‌وکار شاهدانه خوش آمدید.</p>
      </section>

      <section className="dashboard-grid" aria-label="بخش‌های اصلی">
        {dashboardItems.map((item) => (
          <button className="dashboard-card" key={item.title}>
            <span className="card-icon" aria-hidden="true">
              {item.icon}
            </span>
            <span className="card-title">{item.title}</span>
            <span className="card-description">{item.description}</span>
          </button>
        ))}
      </section>

      <nav className="secondary-navigation" aria-label="دسترسی‌های دیگر">
        {secondaryItems.map((item) => (
          <button className="secondary-item" key={item.title}>
            <span aria-hidden="true">{item.icon}</span>
            <span>{item.title}</span>
          </button>
        ))}
      </nav>

      <footer className="dashboard-footer">
        <span>شاهدانه</span>
        <span>سامانه مدیریت کسب‌وکار</span>
      </footer>
    </main>
  );
}
