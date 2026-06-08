import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/* eslint-disable */

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const budgetStr = searchParams.get("budget");
    const tier = (searchParams.get("tier") || "STANDARD").toUpperCase() as string;

    if (!budgetStr || isNaN(Number(budgetStr))) {
      return NextResponse.json(
        { error: "Valid budget parameter is required" },
        { status: 400 }
      );
    }

    const budget = Number(budgetStr);
    const validTiers = ["BUDGET", "STANDARD", "PREMIUM"];
    if (!validTiers.includes(tier)) {
      return NextResponse.json(
        { error: "Tier must be BUDGET, STANDARD, or PREMIUM" },
        { status: 400 }
      );
    }

    // Cast to satisfy Prisma's enum type
    const prismaTier = tier as "BUDGET" | "STANDARD" | "PREMIUM";

    const categories = await prisma.vendorCategory.findMany();
    const recommendations = [];

    for (const category of categories) {
      const vendors = await prisma.vendor.findMany({
        where: {
          categoryId: category.id,
          approved: true,
          packages: { some: { tier: prismaTier } },
        },
        include: {
          packages: { where: { tier: prismaTier } },
          category: true,
        },
      });

      const sortedVendors = (vendors as any[])
        .map((v: any) => ({
          ...v,
          avgPrice:
            v.packages.reduce((sum: number, p: any) => sum + p.price, 0) /
            (v.packages.length || 1),
        }))
        .sort((a: any, b: any) => {
          if (tier === "BUDGET") return a.avgPrice - b.avgPrice;
          if (tier === "PREMIUM") return b.avgPrice - a.avgPrice;
          return a.avgPrice - b.avgPrice;
        });

      const topVendors = sortedVendors.slice(0, 3).map((v: any) => ({
        id: v.id,
        name: v.name,
        description: v.description,
        images: v.images,
        phone: v.phone,
        email: v.email,
        address: v.address,
        category: v.category.name,
        packages: v.packages.map((p: any) => ({
          id: p.id,
          title: p.title,
          description: p.description,
          price: p.price,
          features: p.features,
          tier: p.tier,
        })),
        avgPrice: Math.round(v.avgPrice),
      }));

      recommendations.push({
        category: category.name,
        categoryId: category.id,
        vendors: topVendors,
      });
    }

    const totalEstimate = recommendations.reduce((sum, cat) => {
      const cheapest = cat.vendors[0];
      return sum + (cheapest?.packages[0]?.price || 0);
    }, 0);

    return NextResponse.json({
      tier,
      budget,
      totalEstimate,
      withinBudget: totalEstimate <= budget,
      recommendations,
    });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
