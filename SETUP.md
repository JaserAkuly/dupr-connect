# Setup Guide - DUPR Connect

This guide walks you through setting up the DUPR Connect application from scratch, including all prerequisites and configurations.

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js 18+** and **npm** ([Download here](https://nodejs.org/))
- **Git** ([Download here](https://git-scm.com/))
- **Supabase Account** ([Sign up here](https://supabase.com/))
- **DUPR API Access** (UAT credentials provided)

## 🗂 Project Structure Overview

```
duprConnect/
├── app/                          # Next.js 13+ app directory
│   ├── auth/                     # Authentication pages
│   ├── dashboard/                # Main dashboard
│   ├── search/                   # Player search
│   ├── analytics/                # Analytics pages
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Homepage
│   └── globals.css               # Global styles
├── components/                   # Reusable components
│   ├── Layout.tsx                # Main app layout
│   ├── DuprAccountCard.tsx       # Account display
│   ├── PlayerCard.tsx            # Player profiles
│   ├── AnalyticsChart.tsx        # Chart components
│   └── ...                       # Other components
├── contexts/                     # React contexts
│   └── AuthContext.tsx           # Authentication context
├── lib/                         # Utility libraries
│   ├── supabase.ts              # Supabase client
│   ├── auth.ts                  # Auth service
│   ├── dupr-api.ts              # DUPR API integration
│   └── database.ts              # Database operations
├── supabase/                    # Supabase configurations
│   └── migrations/              # Database migrations
├── public/                      # Static assets
├── .env.example                 # Environment template
├── next.config.js              # Next.js configuration
├── tailwind.config.js          # Tailwind CSS config
└── package.json                # Dependencies
```

## 🚀 Step-by-Step Setup

### Step 1: Clone the Repository

```bash
# Clone the repository
git clone <your-repo-url>
cd duprConnect

# Install dependencies
npm install
```

### Step 2: Set Up Supabase

1. **Create a New Project**
   - Go to [supabase.com](https://supabase.com/) and sign in
   - Click "New project"
   - Choose your organization
   - Enter project details:
     - Name: `dupr-connect`
     - Database Password: Use a strong password
     - Region: Choose closest to your users

2. **Get Your API Keys**
   - Go to Settings → API
   - Copy the following values:
     - Project URL: `https://xxxxx.supabase.co`
     - `anon public` key
     - `service_role secret` key

3. **Configure Database Schema**
   - Go to SQL Editor in your Supabase dashboard
   - Copy and paste the contents of `supabase/migrations/001_initial_schema.sql`
   - Click "Run" to execute the migration

### Step 3: Environment Configuration

1. **Copy Environment Template**
   ```bash
   cp .env.example .env.local
   ```

2. **Update Environment Variables**
   Edit `.env.local` with your actual values:
   
   ```env
   # Supabase Configuration
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
   
   # DUPR API Configuration (Pre-configured for UAT)
   DUPR_CLIENT_KEY=test-ck-3728fe83-be11-4e94-f996-4749c16445cf
   DUPR_CLIENT_SECRET=test-cs-2b45e81219694a55f95aa62c34f04969
   DUPR_BASE_URL=https://uat.mydupr.com/api
   ```

### Step 4: Verify Database Setup

1. **Check Tables Created**
   In your Supabase dashboard, go to Table Editor and verify these tables exist:
   - `dupr_accounts`
   - `player_analytics`

2. **Verify Row Level Security**
   - Both tables should have RLS enabled
   - Check the Policies tab for each table to see the security policies

3. **Test Database Connection**
   ```bash
   # Start the development server
   npm run dev
   ```
   
   If the app loads without database errors, your connection is working.

### Step 5: Test DUPR API Integration

1. **Start the Development Server**
   ```bash
   npm run dev
   ```

2. **Open the Application**
   Navigate to [http://localhost:3000](http://localhost:3000)

3. **Test Authentication Flow**
   - Click "Create Account"
   - Register with a test email/password
   - Verify you can log in

4. **Test DUPR Integration**
   - Go to Dashboard after logging in
   - Click "Connect DUPR Account"
   - Try creating a test DUPR account
   - Verify the integration works

## 🔧 Configuration Details

### Supabase Configuration

#### Authentication Settings
In your Supabase dashboard, go to Authentication → Settings:

1. **Site URL**: Set to your development URL
   - Development: `http://localhost:3000`
   - Production: Your deployed URL

2. **Additional Redirect URLs**
   ```
   http://localhost:3000/auth/callback
   http://localhost:3000/dashboard
   ```

3. **Email Templates** (Optional)
   Customize the email templates for:
   - Confirmation emails
   - Password reset emails
   - Magic link emails

#### Database Configuration

The migration script creates:

1. **Tables with RLS**
   ```sql
   -- Enable Row Level Security
   ALTER TABLE public.dupr_accounts ENABLE ROW LEVEL SECURITY;
   ALTER TABLE public.player_analytics ENABLE ROW LEVEL SECURITY;
   ```

2. **Security Policies**
   - Users can only access their own data
   - Authenticated users can perform CRUD operations
   - Anonymous users have no access

3. **Indexes for Performance**
   ```sql
   CREATE INDEX idx_dupr_accounts_user_id ON public.dupr_accounts(user_id);
   CREATE INDEX idx_player_analytics_dupr_account_id ON public.player_analytics(dupr_account_id);
   ```

### DUPR API Configuration

The application uses the UAT (User Acceptance Testing) environment:

1. **Base URL**: `https://uat.mydupr.com/api`
2. **Authentication**: Client credentials flow
3. **Token Management**: Automatic refresh (1-hour expiry)

#### Key Integration Points

```typescript
// Authentication
POST /auth/login
Headers: { 'x-authorization': 'base64(client_key:client_secret)' }

// Player Operations
POST /players                    // Create player
GET  /players/search            // Search players  
GET  /players/{id}              // Get player details
GET  /players/{id}/matches      // Get match history
GET  /players/{id}/ratings      // Get rating history
```

## 🧪 Testing Your Setup

### 1. Basic Application Tests

```bash
# Run type checking
npm run type-check

# Run linting
npm run lint

# Build the application
npm run build
```

### 2. Authentication Tests

1. **User Registration**
   - Create a new account
   - Check email confirmation (if enabled)
   - Verify user appears in Supabase Auth dashboard

2. **User Login**
   - Log in with created account
   - Verify dashboard loads
   - Check authentication persistence

### 3. DUPR API Tests

1. **Account Creation**
   - Try creating a new DUPR account
   - Verify account appears in database
   - Check API response handling

2. **Player Search**
   - Search for test players
   - Verify search results display
   - Test pagination and filtering

3. **Analytics**
   - View player analytics
   - Check chart rendering
   - Verify data accuracy

## 🚨 Common Setup Issues

### Environment Variable Issues

**Problem**: "Invalid API key" or connection errors

**Solution**:
```bash
# Check environment variables are loaded
echo $NEXT_PUBLIC_SUPABASE_URL
echo $NEXT_PUBLIC_SUPABASE_ANON_KEY

# Restart development server after env changes
npm run dev
```

### Supabase Connection Issues

**Problem**: Database connection fails

**Solutions**:
1. **Check Project URL**
   ```typescript
   // Should be: https://xxxxx.supabase.co
   // NOT: https://xxxxx.supabase.co/
   ```

2. **Verify API Keys**
   - Use `anon public` key for `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - Use `service_role secret` for `SUPABASE_SERVICE_ROLE_KEY`

3. **Check RLS Policies**
   ```sql
   -- Verify policies exist
   SELECT * FROM pg_policies WHERE schemaname = 'public';
   ```

### DUPR API Issues

**Problem**: DUPR authentication fails

**Solutions**:
1. **Check Credentials**
   ```bash
   # Base64 encode test
   echo -n "test-ck-3728fe83-be11-4e94-f996-4749c16445cf:test-cs-2b45e81219694a55f95aa62c34f04969" | base64
   ```

2. **Verify UAT Environment**
   - Check if UAT API is accessible
   - Test with curl or Postman
   
3. **Network Issues**
   ```bash
   # Test API connectivity
   curl -I https://uat.mydupr.com/api/health
   ```

### Database Migration Issues

**Problem**: Tables not created or RLS not working

**Solution**:
```sql
-- Run each part of the migration separately
-- 1. Create tables
-- 2. Enable RLS  
-- 3. Create policies
-- 4. Create indexes
-- 5. Create functions/triggers
```

## 🔍 Verification Checklist

Before proceeding to development or deployment:

- [ ] **Node.js and npm** installed and working
- [ ] **Supabase project** created and configured
- [ ] **Database tables** created with proper schema
- [ ] **RLS policies** enabled and working
- [ ] **Environment variables** set correctly
- [ ] **Development server** starts without errors
- [ ] **User authentication** working end-to-end
- [ ] **DUPR API** authentication successful
- [ ] **Database operations** saving data correctly
- [ ] **Application features** working as expected

## 🛠 Development Workflow

### Daily Development

```bash
# Start development server
npm run dev

# In another terminal, watch for type errors
npm run type-check -- --watch

# Before committing
npm run lint
npm run build
```

### Database Changes

1. **Schema Changes**
   - Modify migration files in `supabase/migrations/`
   - Apply changes in Supabase dashboard
   - Update TypeScript types in `lib/supabase.ts`

2. **Test Data**
   ```sql
   -- Insert test data via Supabase dashboard
   INSERT INTO public.dupr_accounts (...) VALUES (...);
   ```

### API Changes

1. **DUPR API**
   - Update types in `lib/dupr-api.ts`
   - Test with UAT environment
   - Handle new error conditions

2. **Internal APIs**
   - Create API routes in `app/api/`
   - Update client-side calls
   - Test with real data

## 🎯 Next Steps

After successful setup:

1. **Customize the Application**
   - Modify styling and branding
   - Add new features and components
   - Extend database schema as needed

2. **Production Preparation**
   - Follow the [DEPLOYMENT.md](DEPLOYMENT.md) guide
   - Set up monitoring and error tracking
   - Configure production environment variables

3. **Testing and QA**
   - Add unit tests for critical functions
   - Test with real DUPR data
   - Perform security testing

4. **Performance Optimization**
   - Optimize database queries
   - Implement proper caching
   - Monitor and improve performance

Congratulations! You now have a fully functional DUPR Connect application running locally. Check out the [README.md](README.md) for more information about features and usage, or [DEPLOYMENT.md](DEPLOYMENT.md) for deployment instructions.