import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { auth } from "@/auth"
import { validatePersonalEmail } from "@/lib/personal-email"

// Lets an existing account that predates the mandatory personal email add one.
// The personal email is what password-reset codes are sent to.
export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  if (session.user.role === "GUEST") return NextResponse.json({ error: "Not available for guest accounts." }, { status: 403 })

  const body = await req.json().catch(() => null) as { personalEmail?: unknown } | null
  const user = await prisma.user.findUnique({ where: { id: session.user.id }, select: { email: true, workEmail: true } })
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const error = validatePersonalEmail(body?.personalEmail, user.email ?? "")
  if (error) return NextResponse.json({ error }, { status: 400 })

  const personalEmail = (body!.personalEmail as string).trim().toLowerCase()
  if (user.workEmail && personalEmail === user.workEmail.toLowerCase()) {
    return NextResponse.json({ error: "Personal email must be different from your corporate email." }, { status: 400 })
  }

  // Password reset resolves an account by this address, so it must be unique.
  const taken = await prisma.user.findFirst({
    where: { personalEmail, NOT: { id: session.user.id } },
    select: { id: true },
  })
  if (taken) return NextResponse.json({ error: "That personal email is already used by another account." }, { status: 409 })

  await prisma.user.update({ where: { id: session.user.id }, data: { personalEmail } })
  return NextResponse.json({ ok: true })
}
