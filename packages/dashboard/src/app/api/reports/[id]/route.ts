import { NextRequest, NextResponse } from "next/server";
import { getReport, deleteReport } from "@/lib/store";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const report = getReport(params.id);
  if (!report) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(report);
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const ok = await deleteReport(params.id);
  if (!ok) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ success: true });
}
