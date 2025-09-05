# GitHub Setup Instructions

## Quick Setup

1. **Create GitHub Repository**
   - Go to [github.com](https://github.com) and create a new repository
   - Name: `dupr-connect` (or your preferred name)
   - Make it **Public** for Vercel deployment
   - **Don't** initialize with README, .gitignore, or license (we already have these)

2. **Push Code to GitHub**
   Replace `YOUR_USERNAME` with your actual GitHub username:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/dupr-connect.git
   git push -u origin main
   ```

3. **Deploy to Vercel**
   - Go to [vercel.com](https://vercel.com) and sign in with GitHub
   - Click "New Project" and import your `dupr-connect` repository
   - Vercel will auto-detect Next.js settings
   - Add environment variables (see below)
   - Deploy!

## Environment Variables for Vercel

Add these in your Vercel project settings:

```
NEXT_PUBLIC_SUPABASE_URL=https://abbbitetzcbfpixfznfs.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiYmJpdGV0emNiZnBpeGZ6bmZzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTcwMzcyNDksImV4cCI6MjA3MjYxMzI0OX0.gtCom8N9wUUxUVJMvpoJMrXMrNCPK4WbvDIqlMUNwiw
DUPR_CLIENT_KEY=test-ck-3728fe83-be11-4e94-f996-4749c16445cf
DUPR_CLIENT_SECRET=test-cs-2b45e81219694a55f95aa62c34f04969
DUPR_BASE_URL=https://uat.mydupr.com/api
```

## Branch-Based Deployments

Vercel will automatically:
- Deploy `main` branch to production
- Deploy `develop` branch to preview (if you create one)
- Create preview deployments for all pull requests

## What's Included

✅ **Complete Application**
- Modern Next.js 14 with TypeScript
- AI-powered analytics engine
- Player comparison and match simulation
- Responsive design with animations
- Comprehensive documentation

✅ **Ready for Production**
- Environment configuration
- Security best practices
- Error handling and monitoring
- SEO optimization

✅ **Deployment Ready**
- Vercel configuration included
- Environment variables template
- Build and deployment scripts

## Next Steps

1. Set up the Supabase database using the migration in `supabase/migrations/001_initial_schema.sql`
2. Test the application locally with `npm run dev`
3. Deploy to Vercel following the instructions above
4. Share your live application URL!

## Live Application Features

Once deployed, users will be able to:

- 🔐 **Register/Login** with secure authentication
- 🏓 **Connect DUPR accounts** and sync player data
- 📊 **View AI analytics** with performance insights
- 🔍 **Search players** worldwide
- ⚔️ **Compare players** head-to-head with AI predictions
- 🎮 **Simulate matches** with real-time visualization
- 📱 **Use on mobile** with responsive design
- 🤖 **Get AI recommendations** for improvement

Your DUPR Connect platform is now ready to transform how pickleball players analyze their performance!