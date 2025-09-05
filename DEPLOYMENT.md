# Deployment Guide - DUPR Connect

This guide provides detailed instructions for deploying the DUPR Connect application to various hosting platforms.

## 📋 Pre-Deployment Checklist

- [ ] Supabase project set up with database tables
- [ ] Environment variables configured
- [ ] Application tested locally
- [ ] Database migrations applied
- [ ] DUPR API credentials verified
- [ ] Build process successful (`npm run build`)

## 🌐 Vercel Deployment (Recommended)

Vercel provides the best integration with Next.js applications and is the recommended deployment platform.

### Step 1: Prepare Your Repository

1. **Push to GitHub/GitLab/Bitbucket**
   ```bash
   git add .
   git commit -m "Ready for deployment"
   git push origin main
   ```

### Step 2: Connect to Vercel

1. **Visit [vercel.com](https://vercel.com)** and sign up/login
2. **Click "New Project"**
3. **Import your repository**
   - Choose your Git provider
   - Select the duprConnect repository
   - Click "Import"

### Step 3: Configure Build Settings

Vercel will auto-detect Next.js configuration, but verify:

- **Framework Preset**: Next.js
- **Build Command**: `npm run build`
- **Output Directory**: `.next` (leave default)
- **Install Command**: `npm install`

### Step 4: Environment Variables

In the Vercel dashboard, add these environment variables:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here

# DUPR API Configuration
DUPR_CLIENT_KEY=test-ck-3728fe83-be11-4e94-f996-4749c16445cf
DUPR_CLIENT_SECRET=test-cs-2b45e81219694a55f95aa62c34f04969
DUPR_BASE_URL=https://uat.mydupr.com/api
```

### Step 5: Deploy

1. **Click "Deploy"**
2. **Wait for build to complete** (usually 2-5 minutes)
3. **Access your live application** at the provided `.vercel.app` URL

### Step 6: Custom Domain (Optional)

1. **Go to Settings > Domains**
2. **Add your custom domain**
3. **Configure DNS** according to Vercel's instructions
4. **SSL certificate** will be automatically provisioned

---

## 🚀 Netlify Deployment

Netlify is another excellent option for Next.js static deployments.

### Step 1: Build Configuration

Create `netlify.toml` in your project root:

```toml
[build]
  command = "npm run build && npm run export"
  publish = "out"

[build.environment]
  NODE_VERSION = "18"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

### Step 2: Add Export Script

Add to your `package.json`:

```json
{
  "scripts": {
    "export": "next export"
  }
}
```

Update `next.config.js`:

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: {
    unoptimized: true
  }
}

module.exports = nextConfig
```

### Step 3: Deploy to Netlify

1. **Visit [netlify.com](https://netlify.com)**
2. **New site from Git**
3. **Connect your repository**
4. **Configure build settings**:
   - Build command: `npm run build && npm run export`
   - Publish directory: `out`
5. **Add environment variables** in Site Settings > Environment Variables
6. **Deploy**

---

## 🐳 Docker Deployment

For containerized deployments on platforms like Railway, Render, or self-hosted.

### Step 1: Create Dockerfile

```dockerfile
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Install dependencies based on the preferred package manager
COPY package.json package-lock.json* ./
RUN npm ci

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Set environment variables for build
ENV NEXT_TELEMETRY_DISABLED 1

RUN npm run build

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public

# Set the correct permission for prerender cache
RUN mkdir .next
RUN chown nextjs:nodejs .next

# Automatically leverage output traces to reduce image size
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000
ENV HOSTNAME "0.0.0.0"

CMD ["node", "server.js"]
```

### Step 2: Create .dockerignore

```dockerignore
# Dependencies
/node_modules
/.pnp
.pnp.js

# Testing
/coverage

# Next.js
/.next/
/out/

# Production
/build

# Misc
.DS_Store
*.pem

# Debug
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Local env files
.env*.local

# Vercel
.vercel

# TypeScript
*.tsbuildinfo
next-env.d.ts

# Git
.git
.gitignore
README.md
```

### Step 3: Update next.config.js

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  experimental: {
    appDir: true,
  },
  images: {
    domains: ['images.unsplash.com'],
  },
}

module.exports = nextConfig
```

---

## 🚂 Railway Deployment

Railway provides easy deployment with automatic HTTPS and custom domains.

### Step 1: Install Railway CLI

```bash
npm install -g @railway/cli
```

### Step 2: Login and Deploy

```bash
# Login to Railway
railway login

# Initialize project
railway init

# Add environment variables
railway variables set NEXT_PUBLIC_SUPABASE_URL=your_url_here
railway variables set NEXT_PUBLIC_SUPABASE_ANON_KEY=your_key_here
# ... add all other environment variables

# Deploy
railway up
```

### Step 3: Configure Service

