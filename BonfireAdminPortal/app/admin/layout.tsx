import { Sidebar } from "@/components/dashboard/Sidebar";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-bg-base">
      <Sidebar />
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden" style={{ marginLeft: "var(--sidebar-width)" }}>
        {children}
      </div>
    </div>
  );
}
