import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  const url = new URL(req.url);
  const token = url.searchParams.get('token') || '';
  return NextResponse.redirect(new URL(`/booking/${token}?payment=wfp_success`, url.origin), 303);
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const token = url.searchParams.get('token') || '';
  return NextResponse.redirect(new URL(`/booking/${token}?payment=wfp_success`, url.origin), 303);
}
