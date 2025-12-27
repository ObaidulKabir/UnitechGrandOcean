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

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const floor = url.searchParams.get("floor");
    const viewType = url.searchParams.get("viewType");
    const sizeCategory = url.searchParams.get("sizeCategory");
    const quality = url.searchParams.get("quality");
    const status = url.searchParams.get("status");
    await connectToDatabase();
    const q: any = {};
    if (floor) q.floor = Number(floor);
    if (viewType) q.viewType = viewType;
    if (sizeCategory) q.sizeCategory = sizeCategory;
    if (quality) q.quality = quality;
    if (status) q.status = status;
    const units = await Unit.find(q).sort({ floor: 1, unitCode: 1 }).lean();
    return NextResponse.json({ ok: true, data: units });
  } catch {
    return NextResponse.json({ ok: false, error: "Server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    await connectToDatabase();
    const finalPrice = computeFinalPrice(body);
    const maxShares = Number(body?.maxShares) || 0;
    const timeSharePrice = maxShares > 0 ? Math.round((finalPrice / maxShares) * 100) / 100 : 0;
    const created = await Unit.create({ ...body, finalPrice, timeSharePrice });
    return NextResponse.json({ ok: true, data: created }, { status: 201 });
  } catch {
    return NextResponse.json({ ok: false, error: "Server error" }, { status: 500 });
  }
}
