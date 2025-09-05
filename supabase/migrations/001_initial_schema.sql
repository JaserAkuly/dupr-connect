-- Enable RLS
ALTER DEFAULT PRIVILEGES REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC;

-- Create dupr_accounts table
CREATE TABLE public.dupr_accounts (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    dupr_player_id TEXT,
    player_name TEXT NOT NULL,
    email TEXT NOT NULL,
    join_date DATE DEFAULT CURRENT_DATE,
    latest_rating DECIMAL(5,2),
    total_matches INTEGER DEFAULT 0,
    wins INTEGER DEFAULT 0,
    losses INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id)
);

-- Create player_analytics table
CREATE TABLE public.player_analytics (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    dupr_account_id UUID NOT NULL REFERENCES public.dupr_accounts(id) ON DELETE CASCADE,
    match_date DATE NOT NULL,
    opponent_name TEXT NOT NULL,
    match_result TEXT CHECK (match_result IN ('win', 'loss')) NOT NULL,
    score TEXT NOT NULL,
    rating_change DECIMAL(5,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on tables
ALTER TABLE public.dupr_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.player_analytics ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for dupr_accounts
CREATE POLICY "Users can view their own DUPR accounts" ON public.dupr_accounts
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own DUPR accounts" ON public.dupr_accounts
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own DUPR accounts" ON public.dupr_accounts
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own DUPR accounts" ON public.dupr_accounts
    FOR DELETE USING (auth.uid() = user_id);

-- Create RLS policies for player_analytics
CREATE POLICY "Users can view their own analytics" ON public.player_analytics
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.dupr_accounts 
            WHERE dupr_accounts.id = player_analytics.dupr_account_id 
            AND dupr_accounts.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can insert their own analytics" ON public.player_analytics
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.dupr_accounts 
            WHERE dupr_accounts.id = player_analytics.dupr_account_id 
            AND dupr_accounts.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can update their own analytics" ON public.player_analytics
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.dupr_accounts 
            WHERE dupr_accounts.id = player_analytics.dupr_account_id 
            AND dupr_accounts.user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete their own analytics" ON public.player_analytics
    FOR DELETE USING (
        EXISTS (
            SELECT 1 FROM public.dupr_accounts 
            WHERE dupr_accounts.id = player_analytics.dupr_account_id 
            AND dupr_accounts.user_id = auth.uid()
        )
    );

-- Create indexes for better performance
CREATE INDEX idx_dupr_accounts_user_id ON public.dupr_accounts(user_id);
CREATE INDEX idx_dupr_accounts_dupr_player_id ON public.dupr_accounts(dupr_player_id);
CREATE INDEX idx_player_analytics_dupr_account_id ON public.player_analytics(dupr_account_id);
CREATE INDEX idx_player_analytics_match_date ON public.player_analytics(match_date);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_dupr_accounts_updated_at 
    BEFORE UPDATE ON public.dupr_accounts 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();