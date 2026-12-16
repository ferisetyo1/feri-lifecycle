import type { Metadata } from "next";
import { formatRupiah } from "@/lib/money";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { StatCard } from "@/components/ui/stat-card";
import { BarRow } from "@/components/ui/bar-row";
import { Money } from "@/components/ui/money";

export const metadata: Metadata = { title: "Laporan" };

// Dummy aggregates. Replace with a real grouped read (see src/lib/db.ts).
const RINGKASAN = [
  { label: "Pendapatan", value: formatRupiah(28_450_000), delta: "+8% vs bulan lalu", dir: "up" as const },
  { label: "Jumlah pesanan", value: "412", hint: "bulan ini" },
  { label: "Rata-rata pesanan", value: formatRupiah(69_000), hint: "412 pesanan" },
];

const PER_KATEGORI = [
  { nama: "Minuman", total: 12_800_000 },
  { nama: "Sembako", total: 8_450_000 },
  { nama: "Snack", total: 4_300_000 },
  { nama: "Lainnya", total: 2_900_000 },
];

const PER_HARI = [
  { hari: "Senin", total: 3_120_000 },
  { hari: "Selasa", total: 4_050_000 },
  { hari: "Rabu", total: 2_980_000 },
  { hari: "Kamis", total: 4_760_000 },
  { hari: "Jumat", total: 5_210_000 },
];

export default function LaporanPage() {
  const maks = Math.max(...PER_KATEGORI.map((k) => k.total));
  const maksHari = Math.max(...PER_HARI.map((h) => h.total));

  return (
    <div className="flex flex-col gap-3">
      <PageHeader title="Laporan" subtitle="Bulan ini" />

      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {RINGKASAN.map((r) => (
          <StatCard key={r.label} label={r.label} value={r.value} delta={r.delta} deltaDir={r.dir} hint={r.hint} />
        ))}
      </dl>

      <div className="grid grid-cols-1 items-start gap-3 lg:grid-cols-2">
        <Card title="Per kategori" padded={16}>
          <ul className="flex flex-col gap-3">
            {PER_KATEGORI.map((k) => (
              <li key={k.nama}>
                <BarRow value={k.total} max={maks} label={k.nama} valueLabel={<Money value={k.total} size={12} />} />
              </li>
            ))}
          </ul>
        </Card>

        <Card title="Per hari" padded={16}>
          <ul className="flex flex-col gap-3">
            {PER_HARI.map((h) => (
              <li key={h.hari}>
                <BarRow
                  value={h.total}
                  max={maksHari}
                  tone="success"
                  label={h.hari}
                  valueLabel={<Money value={h.total} size={12} />}
                />
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}
