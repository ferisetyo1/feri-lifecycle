import type { Metadata } from "next";
import Link from "next/link";
import { formatRupiah } from "@/lib/money";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard } from "@/components/ui/stat-card";
import { Card } from "@/components/ui/card";
import { Sparkline } from "@/components/ui/sparkline";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Money } from "@/components/ui/money";

export const metadata: Metadata = { title: "Dashboard" };

// Dummy data. Replace with a real read (see src/lib/db.ts) once the schema exists.
const KPI = [
  { label: "Pendapatan hari ini", value: formatRupiah(4_250_000), delta: "+12% vs kemarin", dir: "up" as const },
  { label: "Pesanan", value: "38", hint: "34 selesai · 4 batal" },
  { label: "Rata-rata pesanan", value: formatRupiah(111_800), hint: "dari 38 pesanan" },
  { label: "Pelanggan baru", value: "7", hint: "bulan ini" },
];

const SERI = [820, 932, 901, 1290, 1330, 1120, 1450];
const HARI = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

const TERAKHIR = [
  { id: "1", waktu: "14:32", no: "INV-20261214-009", item: 3, status: "Lunas" as const, total: 245_000 },
  { id: "2", waktu: "13:07", no: "INV-20261214-008", item: 1, status: "Lunas" as const, total: 89_000 },
  { id: "3", waktu: "11:45", no: "INV-20261214-007", item: 5, status: "Batal" as const, total: 512_000 },
  { id: "4", waktu: "09:18", no: "INV-20261214-006", item: 2, status: "Lunas" as const, total: 150_000 },
];

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-3">
      <PageHeader title="Dashboard" />

      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {KPI.map((k) => (
          <StatCard key={k.label} label={k.label} value={k.value} delta={k.delta} deltaDir={k.dir} hint={k.hint} />
        ))}
      </dl>

      <div className="grid grid-cols-1 items-start gap-3 lg:grid-cols-[minmax(0,1fr)_360px]">
        <Card
          title="Pendapatan 7 hari"
          padded={0}
          action={
            <Link href="/laporan" className="rounded-sm text-xs font-medium text-primary hover:text-primary-hover">
              Laporan
            </Link>
          }
        >
          <div className="flex flex-col gap-2 p-4">
            <Sparkline
              data={SERI}
              width={720}
              height={28}
              ariaLabel="Pendapatan 7 hari: 820, 932, 901, 1290, 1330, 1120, 1450 ribu rupiah"
              className="h-7 w-full"
            />
            <div className="flex justify-between text-2xs text-ink-subtle tabular-nums">
              {HARI.map((h) => (
                <span key={h}>{h}</span>
              ))}
            </div>
          </div>
        </Card>

        <Card title="Perlu perhatian" padded={0} action={<span className="text-2xs text-ink-muted tabular-nums">3 item</span>}>
          <ul className="divide-y divide-border-subtle">
            {[
              { nama: "Stok menipis: Kopi Arabika", tone: "warning" as const, label: "Kurang" },
              { nama: "Stok habis: Gula 1 kg", tone: "danger" as const, label: "Habis" },
              { nama: "Pesanan menunggu konfirmasi", tone: "info" as const, label: "Baru" },
            ].map((row) => (
              <li key={row.nama} className="flex h-10 items-center gap-2 px-4">
                <span className="min-w-0 flex-1 truncate text-xs text-ink">{row.nama}</span>
                <Badge tone={row.tone}>{row.label}</Badge>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card
        title="Pesanan terakhir"
        padded={0}
        action={
          <Link href="/produk" className="rounded-sm text-xs font-medium text-primary hover:text-primary-hover">
            Lihat semua
          </Link>
        }
      >
        {TERAKHIR.length === 0 ? (
          <EmptyState compact icon="receipt" title="Belum ada pesanan" hint="Pesanan muncul di sini setelah dibuat." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] border-collapse text-sm">
              <caption className="sr-only">Pesanan terakhir hari ini</caption>
              <thead className="bg-surface-2">
                <tr className="h-[30px]">
                  {[
                    { k: "waktu", l: "Waktu", c: "w-16 text-left" },
                    { k: "no", l: "Nomor", c: "w-48 text-left" },
                    { k: "item", l: "Item", c: "w-20 text-left" },
                    { k: "status", l: "Status", c: "w-24 text-left" },
                    { k: "total", l: "Total", c: "w-32 text-right" },
                  ].map((h) => (
                    <th
                      key={h.k}
                      scope="col"
                      className={`px-2 text-2xs font-medium tracking-[0.04em] text-ink-muted uppercase ${h.c}`}
                    >
                      {h.l}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {TERAKHIR.map((t) => (
                  <tr key={t.id} className="h-[34px] border-t border-border-subtle hover:bg-surface-2">
                    <td className="px-2 text-xs text-ink-muted tabular-nums">{t.waktu}</td>
                    <td className="px-2 font-mono text-xs text-ink">{t.no}</td>
                    <td className="px-2 text-xs text-ink-muted tabular-nums">{t.item} item</td>
                    <td className="px-2">
                      <Badge tone={t.status === "Lunas" ? "success" : "danger"}>{t.status}</Badge>
                    </td>
                    <td className="px-2 text-right">
                      <Money value={t.total} size={13} tone={t.status === "Batal" ? "strike" : "default"} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
