-- =============================================================================
-- Orcabadger Shared Ownership — FULL Schema (Features 1–9)
-- Safe & idempotent: run the ENTIRE script in Supabase Dashboard → SQL Editor.
-- Zero secret keys belong in code.
-- =============================================================================

-- 1. Admin Users Table
create table if not exists public.shared_ownership_admins (
    user_id uuid primary key references auth.users(id) on delete cascade,
    note text,
    created_at timestamptz not null default now()
);

alter table public.shared_ownership_admins enable row level security;

drop policy if exists "Users can check own admin status" on public.shared_ownership_admins;
create policy "Users can check own admin status"
    on public.shared_ownership_admins
    for select
    to authenticated
    using (auth.uid() = user_id);

create or replace function public.is_shared_ownership_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
    select exists (
        select 1
        from public.shared_ownership_admins
        where user_id = auth.uid()
    );
$$;

-- 2. Shared Ownership Listings Table (extended with gallery, amenities, maps, brochure, slots)
create table if not exists public.shared_ownership_listings (
    id uuid primary key default gen_random_uuid(),
    code text,
    title text not null,
    category text not null check (category in ('plot', 'flat', 'villa', 'commercial')),
    location text not null,
    area_label text,
    price_label text default 'Price on Request',
    group_size_label text,
    share_structure_label text,
    status text not null default 'Coming Soon' check (status in ('Available', 'Coming Soon', 'Closed')),
    description text,
    image_url text,
    gallery_urls text[] not null default '{}',
    amenities text[] not null default '{}',
    map_url text,
    brochure_url text,
    total_slots integer,
    interested_slots integer not null default 0,
    is_published boolean not null default false,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

-- Safe migrations if table already existed from an earlier version
alter table public.shared_ownership_listings add column if not exists gallery_urls text[] not null default '{}';
alter table public.shared_ownership_listings add column if not exists amenities text[] not null default '{}';
alter table public.shared_ownership_listings add column if not exists map_url text;
alter table public.shared_ownership_listings add column if not exists brochure_url text;
alter table public.shared_ownership_listings add column if not exists total_slots integer;
alter table public.shared_ownership_listings add column if not exists interested_slots integer not null default 0;

create or replace function public.set_shared_ownership_updated_at()
returns trigger
language plpgsql
as $$
begin
    new.updated_at = now();
    return new;
end;
$$;

drop trigger if exists trg_so_listings_updated_at on public.shared_ownership_listings;
create trigger trg_so_listings_updated_at
    before update on public.shared_ownership_listings
    for each row
    execute function public.set_shared_ownership_updated_at();

alter table public.shared_ownership_listings enable row level security;

drop policy if exists "Anyone can read published listings" on public.shared_ownership_listings;
drop policy if exists "Authenticated users can read published listings" on public.shared_ownership_listings;
drop policy if exists "Admins can insert listings" on public.shared_ownership_listings;
drop policy if exists "Admins can update listings" on public.shared_ownership_listings;
drop policy if exists "Admins can delete listings" on public.shared_ownership_listings;

create policy "Authenticated users can read published listings"
    on public.shared_ownership_listings
    for select
    to authenticated
    using (is_published = true or public.is_shared_ownership_admin());

create policy "Admins can insert listings"
    on public.shared_ownership_listings
    for insert
    to authenticated
    with check (public.is_shared_ownership_admin());

create policy "Admins can update listings"
    on public.shared_ownership_listings
    for update
    to authenticated
    using (public.is_shared_ownership_admin())
    with check (public.is_shared_ownership_admin());

create policy "Admins can delete listings"
    on public.shared_ownership_listings
    for delete
    to authenticated
    using (public.is_shared_ownership_admin());

-- 3. Saved Listings per User (synced across all devices)
create table if not exists public.shared_ownership_saved_listings (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users(id) on delete cascade,
    listing_id uuid not null references public.shared_ownership_listings(id) on delete cascade,
    created_at timestamptz not null default now(),
    unique (user_id, listing_id)
);

alter table public.shared_ownership_saved_listings enable row level security;

drop policy if exists "Users can manage own saved listings" on public.shared_ownership_saved_listings;
drop policy if exists "Admins can view all saved listings" on public.shared_ownership_saved_listings;

create policy "Users can manage own saved listings"
    on public.shared_ownership_saved_listings
    for all
    to authenticated
    using (auth.uid() = user_id or public.is_shared_ownership_admin())
    with check (auth.uid() = user_id);

-- 4. Member Profiles Table (auto-populated on signup & login for Admin Members Tab)
create table if not exists public.shared_ownership_profiles (
    id uuid primary key references auth.users(id) on delete cascade,
    full_name text,
    email text,
    phone text,
    preferred_categories text[] default '{}',
    created_at timestamptz not null default now()
);

alter table public.shared_ownership_profiles add column if not exists email text;

alter table public.shared_ownership_profiles enable row level security;

drop policy if exists "Users can view own profile" on public.shared_ownership_profiles;
drop policy if exists "Users can insert own profile" on public.shared_ownership_profiles;
drop policy if exists "Users can update own profile" on public.shared_ownership_profiles;

create policy "Users can view own profile"
    on public.shared_ownership_profiles
    for select
    to authenticated
    using (auth.uid() = id or public.is_shared_ownership_admin());

create policy "Users can insert own profile"
    on public.shared_ownership_profiles
    for insert
    to authenticated
    with check (auth.uid() = id);

create policy "Users can update own profile"
    on public.shared_ownership_profiles
    for update
    to authenticated
    using (auth.uid() = id or public.is_shared_ownership_admin());

-- Auto-create profile whenever a new Supabase Auth user signs up
create or replace function public.handle_new_shared_ownership_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
    insert into public.shared_ownership_profiles (id, full_name, email)
    values (
        new.id,
        coalesce(new.raw_user_meta_data ->> 'full_name', ''),
        new.email
    )
    on conflict (id) do update
    set
        email = excluded.email,
        full_name = case
            when coalesce(public.shared_ownership_profiles.full_name, '') = ''
                then excluded.full_name
            else public.shared_ownership_profiles.full_name
        end;
    return new;
end;
$$;

drop trigger if exists on_auth_user_created_so on auth.users;
create trigger on_auth_user_created_so
    after insert on auth.users
    for each row
    execute function public.handle_new_shared_ownership_user();

-- Backfill existing auth.users into shared_ownership_profiles
insert into public.shared_ownership_profiles (id, full_name, email, created_at)
select
    u.id,
    coalesce(u.raw_user_meta_data ->> 'full_name', ''),
    u.email,
    u.created_at
from auth.users u
on conflict (id) do update
set email = excluded.email;

-- 5. Shared Ownership Enquiries Table (powers Feature 1: Admin Inbox & Feature 3: Cross-device History)
create table if not exists public.shared_ownership_enquiries (
    id uuid primary key default gen_random_uuid(),
    user_id uuid references auth.users(id) on delete set null,
    listing_id uuid references public.shared_ownership_listings(id) on delete set null,
    listing_title text,
    name text not null,
    email text not null,
    phone text not null,
    property_type text not null default 'Undecided',
    message text,
    status text not null default 'New' check (status in ('New', 'Contacted', 'Closed')),
    admin_note text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

drop trigger if exists trg_so_enquiries_updated_at on public.shared_ownership_enquiries;
create trigger trg_so_enquiries_updated_at
    before update on public.shared_ownership_enquiries
    for each row
    execute function public.set_shared_ownership_updated_at();

alter table public.shared_ownership_enquiries enable row level security;

drop policy if exists "Anyone can submit shared ownership enquiry" on public.shared_ownership_enquiries;
drop policy if exists "Users can view own enquiries or admin all" on public.shared_ownership_enquiries;
drop policy if exists "Admins can update enquiries" on public.shared_ownership_enquiries;
drop policy if exists "Admins can delete enquiries" on public.shared_ownership_enquiries;

create policy "Anyone can submit shared ownership enquiry"
    on public.shared_ownership_enquiries
    for insert
    to anon, authenticated
    with check (
        (user_id is null) or (user_id = auth.uid())
    );

create policy "Users can view own enquiries or admin all"
    on public.shared_ownership_enquiries
    for select
    to authenticated
    using (user_id = auth.uid() or public.is_shared_ownership_admin());

create policy "Admins can update enquiries"
    on public.shared_ownership_enquiries
    for update
    to authenticated
    using (public.is_shared_ownership_admin())
    with check (public.is_shared_ownership_admin());

create policy "Admins can delete enquiries"
    on public.shared_ownership_enquiries
    for delete
    to authenticated
    using (public.is_shared_ownership_admin());

-- Safe aggregate interest count per listing (exposes NO personal data)
create or replace function public.get_listing_interest_counts()
returns table (listing_id uuid, interest_count bigint)
language sql
stable
security definer
set search_path = public
as $$
    select e.listing_id, count(*)::bigint as interest_count
    from public.shared_ownership_enquiries e
    where e.listing_id is not null
      and auth.uid() is not null
    group by e.listing_id;
$$;

-- 6. Site Visit Requests Table (Feature 5)
create table if not exists public.shared_ownership_site_visits (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users(id) on delete cascade,
    listing_id uuid not null references public.shared_ownership_listings(id) on delete cascade,
    listing_title text not null,
    visitor_name text not null,
    visitor_email text not null,
    visitor_phone text not null,
    preferred_date date not null,
    preferred_slot text not null check (preferred_slot in ('Morning (10am–1pm)', 'Afternoon (1pm–4pm)', 'Evening (4pm–7pm)')),
    notes text,
    status text not null default 'Requested' check (status in ('Requested', 'Confirmed', 'Completed', 'Cancelled')),
    admin_note text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

drop trigger if exists trg_so_site_visits_updated_at on public.shared_ownership_site_visits;
create trigger trg_so_site_visits_updated_at
    before update on public.shared_ownership_site_visits
    for each row
    execute function public.set_shared_ownership_updated_at();

alter table public.shared_ownership_site_visits enable row level security;

drop policy if exists "Users can create own site visits" on public.shared_ownership_site_visits;
drop policy if exists "Users can view own site visits or admin all" on public.shared_ownership_site_visits;
drop policy if exists "Admins can update site visits" on public.shared_ownership_site_visits;
drop policy if exists "Admins can delete site visits" on public.shared_ownership_site_visits;

create policy "Users can create own site visits"
    on public.shared_ownership_site_visits
    for insert
    to authenticated
    with check (auth.uid() = user_id);

create policy "Users can view own site visits or admin all"
    on public.shared_ownership_site_visits
    for select
    to authenticated
    using (auth.uid() = user_id or public.is_shared_ownership_admin());

create policy "Admins can update site visits"
    on public.shared_ownership_site_visits
    for update
    to authenticated
    using (public.is_shared_ownership_admin())
    with check (public.is_shared_ownership_admin());

create policy "Admins can delete site visits"
    on public.shared_ownership_site_visits
    for delete
    to authenticated
    using (public.is_shared_ownership_admin());

-- 7. Site Contact Settings (for Feature 6: WhatsApp / Call buttons — NO hardcoded numbers!)
create table if not exists public.shared_ownership_settings (
    id integer primary key check (id = 1),
    whatsapp_number text default '',
    contact_phone text default '',
    notification_email text default '',
    updated_at timestamptz not null default now()
);

insert into public.shared_ownership_settings (id, whatsapp_number, contact_phone, notification_email)
values (1, '', '', '')
on conflict (id) do nothing;

alter table public.shared_ownership_settings enable row level security;

drop policy if exists "Authenticated users can read contact settings" on public.shared_ownership_settings;
drop policy if exists "Admins can update contact settings" on public.shared_ownership_settings;

create policy "Authenticated users can read contact settings"
    on public.shared_ownership_settings
    for select
    to authenticated
    using (true);

create policy "Admins can update contact settings"
    on public.shared_ownership_settings
    for update
    to authenticated
    using (public.is_shared_ownership_admin())
    with check (public.is_shared_ownership_admin());

-- 8. Storage Buckets
-- 8a. Public images bucket for listing photos & galleries
insert into storage.buckets (id, name, public)
values ('listing-images', 'listing-images', true)
on conflict (id) do nothing;

drop policy if exists "Public can view listing images" on storage.objects;
drop policy if exists "Admins can upload listing images" on storage.objects;
drop policy if exists "Admins can update listing images" on storage.objects;
drop policy if exists "Admins can delete listing images" on storage.objects;

create policy "Public can view listing images"
    on storage.objects
    for select
    using (bucket_id = 'listing-images');

create policy "Admins can upload listing images"
    on storage.objects
    for insert
    to authenticated
    with check (bucket_id = 'listing-images' and public.is_shared_ownership_admin());

create policy "Admins can update listing images"
    on storage.objects
    for update
    to authenticated
    using (bucket_id = 'listing-images' and public.is_shared_ownership_admin());

create policy "Admins can delete listing images"
    on storage.objects
    for delete
    to authenticated
    using (bucket_id = 'listing-images' and public.is_shared_ownership_admin());

-- 8b. PRIVATE documents bucket for PDF brochures (signed URLs for logged-in members only!)
insert into storage.buckets (id, name, public)
values ('listing-documents', 'listing-documents', false)
on conflict (id) do nothing;

drop policy if exists "Authenticated can read listing documents" on storage.objects;
drop policy if exists "Admins can upload listing documents" on storage.objects;
drop policy if exists "Admins can update listing documents" on storage.objects;
drop policy if exists "Admins can delete listing documents" on storage.objects;

create policy "Authenticated can read listing documents"
    on storage.objects
    for select
    to authenticated
    using (bucket_id = 'listing-documents');

create policy "Admins can upload listing documents"
    on storage.objects
    for insert
    to authenticated
    with check (bucket_id = 'listing-documents' and public.is_shared_ownership_admin());

create policy "Admins can update listing documents"
    on storage.objects
    for update
    to authenticated
    using (bucket_id = 'listing-documents' and public.is_shared_ownership_admin());

create policy "Admins can delete listing documents"
    on storage.objects
    for delete
    to authenticated
    using (bucket_id = 'listing-documents' and public.is_shared_ownership_admin());

-- =============================================================================
-- FINAL ONE-TIME STEP: Make YOUR account an Admin!
-- Replace YOUR_EMAIL_HERE with your login email, uncomment, and run:
--
-- insert into public.shared_ownership_admins (user_id, note)
-- select id, email from auth.users where email = 'YOUR_EMAIL_HERE'
-- on conflict (user_id) do nothing;
-- =============================================================================
