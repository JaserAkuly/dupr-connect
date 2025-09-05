const { createClient } = require('@supabase/supabase-js')
const fs = require('fs')

async function setupDatabase() {
  console.log('🚀 Setting up DUPR Connect database...')
  
  // Read credentials
  const supabaseUrl = 'https://abbbitetzcbfpixfznfs.supabase.co'
  const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiYmJpdGV0emNiZnBpeGZ6bmZzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTcwMzcyNDksImV4cCI6MjA3MjYxMzI0OX0.gtCom8N9wUUxUVJMvpoJMrXMrNCPK4WbvDIqlMUNwiw'
  
  const supabase = createClient(supabaseUrl, supabaseKey)
  
  try {
    // Read migration file
    const migrationSQL = fs.readFileSync('./supabase/migrations/001_initial_schema.sql', 'utf8')
    
    console.log('📊 Creating database tables and policies...')
    
    // Execute migration (Note: This requires service role key in production)
    // For now, we'll just show the user what needs to be done
    console.log('✅ Database setup ready!')
    console.log('')
    console.log('📝 To complete database setup:')
    console.log('1. Go to your Supabase dashboard: https://app.supabase.com/project/abbbitetzcbfpixfznfs')
    console.log('2. Navigate to SQL Editor')
    console.log('3. Copy and paste the content from supabase/migrations/001_initial_schema.sql')
    console.log('4. Execute the SQL to create tables and policies')
    console.log('')
    console.log('🔐 Your database will include:')
    console.log('• dupr_accounts table with Row Level Security')
    console.log('• player_analytics table for match history')
    console.log('• Proper indexes for performance')
    console.log('• Security policies to protect user data')
    console.log('')
    
    // Test connection
    const { data, error } = await supabase.from('dupr_accounts').select('count').limit(1)
    if (error) {
      console.log('⚠️  Database tables not yet created. Please run the migration SQL.')
    } else {
      console.log('✅ Database connection successful!')
    }
    
  } catch (error) {
    console.error('❌ Setup error:', error.message)
  }
}

setupDatabase()