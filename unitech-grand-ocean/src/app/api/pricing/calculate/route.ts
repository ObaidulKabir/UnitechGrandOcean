import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import Unit from "@/models/Unit";

function computeFinalPrice(input: any) {
  const base = Number(input?.basePrice) || 0;
  const vm = Number(input?.viewMarkupPercent) || 0;
  const qm = Number(input?.qualityMarkupPercent) || 0;
  const fm = Number(input?.floorMarkupPercent) || 0;
  const final =
    base +
    base * (vm / 100) +
    base * (qm / 100) +
    base * (fm / 100);
  return Math.max(0, Math.round(final * 100) / 100);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { unitId } = body || {};
    await connectToDatabase();
    const unit = await Unit.findById(unitId).lean();
    if (!unit) return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
    const finalPrice = computeFinalPrice(unit);
    const maxShares = Number(unit?.maxShares) || 0;
    const timeSharePrice = maxShares > 0 ? Math.round((finalPrice / maxShares) * 100) / 100 : 0;
    return NextResponse.json({ ok: true, finalPrice, timeSharePrice });
  } catch {
    return NextResponse.json({ ok: false, error: "Server error" }, { status: 500 });
  }
}
