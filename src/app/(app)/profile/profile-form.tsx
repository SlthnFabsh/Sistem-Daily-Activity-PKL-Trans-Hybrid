"use client";

import { useActionForm } from "@/lib/use-action-form";
import { updateAccountProfile } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/notice";
import { Phone, User } from "lucide-react";
import type { ActionResult } from "@/lib/action-result";

const initialState: ActionResult = { ok: false };

export function AccountProfileForm({
  defaultValues,
}: {
  defaultValues: { name: string; phone: string };
}) {
  const [state, formAction, pending] = useActionForm(
    updateAccountProfile,
    initialState
  );

  return (
    <form action={formAction} className="space-y-4">
      {state.message && (
        <Notice tone={state.ok ? "success" : "error"}>{state.message}</Notice>
      )}

      <Input
        label="Nama"
        name="name"
        type="text"
        defaultValue={defaultValues.name}
        placeholder="Masukkan nama lengkap Anda"
        error={state.fieldErrors?.name?.[0]}
        icon={User}
        required
      />

      <Input
        label="Nomor Telepon"
        name="phone"
        type="tel"
        defaultValue={defaultValues.phone}
        placeholder="Contoh: 0812 3456 7890"
        error={state.fieldErrors?.phone?.[0]}
        icon={Phone}
      />

      <div className="flex justify-end pt-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Menyimpan..." : "Simpan Perubahan"}
        </Button>
      </div>
    </form>
  );
}
