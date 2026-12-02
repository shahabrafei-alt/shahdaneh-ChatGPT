
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import DashboardClient from "./DashboardClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("shahdaneh_access")?.value;

  if (!accessToken) {
    redirect("/login");
  }

  return <DashboardClient />;
}
