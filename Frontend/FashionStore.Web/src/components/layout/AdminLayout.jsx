import { Outlet } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";
import { PageMotion } from "../ui";

function AdminLayout() {
  return (
    <div className="min-h-screen bg-paper text-ink lg:flex">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <AdminHeader />
        <main className="flex-1 p-4 md:p-7 lg:p-8">
          <div className="mx-auto w-full max-w-[1440px]">
            <PageMotion>
              <Outlet />
            </PageMotion>
          </div>
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
