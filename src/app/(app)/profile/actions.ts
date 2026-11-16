"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireRole } from "@/lib/permissions";
import { unstable_update } from "@/lib/auth";
import { toFieldErrors, type ActionResult } from "@/lib/action-result";

// HRD dan Pembimbing hanya boleh mengubah nama dan nomor telepon.
const accountProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Nama wajib diisi (minimal 2 karakter).")
    .max(100, "Nama maksimal 100 karakter."),
  phone: z
    .string()
    .trim()
    .max(20, "Nomor telepon maksimal 20 karakter.")
    .refine(
      (value) => value === "" || /^[0-9+\-(). ]+$/.test(value),
      "Nomor telepon hanya boleh berisi angka, spasi, +, -, titik, dan tanda kurung."
    )
    .optional()
    .transform((value) => (value ? value : null)),
});

export async function updateAccountProfile(
  _prev: ActionResult,
  formData: FormData
): Promise<ActionResult> {
  const user = await requireRole(["HRD", "MENTOR"]);

  const parsed = accountProfileSchema.safeParse({
    name: formData.get("name") ?? "",
    phone: formData.get("phone") ?? "",
  });
  if (!parsed.success) {
    return { ok: false, fieldErrors: toFieldErrors(parsed.error) };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      name: parsed.data.name,
      phone: parsed.data.phone ?? null,
    },
  });

  // Segarkan nama di sesi agar sidebar langsung menampilkan nama terbaru.
  try {
    await unstable_update({ user: { name: parsed.data.name } });
  } catch {
    // Perubahan tetap tersimpan di database walau sesi gagal diperbarui.
  }

  revalidatePath("/profile");
  revalidatePath("/", "layout");

  return { ok: true, message: "Profil berhasil diperbarui." };
}
