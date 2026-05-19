// Postgres webhook on applications UPDATE → notifies customer on approve/reject
// Secrets required: RESEND_API_KEY, APP_URL, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'

const RESEND_API = 'https://api.resend.com/emails'

serve(async (req: Request) => {
  try {
    const payload = await req.json()
    const app = payload.record
    const oldStatus: string = payload.old_record?.status

    if (app.status === oldStatus) return new Response('no-op', { status: 200 })
    if (!['approved', 'rejected'].includes(app.status)) return new Response('no-op', { status: 200 })

    const resendKey = Deno.env.get('RESEND_API_KEY')
    const appUrl = Deno.env.get('APP_URL') || 'https://your-domain.com'
    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

    if (!resendKey || !supabaseUrl || !serviceKey) {
      return new Response('Missing env vars', { status: 500 })
    }

    const profileRes = await fetch(
      `${supabaseUrl}/rest/v1/profiles?id=eq.${app.user_id}&select=email,display_name`,
      { headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` } }
    )
    const profiles = await profileRes.json()
    const customer = profiles[0]
    if (!customer?.email) return new Response('Customer not found', { status: 404 })

    const name = customer.display_name || 'there'
    let subject = ''
    let body = ''

    if (app.status === 'approved') {
      subject = `Your certificate for ${app.card_name} has been issued`
      body = `Hi ${name},

Your application for ${app.card_name} (${app.serial}) has been approved.

Grade: ${app.grade} (${app.grading_company || 'PSA'})
Certificate ID: ${app.cert_id}
Etherscan: https://sepolia.etherscan.io/tx/${app.tx_hash}

View your QR code: ${appUrl}/my-cards/${app.id}`
    } else {
      subject = `Application update: ${app.card_name}`
      body = `Hi ${name},

Your application for ${app.card_name} (${app.serial}) was not approved.

Reason: ${app.rejection_reason || 'No reason given.'}

You can submit a new application at ${appUrl}/apply if you have better evidence.`
    }

    const res = await fetch(RESEND_API, {
      method: 'POST',
      headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'CardCert <noreply@your-domain.com>',
        to: [customer.email],
        subject,
        text: body,
      }),
    })

    if (!res.ok) return new Response(`Resend error: ${await res.text()}`, { status: 502 })
    return new Response('OK', { status: 200 })
  } catch (e) {
    return new Response(`Error: ${(e as Error).message}`, { status: 500 })
  }
})
