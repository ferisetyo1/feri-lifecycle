import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Masuk" };

const FEATURES = [
  { title: "Cepat", desc: "Alur utama selesai dalam tiga klik." },
  { title: "Jelas", desc: "Satu bahasa desain untuk semua halaman." },
  { title: "Aksesibel", desc: "Fokus terlihat, kontras cukup, target sentuh 44px." },
] as const;

function CheckMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m5 12.5 4.5 4.5L19 7" />
    </svg>
  );
}

export default function MasukPage() {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(440px,44%)_minmax(0,1fr)]">
      <aside className="relative hidden overflow-hidden bg-primary-hover px-12 py-12 text-ink-inverse lg:flex lg:flex-col lg:justify-between xl:px-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 -right-28 size-[520px] rounded-full bg-primary/50"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-24 size-[380px] rounded-full bg-primary-soft/10"
        />

        <div className="relative flex flex-col gap-12">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-surface text-base font-bold text-primary-ink"
            >
              A
            </span>
            <div>
              <p className="text-lg leading-6 font-semibold">Aplikasi Demo</p>
              <p className="text-sm text-primary-soft">Starter template</p>
            </div>
          </div>

          <div className="max-w-[480px]">
            <p className="text-xs font-semibold tracking-[0.12em] text-primary-soft uppercase">
              Panel samping yang bisa diganti
            </p>
            <p className="mt-4 text-[52px] leading-[1.12] font-semibold tracking-tight text-ink-inverse">
              Mulai dari
              <br />
              satu shell.
            </p>
            <p className="mt-6 max-w-[460px] text-base leading-[26px] text-primary-soft">
              Dua panel, satu form. Ganti judul, fitur, dan monogram — tata letaknya tetap.
            </p>
          </div>

          <ul className="flex flex-col gap-6">
            {FEATURES.map((feature) => (
              <li key={feature.title} className="flex items-start gap-4">
                <span
                  aria-hidden="true"
                  className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft/15 text-ink-inverse"
                >
                  <CheckMark />
                </span>
                <div>
                  <p className="text-base leading-5 font-semibold">{feature.title}</p>
                  <p className="mt-1 text-sm leading-[18px] text-primary-soft">{feature.desc}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-primary-soft">Satu aplikasi · Akses sesuai peran</p>
      </aside>

      <section className="flex min-h-dvh flex-col bg-bg">
        <div className="relative overflow-hidden bg-primary-hover px-5 pt-6 pb-12 text-ink-inverse lg:hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 -right-16 size-64 rounded-full bg-primary/50"
          />
          <div className="relative flex items-center gap-3">
            <span
              aria-hidden="true"
              className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-surface text-sm font-bold text-primary-ink"
            >
              A
            </span>
            <div>
              <p className="text-base leading-6 font-semibold">Aplikasi Demo</p>
              <p className="text-xs text-primary-soft">Starter template</p>
            </div>
          </div>
          <p className="relative mt-6 text-2xl leading-[30px] font-semibold tracking-tight">
            Mulai dari satu shell.
          </p>
          <p className="relative mt-1 text-xs leading-[18px] text-primary-soft">
            Form di bawah hanya contoh; belum ada autentikasi.
          </p>
        </div>

        <div className="relative -mt-7 flex flex-1 items-start justify-center px-5 pb-8 sm:px-8 lg:mt-0 lg:items-center lg:px-12 lg:py-10">
          <div className="w-full max-w-[440px]">
            <LoginForm appName="Aplikasi Demo" />
          </div>
        </div>

        <footer className="flex flex-col items-center gap-1.5 px-5 pb-6 text-xs leading-4 text-ink-subtle lg:pb-8">
          <p className="lg:hidden">Akses sesuai peran</p>
          <p>Satu aplikasi · v0.1.0</p>
        </footer>
      </section>
    </div>
  );
}
