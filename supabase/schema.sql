-- ============================================
-- GreenCard Golf — Full Database Schema
-- Run this in Supabase SQL Editor
-- ============================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- ENUMS
-- ============================================
CREATE TYPE subscription_status AS ENUM ('active', 'cancelled', 'expired', 'past_due', 'trialing');
CREATE TYPE subscription_plan AS ENUM ('monthly', 'yearly');
CREATE TYPE draw_status AS ENUM ('pending', 'simulated', 'completed', 'published');
CREATE TYPE verification_status AS ENUM ('pending', 'verified', 'rejected');
CREATE TYPE payment_status AS ENUM ('pending', 'paid');
CREATE TYPE user_role AS ENUM ('user', 'admin');

-- ============================================
-- USERS (extends Supabase Auth)
-- ============================================
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  role user_role DEFAULT 'user',
  selected_charity_id UUID,
  charity_contribution_pct INTEGER DEFAULT 10 CHECK (charity_contribution_pct >= 10 AND charity_contribution_pct <= 100),
  stripe_customer_id TEXT UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- SUBSCRIPTIONS
-- ============================================
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  stripe_subscription_id TEXT UNIQUE,
  stripe_price_id TEXT,
  plan subscription_plan NOT NULL,
  status subscription_status DEFAULT 'active',
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  cancel_at_period_end BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- SCORES
-- ============================================
CREATE TABLE scores (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  score INTEGER NOT NULL CHECK (score >= 1 AND score <= 45),
  score_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, score_date)
);

-- ============================================
-- CHARITIES
-- ============================================
CREATE TABLE charities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  long_description TEXT,
  logo_url TEXT,
  website_url TEXT,
  category TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  total_contributions DECIMAL(12,2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add foreign key for users.selected_charity_id
ALTER TABLE users ADD CONSTRAINT fk_selected_charity
  FOREIGN KEY (selected_charity_id) REFERENCES charities(id) ON DELETE SET NULL;

-- ============================================
-- CONTRIBUTIONS
-- ============================================
CREATE TABLE contributions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  charity_id UUID NOT NULL REFERENCES charities(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL CHECK (amount > 0),
  percentage INTEGER NOT NULL CHECK (percentage >= 10),
  source TEXT DEFAULT 'subscription',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- DRAWS
-- ============================================
CREATE TABLE draws (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  draw_date DATE NOT NULL UNIQUE,
  status draw_status DEFAULT 'pending',
  pool_amount DECIMAL(12,2) DEFAULT 0,
  winning_numbers INTEGER[] DEFAULT '{}',
  jackpot_rollover DECIMAL(12,2) DEFAULT 0,
  total_entries INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- DRAW ENTRIES
-- ============================================
CREATE TABLE draw_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  draw_id UUID NOT NULL REFERENCES draws(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  scores INTEGER[] NOT NULL,
  matched_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(draw_id, user_id)
);

-- ============================================
-- WINNINGS
-- ============================================
CREATE TABLE winnings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  draw_id UUID NOT NULL REFERENCES draws(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  matched_count INTEGER NOT NULL CHECK (matched_count >= 3 AND matched_count <= 5),
  matched_numbers INTEGER[] DEFAULT '{}',
  prize_amount DECIMAL(12,2) NOT NULL,
  verification_status verification_status DEFAULT 'pending',
  payment_status payment_status DEFAULT 'pending',
  proof_image_url TEXT,
  admin_notes TEXT,
  verified_at TIMESTAMPTZ,
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- ADMIN ROLES
-- ============================================
CREATE TABLE admin_roles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE UNIQUE,
  permissions JSONB DEFAULT '{"manage_users": true, "manage_draws": true, "manage_charities": true, "manage_winners": true}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- INDEXES
-- ============================================
CREATE INDEX idx_scores_user_id ON scores(user_id);
CREATE INDEX idx_scores_user_date ON scores(user_id, score_date DESC);
CREATE INDEX idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX idx_subscriptions_stripe_id ON subscriptions(stripe_subscription_id);
CREATE INDEX idx_draw_entries_draw_id ON draw_entries(draw_id);
CREATE INDEX idx_draw_entries_user_id ON draw_entries(user_id);
CREATE INDEX idx_winnings_user_id ON winnings(user_id);
CREATE INDEX idx_winnings_draw_id ON winnings(draw_id);
CREATE INDEX idx_contributions_user_id ON contributions(user_id);
CREATE INDEX idx_contributions_charity_id ON contributions(charity_id);

-- ============================================
-- TRIGGER: Limit 5 scores per user
-- ============================================
CREATE OR REPLACE FUNCTION enforce_max_scores()
RETURNS TRIGGER AS $$
BEGIN
  IF (SELECT COUNT(*) FROM scores WHERE user_id = NEW.user_id) >= 5 THEN
    DELETE FROM scores
    WHERE id = (
      SELECT id FROM scores
      WHERE user_id = NEW.user_id
      ORDER BY score_date ASC, created_at ASC
      LIMIT 1
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_enforce_max_scores
  BEFORE INSERT ON scores
  FOR EACH ROW
  EXECUTE FUNCTION enforce_max_scores();

-- ============================================
-- TRIGGER: Auto-create user profile on auth signup
-- ============================================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();

-- ============================================
-- TRIGGER: Update updated_at
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trigger_subscriptions_updated_at BEFORE UPDATE ON subscriptions FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trigger_charities_updated_at BEFORE UPDATE ON charities FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER trigger_draws_updated_at BEFORE UPDATE ON draws FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================
-- ROW LEVEL SECURITY
-- ============================================

-- Users
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own profile" ON users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON users FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Admins can view all users" ON users FOR SELECT USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
);

-- Subscriptions
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own subscriptions" ON subscriptions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Service role can manage subscriptions" ON subscriptions FOR ALL USING (true);

-- Scores
ALTER TABLE scores ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own scores" ON scores FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own scores" ON scores FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own scores" ON scores FOR DELETE USING (auth.uid() = user_id);

-- Charities
ALTER TABLE charities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view active charities" ON charities FOR SELECT USING (is_active = true);
CREATE POLICY "Admins can manage charities" ON charities FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
);

-- Contributions
ALTER TABLE contributions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own contributions" ON contributions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own contributions" ON contributions FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Draws
ALTER TABLE draws ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view published draws" ON draws FOR SELECT USING (status = 'published' OR
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
);
CREATE POLICY "Admins can manage draws" ON draws FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
);

-- Draw Entries
ALTER TABLE draw_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own entries" ON draw_entries FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all entries" ON draw_entries FOR SELECT USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
);

