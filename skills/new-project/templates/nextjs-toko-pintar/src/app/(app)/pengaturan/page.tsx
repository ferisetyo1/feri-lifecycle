"use client";

import { useState } from "react";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Tabs } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/toast";

const TABS = [
  { value: "umum", label: "Umum" },
  { value: "tampilan", label: "Tampilan" },
];

export default function PengaturanPage() {
  const [tab, setTab] = useState("umum");
  const [nama, setNama] = useState("Aplikasi Demo");
  const [zona, setZona] = useState("Asia/Jakarta");
  const toast = useToast();

  return (
    <div className="flex flex-col gap-3">
      <PageHeader title="Pengaturan" subtitle="Data ini hanya contoh; belum tersimpan." />

      <Tabs items={TABS} value={tab} onChange={setTab} label="Bagian pengaturan" />

      {tab === "umum" ? (
        <Card title="Identitas" padded={20} className="max-w-xl">
          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              toast({ tone: "success", title: "Pengaturan disimpan (dummy)." });
            }}
          >
            <Field label="Nama aplikasi" htmlFor="nama" hint="Tampil di sidebar dan judul halaman." required>
              <Input id="nama" value={nama} onChange={(e) => setNama(e.target.value)} required />
            </Field>
            <Field label="Zona waktu" htmlFor="zona" hint="Dipakai untuk tanggal bisnis dan laporan.">
              <Select
                id="zona"
                value={zona}
                onChange={(e) => setZona(e.target.value)}
                options={[
                  { value: "Asia/Jakarta", label: "WIB (Asia/Jakarta)" },
                  { value: "Asia/Makassar", label: "WITA (Asia/Makassar)" },
                  { value: "Asia/Jayapura", label: "WIT (Asia/Jayapura)" },
                ]}
              />
            </Field>
            <div className="flex items-center gap-2">
              <Button type="submit" variant="primary">
                Simpan
              </Button>
              <Button variant="ghost" onClick={() => setNama("Aplikasi Demo")}>
                Reset
              </Button>
            </div>
          </form>
        </Card>
      ) : (
        <Card title="Tampilan" padded={20} className="max-w-xl">
          <p className="text-base text-ink-muted">
            Theme hanya light. Token warna, radius, dan skala teks ada di{" "}
            <code className="font-mono text-xs text-ink">src/app/globals.css</code>.
          </p>
        </Card>
      )}
    </div>
  );
}
