import { ResidentLayoutClient } from "@/components/resident/ResidentLayoutClient";
import { Toaster } from "@/components/ui/toaster";

export default function ResidentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50/30">
      <ResidentLayoutClient>
        {children}
      </ResidentLayoutClient>
      <Toaster />
    </div>
  );
}
