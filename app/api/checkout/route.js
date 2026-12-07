// backend/app/api/checkout/route.js
//
// Retired. Checkout lives in the storefront (gregory-taylor-photography,
// app/api/checkout), which takes only item IDs and quantities and prices every
// line on the server from this backend's catalogue.
//
// This endpoint used to build Stripe line items from whatever the request body
// said, so it never creates a Checkout Session now: every request gets 410 and
// nothing reaches Stripe.
export const runtime = "nodejs";

import { NextResponse } from 'next/server'
import { corsHeaders } from '@/lib/utils'

const GONE = {
  error: 'This checkout endpoint has been retired. Check out on the storefront.',
}

function gone(request) {
  return NextResponse.json(GONE, { status: 410, headers: corsHeaders(request) })
}

export async function POST(request) {
  return gone(request)
}

export async function GET(request) {
  return gone(request)
}
