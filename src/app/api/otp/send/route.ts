import { NextResponse } from "next/server";
import axios from "axios";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const base = process.env.DJANGO_BASE_URL;
    if (!base) {
      return NextResponse.json({ success: false, message: 'DJANGO_BASE_URL not configured on server' }, { status: 500 });
    }

    if (!body || !body.mobile) {
      return NextResponse.json({ success: false, message: 'Missing required field: mobile' }, { status: 400 });
    }

    try {
      const url = `${base.replace(/\/$/, '')}/api/users/login/`;
      console.log('📡 Requesting from Django (Axios):', url, body);
      
      const response = await axios.post(url, body, {
        headers: { 'Content-Type': 'application/json' },
        timeout: 30000,
      });
      
      return NextResponse.json(response.data, { status: response.status });
    } catch (err: any) {
      if (err.response) {
        console.error('OTP send proxy Django error:', err.response.data);
        return NextResponse.json(err.response.data, { status: err.response.status });
      }
      console.error('OTP send proxy error - request failed', err);
      const message = err?.message || String(err);
      return NextResponse.json({ success: false, message: 'Failed to reach Django backend', details: message }, { status: 502 });
    }
  } catch (err) {
    console.error('OTP send proxy error', err);
    return NextResponse.json({ success: false, message: 'Proxy error' }, { status: 500 });
  }
}
