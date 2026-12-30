// Supabase Edge Function template: Admin Email Notification on New Enquiry / Site Visit
// Deploy instructions are in supabase/EMAIL_NOTIFICATIONS_SETUP.md
// ZERO secret keys in code — set RESEND_API_KEY and ADMIN_NOTIFICATION_EMAIL as Supabase Secrets.

interface WebhookPayload {
    type?: string;
    table?: string;
    record?: Record<string, unknown>;
}

const escapeHtml = (value: unknown) =>
    String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

Deno.serve(async (req: Request) => {
    try {
        const resendApiKey = Deno.env.get('RESEND_API_KEY');
        const adminEmail = Deno.env.get('ADMIN_NOTIFICATION_EMAIL');
        const fromEmail = Deno.env.get('NOTIFICATION_FROM_EMAIL') || 'Orcabadger Notifications <onboarding@resend.dev>';

        if (!resendApiKey || !adminEmail) {
            return new Response(
                JSON.stringify({
                    error: 'Missing RESEND_API_KEY or ADMIN_NOTIFICATION_EMAIL secret in Supabase.'
                }),
                { status: 500, headers: { 'Content-Type': 'application/json' } }
            );
        }

        const payload = (await req.json()) as WebhookPayload;
        const table = payload.table || 'unknown';
        const record = payload.record || {};

        let subject = 'New Shared Ownership Activity';
        let bodyHtml = '';

        if (table === 'shared_ownership_enquiries') {
            subject = `New Shared Ownership Enquiry: ${String(record.property_type || 'General')}`;
            bodyHtml = `
                <h2>New Shared Ownership Enquiry</h2>
                <p><strong>Name:</strong> ${escapeHtml(record.name)}</p>
                <p><strong>Email:</strong> ${escapeHtml(record.email)}</p>
                <p><strong>Phone:</strong> ${escapeHtml(record.phone)}</p>
                <p><strong>Category:</strong> ${escapeHtml(record.property_type)}</p>
                <p><strong>Listing:</strong> ${escapeHtml(record.listing_title || 'General')}</p>
                <p><strong>Message:</strong> ${escapeHtml(record.message || '—')}</p>
            `;
        } else if (table === 'shared_ownership_site_visits') {
            subject = `New Site Visit Request: ${String(record.listing_title || 'Listing')}`;
            bodyHtml = `
                <h2>New Site Visit Request</h2>
                <p><strong>Listing:</strong> ${escapeHtml(record.listing_title)}</p>
                <p><strong>Name:</strong> ${escapeHtml(record.visitor_name)}</p>
                <p><strong>Email:</strong> ${escapeHtml(record.visitor_email)}</p>
                <p><strong>Phone:</strong> ${escapeHtml(record.visitor_phone)}</p>
                <p><strong>Preferred Date:</strong> ${escapeHtml(record.preferred_date)}</p>
                <p><strong>Time Slot:</strong> ${escapeHtml(record.preferred_slot)}</p>
                <p><strong>Notes:</strong> ${escapeHtml(record.notes || '—')}</p>
            `;
        } else {
            return new Response(JSON.stringify({ skipped: true, reason: 'Unhandled table' }), {
                status: 200,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        const emailRes = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${resendApiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                from: fromEmail,
                to: [adminEmail],
                subject,
                html: bodyHtml
            })
        });

        const data = await emailRes.json();
        return new Response(JSON.stringify({ ok: emailRes.ok, data }), {
            status: emailRes.ok ? 200 : 502,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        return new Response(
            JSON.stringify({ error: error instanceof Error ? error.message : 'Unexpected error' }),
            { status: 500, headers: { 'Content-Type': 'application/json' } }
        );
    }
});