-- Winnings
ALTER TABLE winnings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own winnings" ON winnings FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own winnings proof" ON winnings FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Admins can manage winnings" ON winnings FOR ALL USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
);

-- Admin Roles
ALTER TABLE admin_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view admin_roles" ON admin_roles FOR SELECT USING (
  EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin')
);

-- ============================================
-- SEED DATA: Sample Charities
-- ============================================
INSERT INTO charities (name, description, long_description, category, logo_url, website_url) VALUES
  ('Green Future Foundation', 'Planting trees and restoring ecosystems worldwide', 'Green Future Foundation is dedicated to combating climate change through large-scale reforestation projects. We have planted over 50 million trees across 30 countries, restoring degraded ecosystems and creating sustainable livelihoods for local communities.', 'Environment', '/charities/green-future.svg', 'https://example.com/green-future'),
  ('Youth Sports Alliance', 'Empowering young athletes in underserved communities', 'Youth Sports Alliance provides sporting equipment, coaching, and facility access to children in disadvantaged areas. We believe every child deserves the opportunity to play, compete, and grow through sport.', 'Sports', '/charities/youth-sports.svg', 'https://example.com/youth-sports'),
  ('Mental Health Matters', 'Supporting mental wellness for athletes and communities', 'Mental Health Matters offers free counselling, workshops, and crisis support to athletes and community members struggling with mental health challenges. Our programs have helped over 100,000 individuals find their path to wellness.', 'Health', '/charities/mental-health.svg', 'https://example.com/mental-health'),
  ('Clean Water Initiative', 'Bringing safe drinking water to communities in need', 'Clean Water Initiative builds wells, filtration systems, and sanitation facilities in developing regions. Access to clean water transforms communities, improving health, education, and economic opportunity for millions.', 'Humanitarian', '/charities/clean-water.svg', 'https://example.com/clean-water'),
  ('Education First', 'Funding scholarships and learning programs globally', 'Education First provides scholarships, learning materials, and teacher training programs in underserved regions. We believe education is the most powerful tool for breaking the cycle of poverty and creating lasting change.', 'Education', '/charities/education.svg', 'https://example.com/education-first');
