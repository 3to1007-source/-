import { requireUser } from "@/lib/auth";
import TopHeader from "@/components/TopHeader";
import BottomNav from "@/components/BottomNav";

export default async function MainLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();

  return (
    <div className="flex min-h-dvh flex-col">
      <TopHeader user={user} />
      <main className="mx-auto w-full max-w-lg flex-1 px-4 pb-24 pt-4">{children}</main>
      <BottomNav />
    </div>
  );
}
