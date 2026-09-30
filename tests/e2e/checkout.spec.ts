import { test, expect } from '@playwright/test'

test('el checkout no acepta solicitudes sin sesión', async ({ request }) => {
    const res = await request.post('/api/checkout', { data: { period: 'monthly', termsAccepted: true } })
    expect(res.status()).toBe(401)
})
