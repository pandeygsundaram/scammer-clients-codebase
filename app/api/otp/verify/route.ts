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

    if (!body || !body.mobile || !body.otp) {
      return NextResponse.json(
        { success: false, message: 'Missing required fields: mobile and otp' },
        { status: 400 }
      );
    }

    console.log('📤 Verifying OTP with Django:', `${base}/api/users/verify_login_otp/`);

    try {
      const resp = await fetch(`${base.replace(/\/$/, '')}/api/users/verify_login_otp/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(10000),
      });

      const json = await resp.json().catch(() => ({}));
      console.log('📥 Django verify response:', json);

      return NextResponse.json(json, { status: resp.status });
    } catch (err: any) {
      console.error('OTP verify proxy error - fetch failed', err);
      const message = err?.message || String(err);
      return NextResponse.json(
        { success: false, message: 'Failed to reach Django backend', details: message },
        { status: 502 }
      );
    }
  } catch (err) {
    console.error('OTP verify proxy error', err);
    return NextResponse.json({ success: false, message: 'Proxy error' }, { status: 500 });
  }
}