1. **Visit [railway.app](https://railway.app)**
2. **Open your project**
3. **Go to Settings**
4. **Set custom domain** (if desired)
5. **Configure environment variables** via dashboard

---

## 🎨 Render Deployment

Render offers free tiers and easy deployment for web services.

### Step 1: Connect Repository

1. **Visit [render.com](https://render.com)**
2. **New > Web Service**
3. **Connect your GitHub/GitLab repository**

### Step 2: Configure Service

- **Name**: dupr-connect
- **Environment**: Node
- **Build Command**: `npm install && npm run build`
- **Start Command**: `npm start`
- **Auto-Deploy**: Yes

### Step 3: Environment Variables

Add all required environment variables in the Render dashboard:

```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY
DUPR_CLIENT_KEY
DUPR_CLIENT_SECRET
DUPR_BASE_URL
```

---

## ☁️ AWS Amplify Deployment

For AWS-based deployments with CI/CD integration.

### Step 1: Install Amplify CLI

```bash
npm install -g @aws-amplify/cli
```

### Step 2: Configure Amplify

```bash
# Configure Amplify
amplify configure

# Initialize project
amplify init
```

### Step 3: Add Hosting

```bash
# Add hosting
amplify add hosting

# Choose options:
# - Select the plugin module: Hosting with Amplify Console
# - Choose a type: Manual deployment
```

### Step 4: Build and Deploy

```bash
# Build the app
npm run build

# Deploy
amplify publish
```

---

## 🔍 Post-Deployment Verification

After deployment, verify your application works correctly:

### 1. Basic Functionality
- [ ] Homepage loads correctly
- [ ] User registration works
- [ ] User login works
- [ ] Dashboard displays properly
- [ ] DUPR account creation works
- [ ] Player search functions
- [ ] Analytics display correctly

### 2. API Integration
- [ ] DUPR API authentication succeeds
- [ ] Player data fetches correctly
- [ ] Analytics data loads
- [ ] Error handling works properly

### 3. Database Operations
- [ ] User data saves to Supabase
- [ ] DUPR account data persists
- [ ] Analytics data stores correctly
- [ ] RLS policies enforce security

### 4. Performance
- [ ] Page load times are acceptable
- [ ] Images load properly
- [ ] API responses are fast
- [ ] Mobile performance is good

---

## 🛠 Troubleshooting Deployment Issues

### Build Failures

1. **TypeScript Errors**
   ```bash
   npm run type-check
   ```
   Fix any TypeScript errors before deployment.

2. **Missing Environment Variables**
   - Check all required variables are set
   - Verify variable names match exactly
   - Ensure no trailing spaces in values

3. **Dependency Issues**
   ```bash
   # Clear cache and reinstall
   rm -rf node_modules package-lock.json
   npm install
   ```

### Runtime Errors

1. **Supabase Connection Issues**
   - Verify Supabase URL and keys
   - Check project status in Supabase dashboard
   - Ensure database tables exist

2. **DUPR API Issues**
   - Verify client credentials
   - Check UAT environment status
   - Monitor API rate limits

3. **CORS Issues**
   - Configure allowed origins in Supabase
   - Check API endpoint configurations

### Performance Issues

1. **Slow Loading**
   - Enable compression in hosting platform
   - Optimize images and assets
   - Check database query performance

2. **Memory Issues**
   - Monitor memory usage in deployment platform
   - Optimize component rendering
   - Check for memory leaks

---

## 🔐 Production Security Checklist

- [ ] **Environment Variables**: All secrets in environment variables
- [ ] **HTTPS**: SSL certificate configured
- [ ] **CORS**: Properly configured origins
- [ ] **RLS**: Row Level Security enabled in Supabase
- [ ] **Input Validation**: All forms validate input
- [ ] **Error Handling**: No sensitive data in error messages
- [ ] **Dependencies**: All dependencies up to date
- [ ] **Monitoring**: Error tracking configured

---

## 📊 Monitoring and Analytics

### Application Monitoring

1. **Vercel Analytics** (if using Vercel)
   - Enable in Vercel dashboard
   - Monitor page performance
   - Track user interactions

2. **Google Analytics** (optional)
   ```bash
   npm install gtag
   ```
   Add tracking code to `app/layout.tsx`

### Error Tracking

1. **Sentry** (recommended)
   ```bash
   npm install @sentry/nextjs
   ```

2. **Configure Sentry**
   Create `sentry.client.config.js`:
   ```javascript
   import * as Sentry from "@sentry/nextjs";
   
   Sentry.init({
     dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
   });
   ```

### Database Monitoring

- Monitor Supabase dashboard for:
  - Query performance
  - Connection counts
  - Storage usage
  - API request patterns

---

## 🚀 Continuous Deployment

### GitHub Actions (for any platform)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
          cache: 'npm'
      
      - name: Install dependencies
        run: npm ci
      
      - name: Run tests
        run: npm run test
      
      - name: Build application
        run: npm run build
        env:
          NEXT_PUBLIC_SUPABASE_URL: ${{ secrets.NEXT_PUBLIC_SUPABASE_URL }}
          NEXT_PUBLIC_SUPABASE_ANON_KEY: ${{ secrets.NEXT_PUBLIC_SUPABASE_ANON_KEY }}
      
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
          vercel-args: '--prod'
```

Remember to add all secrets to your GitHub repository settings.

---

## 📈 Scaling Considerations

### Database Scaling
- Monitor Supabase usage and upgrade plan if needed
- Consider read replicas for high-traffic scenarios
- Implement proper indexing for query optimization

### API Rate Limiting
- Implement proper caching for DUPR API calls
- Add retry logic with exponential backoff
- Monitor API usage and implement rate limiting

### CDN and Caching
- Use platform CDN features (Vercel Edge Network)
- Implement proper cache headers
- Consider static generation for public pages

This completes the comprehensive deployment guide for DUPR Connect. Choose the platform that best fits your needs and follow the appropriate section above.