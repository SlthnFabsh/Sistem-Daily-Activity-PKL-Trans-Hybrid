import { redirect } from "next/navigation";
import { requireRole } from "@/lib/permissions";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PasswordForm } from "@/components/account/password-form";
import { AccountProfileForm } from "./profile-form";
import { roleLabel } from "@/lib/navigation";
import {
  Building2,
  Mail,
  Phone,
  ShieldCheck,
  User,
} from "lucide-react";

export default async function AccountProfilePage() {
  const user = await requireRole(["HRD", "MENTOR"]);

  const account = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      name: true,
      email: true,
      phone: true,
      role: true,
      mentor: {
        select: {
          isPic: true,
          division: { select: { name: true } },
        },
      },
    },
  });

  if (!account) {
    redirect("/login");
  }

  return (
    <>
      <PageHeader
        title="Profil Saya"
        description="Kelola data akun dan password Anda"
      />

      <div className="space-y-6">
        <Card className="overflow-hidden">
          <div className="border-b border-border bg-gradient-to-r from-primary-soft/60 via-white to-white px-5 py-5 sm:px-6">
            <div className="flex items-start gap-4">
              <div className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border border-primary/10 bg-white text-primary shadow-sm">
                <User className="h-7 w-7" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-lg font-semibold tracking-tight text-text">
                  {account.name}
                </h2>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-text-muted">
                  <Mail className="h-3.5 w-3.5" /> {account.email}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Badge tone="primary">{roleLabel(account.role)}</Badge>
                  {account.mentor && (
                    <Badge tone="info">{account.mentor.division.name}</Badge>
                  )}
                  {account.mentor?.isPic && (
                    <Badge tone="success">PIC Divisi</Badge>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-px bg-border sm:grid-cols-2">
            <div className="bg-white px-5 py-4">
              <div className="flex items-center gap-2.5 text-text-muted">
                <User className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Nama
                </span>
              </div>
              <p className="mt-1.5 text-sm font-semibold text-text">
                {account.name}
              </p>
            </div>
            <div className="bg-white px-5 py-4">
              <div className="flex items-center gap-2.5 text-text-muted">
                <Mail className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Email
                </span>
              </div>
              <p className="mt-1.5 text-sm font-semibold text-text">
                {account.email}
              </p>
            </div>
            <div className="bg-white px-5 py-4">
              <div className="flex items-center gap-2.5 text-text-muted">
                <Phone className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-wider">
                  Nomor Telepon
                </span>
              </div>
              <p className="mt-1.5 text-sm font-semibold text-text">
                {account.phone || "—"}
              </p>
            </div>
            <div className="bg-white px-5 py-4">
              <div className="flex items-center gap-2.5 text-text-muted">
                <Building2 className="h-4 w-4" />
                <span className="text-xs font-semibold uppercase tracking-wider">
                  {account.mentor ? "Divisi" : "Peran"}
                </span>
              </div>
              <p className="mt-1.5 text-sm font-semibold text-text">
                {account.mentor
                  ? account.mentor.division.name
                  : roleLabel(account.role)}
              </p>
            </div>
          </div>
        </Card>

        <Card className="p-5 sm:p-6">
          <h3 className="mb-1 text-sm font-semibold text-text">Edit Profil</h3>
          <p className="mb-4 text-xs text-text-muted">
            Anda hanya dapat mengubah nama dan nomor telepon. Email dan peran
            akun diatur oleh admin.
          </p>
          <AccountProfileForm
            defaultValues={{
              name: account.name,
              phone: account.phone ?? "",
            }}
          />
        </Card>

        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-primary" />
            <h3 className="text-sm font-semibold text-text">Ganti Password</h3>
          </div>
          <PasswordForm />
        </div>
      </div>
    </>
  );
}
