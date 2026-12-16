"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

/**
 * Dummy submit: validates shape, then navigates to `/`. Replace the body of
 * `submit` with the real sign-in call (server action or route handler).
 */
export function LoginForm({ appName }: { appName: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  function submit(e?: FormEvent) {
    e?.preventDefault();
    if (pending) return;

    const mail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) {
      setError("Email tidak valid.");
      emailRef.current?.focus();
      return;
    }
    if (password.length < 6) {
      setError("Kata sandi minimal 6 karakter.");
      passwordRef.current?.focus();
      return;
    }

    setError(null);
    setPending(true);
    router.push("/");
  }

  return (
    <section className="rounded-[20px] border border-border bg-surface p-6 shadow-popover sm:p-10">
      <header>
        <p className="text-2xs font-semibold tracking-[0.06em] text-primary uppercase">
          Selamat datang kembali
        </p>
        <h1 className="mt-3 text-[22px] leading-7 font-semibold tracking-tight text-ink sm:text-[28px] sm:leading-9">
          Masuk ke akun Anda
        </h1>
        <p className="mt-2.5 text-sm leading-5 text-ink-muted sm:text-base sm:leading-[22px]">
          <span className="font-medium text-ink">{appName}</span> — form ini contoh. Tidak ada
          kredensial yang diperiksa.
        </p>
      </header>

      <form onSubmit={submit} className="mt-6 flex flex-col gap-4 sm:mt-7" noValidate>
        <Field label="Email" htmlFor="email" error={error ?? undefined}>
          <Input
            id="email"
            ref={emailRef}
            type="email"
            size={44}
            autoFocus
            autoComplete="email"
            inputMode="email"
            maxLength={120}
            invalid={Boolean(error)}
            disabled={pending}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </Field>
        <Field label="Kata sandi" htmlFor="password">
          <div className="relative">
            <Input
              id="password"
              ref={passwordRef}
              type={showPassword ? "text" : "password"}
              size={44}
              autoComplete="current-password"
              maxLength={72}
              disabled={pending}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pr-28"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-pressed={showPassword}
              aria-controls="password"
              disabled={pending}
              className="absolute inset-y-0 right-0 flex items-center rounded-[10px] px-3 text-xs font-semibold text-primary transition-colors duration-[120ms] ease-out hover:bg-primary-soft disabled:cursor-not-allowed disabled:opacity-45"
            >
              {showPassword ? "Sembunyikan" : "Tampilkan"}
            </button>
          </div>
        </Field>

        <Button type="submit" variant="primary" size="lg" full loading={pending} className="mt-1 h-11">
          Masuk
        </Button>
      </form>

      <p className="mt-5 text-center text-xs leading-4 text-ink-subtle">
        Belum punya akses? Hubungi admin.
      </p>
    </section>
  );
}
