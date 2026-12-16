"use client";

import { useMemo, useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { Toolbar } from "@/components/ui/toolbar";
import { SearchInput } from "@/components/ui/search-input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Money } from "@/components/ui/money";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";

type Produk = { id: string; nama: string; sku: string; kategori: string; stok: number; harga: number };

// Dummy rows: replace with a server read once the schema exists.
const ROWS: Produk[] = [
  { id: "1", nama: "Kopi Arabika 250 g", sku: "KOPI-250", kategori: "Minuman", stok: 42, harga: 95_000 },
  { id: "2", nama: "Gula Pasir 1 kg", sku: "GULA-1K", kategori: "Sembako", stok: 0, harga: 18_000 },
  { id: "3", nama: "Susu UHT 1 L", sku: "SUSU-1L", kategori: "Minuman", stok: 8, harga: 24_000 },
  { id: "4", nama: "Teh Celup 25 pcs", sku: "TEH-25", kategori: "Minuman", stok: 120, harga: 12_500 },
  { id: "5", nama: "Minyak Goreng 2 L", sku: "MINYAK-2L", kategori: "Sembako", stok: 3, harga: 38_000 },
];

export default function ProdukPage() {
  const [cari, setCari] = useState("");
  const [kategori, setKategori] = useState("");
  const [halaman, setHalaman] = useState(1);

  const hasil = useMemo(
    () =>
      ROWS.filter(
        (p) =>
          (kategori === "" || p.kategori === kategori) &&
          (p.nama.toLowerCase().includes(cari.toLowerCase()) ||
            p.sku.toLowerCase().includes(cari.toLowerCase())),
      ),
    [cari, kategori],
  );

  const tampil = hasil.slice((halaman - 1) * 2, halaman * 2);

  return (
    <div className="flex flex-col gap-3">
      <PageHeader
        title="Produk"
        subtitle={`${ROWS.length} produk`}
        actions={<Button variant="primary">Tambah produk</Button>}
      />

      <Card padded={0}>
        <div className="border-b border-border-subtle p-3">
          <Toolbar>
            <SearchInput
              value={cari}
              onChange={setCari}
              placeholder="Cari nama atau SKU…"
              aria-label="Cari produk"
              className="w-full sm:w-64"
            />
            <Select
              aria-label="Kategori"
              value={kategori}
              onChange={(e) => setKategori(e.target.value)}
              placeholder="Semua kategori"
              options={[
                { value: "Minuman", label: "Minuman" },
                { value: "Sembako", label: "Sembako" },
              ]}
            />
            <span className="ml-auto text-xs text-ink-muted tabular-nums">{hasil.length} hasil</span>
          </Toolbar>
        </div>

        {hasil.length === 0 ? (
          <EmptyState title="Tidak ada produk" hint="Ubah kata kunci atau filter kategori." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-sm">
              <caption className="sr-only">Daftar produk</caption>
              <thead className="bg-surface-2">
                <tr className="h-10">
                  {[
                    { l: "Nama", c: "text-left" },
                    { l: "SKU", c: "w-32 text-left" },
                    { l: "Kategori", c: "w-32 text-left" },
                    { l: "Stok", c: "w-20 text-right" },
                    { l: "Harga", c: "w-32 text-right" },
                  ].map((h) => (
                    <th
                      key={h.l}
                      scope="col"
                      className={`px-3 text-2xs font-medium tracking-[0.04em] text-ink-muted uppercase ${h.c}`}
                    >
                      {h.l}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tampil.map((p) => (
                  <tr key={p.id} className="h-[var(--row-h)] border-t border-border-subtle hover:bg-surface-2">
                    <td className="px-3 text-sm text-ink">{p.nama}</td>
                    <td className="px-3 font-mono text-xs text-ink-muted">{p.sku}</td>
                    <td className="px-3 text-xs text-ink-muted">{p.kategori}</td>
                    <td className="px-3 text-right">
                      {p.stok === 0 ? (
                        <Badge tone="danger">Habis</Badge>
                      ) : p.stok < 10 ? (
                        <Badge tone="warning">{p.stok}</Badge>
                      ) : (
                        <span className="text-xs text-ink-muted tabular-nums">{p.stok}</span>
                      )}
                    </td>
                    <td className="px-3 text-right">
                      <Money value={p.harga} size={13} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="border-t border-border-subtle p-3">
          <Pagination page={halaman} pageSize={2} total={hasil.length} onPage={setHalaman} />
        </div>
      </Card>
    </div>
  );
}
