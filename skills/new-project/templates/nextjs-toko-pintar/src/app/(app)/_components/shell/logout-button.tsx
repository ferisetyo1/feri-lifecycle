"use client";

// Dummy session control: the starter has no auth yet. Replace the body with the
// real sign-out (cookie clear + redirect) once an auth provider is wired.
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";

export function LogoutButton() {
  const [pending, start] = useTransition();
  const router = useRouter();

  return (
    <Button
      variant="secondary"
      size="sm"
      loading={pending}
      onClick={() => start(() => router.push("/masuk"))}
    >
      Keluar
    </Button>
  );
}
