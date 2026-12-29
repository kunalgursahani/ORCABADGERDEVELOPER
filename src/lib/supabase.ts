import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://lkccwshtxpphgsqweyic.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxrY2N3c2h0eHBwaGdzcXdleWljIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIyNTA1NTIsImV4cCI6MjA4NzgyNjU1Mn0.qjARDA6A0xhRRQExeBZ89yQ-Q9ZXQ_VIbrsHCidzoxg';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
