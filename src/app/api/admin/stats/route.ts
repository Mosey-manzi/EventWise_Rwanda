import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthUser } from "@/lib/auth";

export async function GET() {
  try {
    const authUser = await getAuthUser();
    if (!authUser || authUser.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const [userCount, eventCount, vendorCount, pendingVendors] = await Promise.all([
      prisma.user.count(),
      prisma.event.count(),
      prisma.vendor.count(),
      prisma.vendor.count({ where: { approved: false } }),
    ]);

    return NextResponse.json({
      stats: {
        users: userCount,
        events: eventCount,
        vendors: vendorCount,
        pendingVendors,
      },
    });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
