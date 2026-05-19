// Postgres webhook on applications INSERT → sends alert to admin
// Secrets required: RESEND_API_KEY, ADMIN_EMAIL

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'

const RESEND_API = 'https://api.resend.com/emails'

serve(async (req: Request) => {
  try {
    const payload = await req.json()
    const app = payload.record

    const adminEmail = Deno.env.get('ADMIN_EMAIL')
    const resendKey = Deno.env.get('RESEND_API_KEY')

    if (!adminEmail || !resendKey) return new Response('Missing env vars', { status: 500 })

    const body = `New certification application submitted.

Card: ${app.card_name}
Serial: ${app.serial}
Grade: ${app.grade} (${app.grading_company || 'PSA'})
Year: ${app.year}
Application ID: ${app.id}

Review: https://your-domain.com/admin/review/${app.id}`

    const res = await fetch(RESEND_API, {
      method: 'POST',
      headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'CardCert <noreply@your-domain.com>',
        to: [adminEmail],
        subject: `New application: ${app.card_name} (#${app.serial})`,
        text: body,
      }),
    })

    if (!res.ok) return new Response(`Resend error: ${await res.text()}`, { status: 502 })
    return new Response('OK', { status: 200 })
  } catch (e) {
    return new Response(`Error: ${(e as Error).message}`, { status: 500 })
  }
})
