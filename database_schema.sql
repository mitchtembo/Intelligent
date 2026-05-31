-- WorshipGloryTracker Supabase Data Schema Setup

CREATE TABLE public.daily_logs (
    date DATE PRIMARY KEY,
    revenue NUMERIC DEFAULT 0,
    views INTEGER DEFAULT 0,
    subs INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Turn on Row Level Security (RLS) to ensure default protection
ALTER TABLE public.daily_logs ENABLE ROW LEVEL SECURITY;

-- Create an open policy for the Supabase Anon client to read/write freely
-- (Warning: In production, you would attach authentication rules to this policy instead of true)
CREATE POLICY "Enable read access for all clients" ON public.daily_logs FOR SELECT USING (true);
CREATE POLICY "Enable insert access for all clients" ON public.daily_logs FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable update access for all clients" ON public.daily_logs FOR UPDATE USING (true) WITH CHECK (true);
