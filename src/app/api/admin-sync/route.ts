import { NextResponse } from "next/server";
import { readAdminState, writeAdminState } from "@/lib/storage/adminAdapter";
import { sanitizeProgressState } from "@/lib/storage/progressState";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function verifyAdminCode(request: Request): boolean {
  const expected = (process.env.ADMIN_ACCESS_CODE || "Laja").trim();
  const provided = (request.headers.get("x-admin-code") ?? "").trim();
  return Boolean(expected) && provided === expected;
}

export async function GET(request: Request) {
  if (!verifyAdminCode(request)) {
    return NextResponse.json(
      { ok: false, error: "Mã Admin không chính xác." },
      { status: 401 }
    );
  }

  try {
    const result = await readAdminState();
    return NextResponse.json(
      {
        ok: true,
        storageMode: result.storageMode,
        state: result.state,
      },
      { status: 200 }
    );
  } catch (err) {
    const msg =
      err instanceof Error
        ? err.message
        : "Không thể đọc dữ liệu đồng bộ Admin.";
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  if (!verifyAdminCode(request)) {
    return NextResponse.json(
      { ok: false, error: "Mã Admin không chính xác." },
      { status: 401 }
    );
  }

  let body: { state?: unknown };
  try {
    const parsed = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json(
        { ok: false, error: "Payload JSON không hợp lệ." },
        { status: 400 }
      );
    }
    body = parsed as { state?: unknown };
  } catch {
    return NextResponse.json(
      { ok: false, error: "Không thể đọc JSON body." },
      { status: 400 }
    );
  }

  if (!body.state || typeof body.state !== "object") {
    return NextResponse.json(
      { ok: false, error: "Thiếu trường state cần đồng bộ." },
      { status: 400 }
    );
  }

  try {
    const sanitized = sanitizeProgressState(body.state);
    const result = await writeAdminState(sanitized);
    return NextResponse.json(
      {
        ok: true,
        storageMode: result.storageMode,
        state: result.state,
      },
      { status: 200 }
    );
  } catch (err) {
    const msg =
      err instanceof Error
        ? err.message
        : "Không thể ghi dữ liệu đồng bộ Admin.";
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}

export const POST = PUT;
