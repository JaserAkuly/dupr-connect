# DUPR Connect - Pickleball Player Analytics SaaS

A modern MVP SaaS application that integrates with the DUPR API to provide pickleball players with comprehensive analytics, player search, and account management features.

## 🏓 Features

- **User Authentication**: Secure registration/login via Supabase Auth
- **DUPR Integration**: Connect and create DUPR accounts using the official API
- **Player Analytics**: View detailed performance metrics, rating progression, and match history
- **Player Search**: Find and view other DUPR players' profiles and statistics
- **Responsive Design**: Optimized for desktop and mobile devices
- **Real-time Data**: Sync and cache DUPR data in Supabase for fast access

## 🛠 Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript, Tailwind CSS
- **Backend**: Supabase (Auth, Database, RLS)
- **API Integration**: DUPR UAT API
- **Charts**: Recharts
- **Icons**: Lucide React
- **Deployment**: Vercel (recommended)

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm
- Supabase account
- DUPR API credentials (UAT environment provided)

### Local Development Setup

1. **Clone and install dependencies**
   ```bash
   git clone <your-repo-url>
   cd duprConnect
   npm install
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   
   Update `.env.local` with your Supabase credentials:
   ```env
   # Supabase Configuration
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
   
   # DUPR API Configuration (UAT Environment - Pre-configured)
   DUPR_CLIENT_KEY=test-ck-3728fe83-be11-4e94-f996-4749c16445cf
   DUPR_CLIENT_SECRET=test-cs-2b45e81219694a55f95aa62c34f04969
   DUPR_BASE_URL=https://uat.mydupr.com/api
   ```

3. **Set up Supabase database**
   
   Run the migration to create the required tables:
   ```bash
   # Using Supabase CLI (recommended)
   supabase db push
   
   # Or manually run the SQL in supabase/migrations/001_initial_schema.sql
   # in your Supabase dashboard's SQL editor
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```
   
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🗄️ Database Schema

The application uses two main tables in Supabase:

### `dupr_accounts`
Stores DUPR account information linked to authenticated users.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| user_id | UUID | Foreign key to auth.users |
| dupr_player_id | TEXT | DUPR player ID |
| player_name | TEXT | Player's full name |
| email | TEXT | Player's email |
| join_date | DATE | Account creation date |
| latest_rating | DECIMAL | Current DUPR rating |
| total_matches | INTEGER | Total matches played |
| wins | INTEGER | Total wins |
| losses | INTEGER | Total losses |
| created_at | TIMESTAMP | Record creation time |
| updated_at | TIMESTAMP | Last update time |

### `player_analytics`
Stores individual match records and analytics.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| dupr_account_id | UUID | Foreign key to dupr_accounts |
| match_date | DATE | Date of the match |
| opponent_name | TEXT | Opponent's name |
| match_result | TEXT | 'win' or 'loss' |
| score | TEXT | Match score |
| rating_change | DECIMAL | Rating change from match |
| created_at | TIMESTAMP | Record creation time |

## 🔌 API Integration

### DUPR API Authentication

The application authenticates with the DUPR API using:
- Client Key: `test-ck-3728fe83-be11-4e94-f996-4749c16445cf`
- Client Secret: `test-cs-2b45e81219694a55f95aa62c34f04969`
- Base URL: `https://uat.mydupr.com/api`

Authentication flow:
1. Base64 encode `client_key:client_secret`
2. POST to `/auth/login` with `x-authorization` header
3. Receive bearer token valid for 1 hour
4. Use token for subsequent API calls

### Key API Endpoints Used

- `POST /auth/login` - Authentication
- `POST /players` - Create new player
- `GET /players/search` - Search players
- `GET /players/{id}` - Get player details
- `GET /players/{id}/matches` - Get match history
- `GET /players/{id}/ratings` - Get rating history

## 📱 Application Features

### Authentication
- User registration with email/password
- Secure login with Supabase Auth
- Protected routes with authentication guards
- User session management

### Dashboard
- DUPR account connection status
- Quick stats overview
- Account creation and management
- Data synchronization with DUPR API

