import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import Unit from "@/models/Unit";
import SuiteComponent from "@/models/SuiteComponent";
import TimeShare from "@/models/TimeShare";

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

export async function GET(_: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectToDatabase();
    const unit = await Unit.findById(params.id).lean();
    if (!unit) return NextResponse.json({ ok: false, error: "Not found" }, { status: 404 });
    return NextResponse.json({ ok: true, data: unit });
  } catch {
    return NextResponse.json({ ok: false, error: "Server error" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    await connectToDatabase();
    const finalPrice = computeFinalPrice(body);
    const maxShares = Number(body?.maxShares) || 0;
    const timeSharePrice = maxShares > 0 ? Math.round((finalPrice / maxShares) * 100) / 100 : 0;
    const updated = await Unit.findByIdAndUpdate(params.id, { ...body, finalPrice, timeSharePrice }, { new: true });
    if (updated?.maxShares && (updated.sharesSold || 0) > updated.maxShares) {
      return NextResponse.json({ ok: false, error: "sharesSold exceeds maxShares" }, { status: 400 });
    }
    return NextResponse.json({ ok: true, data: updated });
  } catch {
    return NextResponse.json({ ok: false, error: "Server error" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await req.json();
    await connectToDatabase();
    const finalPrice = computeFinalPrice(body);
    const maxShares = Number(body?.maxShares) || 0;
    const timeSharePrice = maxShares > 0 ? Math.round((finalPrice / maxShares) * 100) / 100 : 0;
    const updated = await Unit.findByIdAndUpdate(params.id, { ...body, finalPrice, timeSharePrice }, { new: true });
    if (updated?.maxShares && (updated.sharesSold || 0) > updated.maxShares) {
      return NextResponse.json({ ok: false, error: "sharesSold exceeds maxShares" }, { status: 400 });
    }
    return NextResponse.json({ ok: true, data: updated });
  } catch {
    return NextResponse.json({ ok: false, error: "Server error" }, { status: 500 });
  }
}

export async function DELETE(_: NextRequest, { params }: { params: { id: string } }) {
  try {
    await connectToDatabase();
    const tsCount = await TimeShare.countDocuments({ unitId: params.id });
    if (tsCount > 0) {
      return NextResponse.json({ ok: false, error: "Cannot delete unit with existing timeshares" }, { status: 409 });
    }
    await Unit.findByIdAndDelete(params.id);
    await SuiteComponent.deleteMany({ unitId: params.id });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "Server error" }, { status: 500 });
  }
}
