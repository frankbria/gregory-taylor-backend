/**
 * Tests for the retired /api/checkout endpoint.
 *
 * Checkout lives in the storefront, which prices every line on the server.
 * This endpoint must never build a Stripe session from request data, whatever
 * the body says.
 */

const mockStripeConstructor = jest.fn()
jest.mock('stripe', () => {
  return jest.fn().mockImplementation((...args) => {
    mockStripeConstructor(...args)
    return { checkout: { sessions: { create: jest.fn() } } }
  })
})

import { NextRequest } from 'next/server'
import { POST, GET } from '@/app/api/checkout/route'
import { createMockRequest, getResponseBody } from '../utils/testHelpers'

const ENDPOINT = 'http://localhost:4010/api/checkout'

function checkout(body, headers = {}) {
  return POST(createMockRequest(ENDPOINT, { method: 'POST', body, headers }))
}

describe('/api/checkout (retired)', () => {
  beforeEach(() => {
    mockStripeConstructor.mockClear()
  })

  it('refuses a tampered price with 410 and never reaches Stripe', async () => {
    const response = await checkout({
      items: [{ title: 'Dunescape', size: '40x60', format: 'Acrylic', price: 0.01, quantity: 1 }],
    })

    expect(response.status).toBe(410)
    expect(await getResponseBody(response)).toEqual({
      error: 'This checkout endpoint has been retired. Check out on the storefront.',
    })
    expect(mockStripeConstructor).not.toHaveBeenCalled()
  })

  it('refuses an unknown item with 410 and never reaches Stripe', async () => {
    const response = await checkout({
      items: [{ photoId: '000000000000000000000000', title: 'Not a real print', price: 500, quantity: 1 }],
    })

    expect(response.status).toBe(410)
    expect(mockStripeConstructor).not.toHaveBeenCalled()
  })

  it('refuses a body that is not JSON', async () => {
    const request = new NextRequest(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: 'not json',
    })
    const response = await POST(request)

    expect(response.status).toBe(410)
    expect(mockStripeConstructor).not.toHaveBeenCalled()
  })

  it('answers GET with 410 too', async () => {
    const response = await GET(createMockRequest(ENDPOINT))
    expect(response.status).toBe(410)
  })

  it('keeps CORS headers so a browser on an allowed origin can read the error', async () => {
    const response = await checkout({ items: [] }, { Origin: 'http://localhost:3000' })
    expect(response.headers.get('Access-Control-Allow-Origin')).toBe('http://localhost:3000')
  })
})
