import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const base = process.env.DJANGO_BASE_URL;

    if (!base) {
      return NextResponse.json(
        { success: false, message: 'DJANGO_BASE_URL not configured on server' },
        { status: 500 }
      );
    }

    if (!body || !body.mobile) {
      return NextResponse.json(
        { success: false, message: 'Missing required field: mobile' },
        { status: 400 }
      );
    }

    console.log('📤 Sending OTP request to Django:', `${base}/api/users/login/`);

    try {
      const resp = await fetch(`${base.replace(/\/$/, '')}/api/users/login/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(10000),
      });

      const json = await resp.json().catch(() => ({}));
      console.log('📥 Django OTP response:', json);

      return NextResponse.json(json, { status: resp.status });
    } catch (err: any) {
      console.error('OTP send proxy error - fetch failed', err);
      const message = err?.message || String(err);
      return NextResponse.json(
        { success: false, message: 'Failed to reach Django backend', details: message },
        { status: 502 }
      );
    }
  } catch (err) {
    console.error('OTP send proxy error', err);
    return NextResponse.json({ success: false, message: 'Proxy error' }, { status: 500 });
  }
}