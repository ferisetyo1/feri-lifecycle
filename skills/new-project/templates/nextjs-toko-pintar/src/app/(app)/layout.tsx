import { businessDate, formatTanggal } from "@/lib/date";
import { ToastProvider } from "@/components/ui/toast";
import { AppShell } from "./_components/shell/app-shell";
import { SkipLink } from "./_components/shell/skip-link";
import { FocusMain } from "./_components/shell/focus-main";

// Dummy session. Swap for the real one (cookie/DB read) when auth lands.
const DEMO = {
  shopName: "Aplikasi Demo",
  nama: "Admin Demo",
  role: "admin" as const,
};

export const metadata = { title: { default: "Aplikasi Demo", template: "%s — Aplikasi Demo" } };

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const today = formatTanggal(businessDate());

  return (
    <ToastProvider>
      <SkipLink />
      <FocusMain />
      <AppShell
        shopName={DEMO.shopName}
        role={DEMO.role}
        nama={DEMO.nama}
        date={today}
        badges={{ produk: 3 }}
      >
        {children}
      </AppShell>
    </ToastProvider>
  );
}
