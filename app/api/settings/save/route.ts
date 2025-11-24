import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    // Simulate a short delay
    await new Promise((r) => setTimeout(r, 500));
    // In a real implementation you'd validate and persist `body` here.
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