### Player Search
- Search by name, email, or location
- View player profiles and stats
- Navigate to detailed analytics

### Analytics
- Personal performance dashboard
- Rating progression charts
- Match history visualization
- Win/loss statistics
- Recent matches table

## 🔐 Security Features

- **Row Level Security (RLS)**: All database tables protected
- **Environment Variables**: Secrets stored securely
- **Input Validation**: Form validation and sanitization
- **Error Boundaries**: Graceful error handling
- **Authentication Guards**: Protected route access

## 📱 Responsive Design

The application is fully responsive with:
- Mobile-first design approach
- Collapsible navigation menu
- Touch-friendly interfaces
- Optimized layouts for different screen sizes
- Accessible UI components

## 🚀 Deployment

### Vercel Deployment (Recommended)

1. **Push your code to GitHub**

2. **Connect to Vercel**
   - Visit [vercel.com](https://vercel.com)
   - Import your GitHub repository
   - Vercel will auto-detect Next.js

3. **Configure Environment Variables**
   Add the following in Vercel Dashboard > Settings > Environment Variables:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
   DUPR_CLIENT_KEY=test-ck-3728fe83-be11-4e94-f996-4749c16445cf
   DUPR_CLIENT_SECRET=test-cs-2b45e81219694a55f95aa62c34f04969
   DUPR_BASE_URL=https://uat.mydupr.com/api
   ```

4. **Deploy**
   - Vercel will automatically deploy on push to main branch
   - Access your live application at the provided URL

### Alternative Deployments

#### Netlify
1. Build command: `npm run build`
2. Publish directory: `.next`
3. Add environment variables in Netlify dashboard

#### Railway/Render
1. Connect your GitHub repository
2. Set build command: `npm run build`
3. Set start command: `npm run start`
4. Add environment variables

## 🧪 Development Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm run start

# Run linting
npm run lint

# Type checking
npm run type-check
```

## 📝 API Routes

The application includes serverless API routes for DUPR integration:

- Authentication handled client-side with DUPR API
- Supabase handles user authentication and data storage
- All DUPR API calls made from client components

## 🔧 Customization

### Adding New Features
1. Create new components in `components/`
2. Add new pages in `app/`
3. Extend database schema in Supabase
4. Update types in `lib/` files

### Styling
- Tailwind CSS classes in `app/globals.css`
- Component-specific styles using Tailwind
- Responsive utilities for mobile optimization

### Environment Configuration
- Development: `.env.local`
- Production: Platform environment variables
- Type definitions in `next.config.js`

## 🐛 Troubleshooting

### Common Issues

1. **Supabase Connection Issues**
   - Verify URL and keys in environment variables
   - Check Supabase dashboard for project status
   - Ensure RLS policies are correctly configured

2. **DUPR API Authentication Failures**
   - Verify client credentials are correct
   - Check UAT environment availability
   - Monitor token expiration (1-hour limit)

3. **Build Errors**
   - Run `npm run type-check` for TypeScript issues
   - Check all environment variables are set
   - Verify all dependencies are installed

### Debug Mode
Set `NODE_ENV=development` to see detailed error messages and stack traces.

## 📈 Performance Optimization

- **Token Caching**: DUPR bearer tokens cached and reused
- **Data Persistence**: Player data stored in Supabase for fast access
- **Optimized Queries**: Database indexes on frequently queried fields
- **Component Lazy Loading**: Charts and heavy components loaded on demand

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes and test thoroughly
4. Commit: `git commit -m "Add feature-name"`
5. Push: `git push origin feature-name`
6. Create a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For issues and questions:
1. Check the troubleshooting section above
2. Search existing GitHub issues
3. Create a new issue with detailed information
4. Include environment details and error messages

## 🔮 Future Enhancements

- **Real-time Notifications**: Match results and rating changes
- **Social Features**: Follow players and compare stats
- **Advanced Analytics**: Predictive modeling and trends
- **Tournament Integration**: Track tournament performance
- **Mobile App**: React Native version
- **API Rate Limiting**: Enhanced error handling and retries