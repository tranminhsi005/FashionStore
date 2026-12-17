import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";
import { PageMotion } from "../ui";
import FsChatWidget from "../agent/FsChatWidget";
import { useAiAgent } from "../../hooks/useAiAgent";

function AdminLayout() {
  const { isOpen: aiOpen, viewMode: aiViewMode } = useAiAgent();
  const isDockedDesktop = aiOpen && aiViewMode === "docked";

  return (
    <div
      className={`min-h-screen bg-paper text-ink transition-[padding] duration-300 lg:flex ${
        isDockedDesktop ? "lg:pr-[420px]" : ""
      }`}
    >
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <AdminHeader />
        <main className="flex-1 p-4 md:p-7 lg:p-8">
          <div className="mx-auto w-full max-w-[1440px]">
            <PageMotion />
          </div>
        </main>
      </div>
      <FsChatWidget mode="admin" />
    </div>
  );
}

export default AdminLayout;
