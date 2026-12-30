import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(req: Request) {
    try {
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
        const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

        if (!supabaseUrl || !anonKey) {
            return NextResponse.json(
                { error: 'Supabase URL or anon key is missing in server environment variables.' },
                { status: 500 }
            );
        }

        if (!serviceRoleKey) {
            return NextResponse.json(
                {
                    error: 'SUPABASE_SERVICE_ROLE_KEY is not configured yet. Add it to .env.local (local) and Vercel Environment Variables (live), then restart the server.'
                },
                { status: 500 }
            );
        }

        const authHeader = req.headers.get('authorization') || '';
        const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
        if (!token) {
            return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
        }

        // Verify caller identity using the normal anon client + caller's JWT
        const callerClient = createClient(supabaseUrl, anonKey, {
            global: {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            },
            auth: {
                persistSession: false,
                autoRefreshToken: false
            }
        });

        const {
            data: { user: caller },
            error: callerError
        } = await callerClient.auth.getUser();

        if (callerError || !caller) {
            return NextResponse.json({ error: 'Invalid or expired session.' }, { status: 401 });
        }

        // Verify caller is an approved Shared Ownership Admin
        const { data: adminRow, error: adminError } = await callerClient
            .from('shared_ownership_admins')
            .select('user_id')
            .eq('user_id', caller.id)
            .maybeSingle();

        if (adminError || !adminRow) {
            return NextResponse.json(
                { error: 'Forbidden: only admins can create member accounts.' },
                { status: 403 }
            );
        }

        const body = (await req.json()) as {
            fullName?: string;
            email?: string;
            password?: string;
            phone?: string;
        };

        const fullName = body.fullName?.trim() || '';
        const email = body.email?.trim().toLowerCase() || '';
        const password = body.password || '';
        const phone = body.phone?.trim() || null;

        if (!fullName || !email || password.length < 6) {
            return NextResponse.json(
                { error: 'Full name, valid email, and password (minimum 6 characters) are required.' },
                { status: 400 }
            );
        }

        // Server-only admin client using service role key (never exposed to browser)
        const adminClient = createClient(supabaseUrl, serviceRoleKey, {
            auth: {
                persistSession: false,
                autoRefreshToken: false
            }
        });

        const { data: created, error: createError } = await adminClient.auth.admin.createUser({
            email,
            password,
            email_confirm: true,
            user_metadata: {
                full_name: fullName
            }
        });

        if (createError || !created.user) {
            return NextResponse.json(
                { error: createError?.message || 'Unable to create member account.' },
                { status: 400 }
            );
        }

        // Ensure profile row exists with full name, email, and optional phone
        await adminClient.from('shared_ownership_profiles').upsert(
            {
                id: created.user.id,
                full_name: fullName,
                email,
                phone
            },
            { onConflict: 'id' }
        );

        return NextResponse.json(
            {
                user: {
                    id: created.user.id,
                    email: created.user.email,
                    full_name: fullName
                }
            },
            { status: 201 }
        );
    } catch (err: unknown) {
        return NextResponse.json(
            { error: err instanceof Error ? err.message : 'Unexpected server error.' },
            { status: 500 }
        );
    }
}
