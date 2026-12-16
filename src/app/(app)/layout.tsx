import { Sidebar } from "@/components/sidebar";
import { TopBar } from "@/components/top-bar";
import { requireUser } from "@/lib/auth";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await requireUser();
  return (
    <div className="min-h-screen bg-[#F5F8F6] lg:flex">
      <Sidebar name={session.name} role={session.role} shopId={session.shopId} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar name={session.name} role={session.role} shopId={session.shopId} />
        <main className="min-w-0 flex-1 print:p-0">
          <div className="mx-auto w-full max-w-[1380px] px-4 py-6 sm:px-7 sm:py-7 lg:px-9 lg:py-8 print:max-w-none print:p-0">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
