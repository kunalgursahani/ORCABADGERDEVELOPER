# Email Notifications Setup (Feature 9)

The website never stores email API keys in source code. To receive automatic email alerts whenever someone submits a **Shared Ownership Enquiry** or **Site Visit Request**:

## 1. Create a free Resend account
* Go to https://resend.com and create an API key.

## 2. Deploy the Edge Function using Supabase CLI
```bash
supabase login
supabase link --project-ref lkccwshtxpphgsqweyic
supabase secrets set RESEND_API_KEY=your_resend_api_key
supabase secrets set ADMIN_NOTIFICATION_EMAIL=your_admin_email@example.com
supabase functions deploy notify-admin
```
*(Optional: set `NOTIFICATION_FROM_EMAIL` once your custom domain is verified in Resend.)*

## 3. Attach Database Webhooks in Supabase Dashboard
1. Go to **Database → Webhooks → Create a new hook**.
2. Create **Webhook 1**:
   * Table: `public.shared_ownership_enquiries`
   * Events: **Insert**
   * Type: **Supabase Edge Functions** → `notify-admin`
3. Create **Webhook 2**:
   * Table: `public.shared_ownership_site_visits`
   * Events: **Insert**
   * Type: **Supabase Edge Functions** → `notify-admin`

Done! Every new enquiry or site visit request will now email the admin automatically.
