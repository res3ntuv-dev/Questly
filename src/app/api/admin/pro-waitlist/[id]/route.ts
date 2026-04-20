import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

function isAdmin(email: string | null | undefined) {
  return email === process.env.ADMIN_EMAIL;
}

// DELETE - Remove entry from waitlist
export async function DELETE(
  _: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!isAdmin(session?.user?.email)) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;

  try {
    await db.proWaitlist.delete({ where: { id } });
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Delete waitlist entry error:", error);
    return Response.json({ error: "Failed to delete" }, { status: 500 });
  }
}
