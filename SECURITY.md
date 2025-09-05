# Security Guide - DUPR Connect

This document outlines the security measures implemented in DUPR Connect and best practices for maintaining application security.

## 🔐 Security Architecture Overview

DUPR Connect implements a multi-layered security approach:

1. **Authentication Layer**: Supabase Auth with secure token management
2. **Authorization Layer**: Row Level Security (RLS) in PostgreSQL
3. **API Security**: Secure DUPR API integration with credential management
4. **Client Security**: Input validation, XSS protection, and secure storage
5. **Transport Security**: HTTPS encryption and secure headers

## 🛡️ Authentication Security

### Supabase Auth Implementation

```typescript
// Secure authentication flow
const { data, error } = await supabase.auth.signInWithPassword({
  email,
  password,
})

// Automatic token refresh and secure storage
supabase.auth.onAuthStateChange((event, session) => {
  // Tokens are automatically managed and refreshed
})
```

### Security Features

1. **Password Requirements**
   - Minimum 6 characters (configurable)
   - Client-side validation
   - Server-side enforcement via Supabase

2. **Session Management**
   - JWT tokens with automatic refresh
   - Secure HTTP-only cookies (production)
   - Session timeout and cleanup

3. **Account Protection**
   - Email verification (configurable)
   - Password reset functionality
   - Brute force protection via Supabase

## 🔒 Database Security

### Row Level Security (RLS)

All tables implement RLS policies to ensure data isolation:

```sql
-- Users can only access their own DUPR accounts
CREATE POLICY "Users can view their own DUPR accounts" ON public.dupr_accounts
    FOR SELECT USING (auth.uid() = user_id);

-- Analytics data is protected by account ownership
CREATE POLICY "Users can view their own analytics" ON public.player_analytics
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM public.dupr_accounts 
            WHERE dupr_accounts.id = player_analytics.dupr_account_id 
            AND dupr_accounts.user_id = auth.uid()
        )
    );
```

### Database Security Features

1. **Access Control**
   - RLS enabled on all user data tables
   - Service role access restricted to server operations
   - Anonymous access blocked for sensitive data

2. **Data Encryption**
   - Encryption at rest via Supabase
   - Encrypted connections (TLS 1.2+)
   - Column-level encryption for sensitive data (if needed)

3. **Audit Logging**
   - Automatic timestamps on all records
   - User action tracking via auth.uid()
   - Query logging in Supabase dashboard

## 🔑 API Security

### DUPR API Integration

```typescript
// Secure credential management
private encodeCredentials(): string {
  const credentials = `${this.config.clientKey}:${this.config.clientSecret}`
  return btoa(credentials) // Base64 encoding
}

// Token caching and refresh
private async authenticate(): Promise<string> {
  if (this.accessToken && this.tokenExpiry && Date.now() < this.tokenExpiry) {
    return this.accessToken // Use cached token
  }
  // Refresh token logic...
}
```

### API Security Measures

1. **Credential Protection**
   - Client credentials stored in environment variables
   - Never exposed in client-side code
   - Automatic token refresh before expiry

2. **Request Security**
   - Bearer token authentication
   - Request rate limiting and retry logic
   - Error message sanitization

3. **Data Validation**
   - Input sanitization on all API calls
   - Response validation and type checking
   - Malformed data handling

## 🛡️ Client-Side Security

### Input Validation

```typescript
// Form validation with Zod schemas
const schema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  name: z.string().min(1, 'Name is required'),
})

// Sanitize user inputs
const sanitizedInput = DOMPurify.sanitize(userInput)
```

### Security Implementations

1. **XSS Protection**
   - React's built-in XSS protection
   - Input sanitization for user-generated content
   - CSP headers in production

2. **CSRF Protection**
   - SameSite cookie attributes
   - CSRF tokens for sensitive operations
   - Origin header validation

3. **Data Storage**
   - No sensitive data in localStorage
   - Secure cookie settings in production
   - Session storage for temporary data only

## 🔐 Environment Security

### Environment Variables

```bash
# Production environment variables
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...public_key
SUPABASE_SERVICE_ROLE_KEY=eyJ...service_key  # Server-side only
DUPR_CLIENT_KEY=client_key                   # Server-side only  
DUPR_CLIENT_SECRET=client_secret             # Server-side only
```

### Security Practices

1. **Secret Management**
   - Environment variables for all secrets
   - Different secrets for dev/staging/production
   - Regular secret rotation (recommended)

2. **Access Control**
   - Least privilege principle
   - Separate service accounts for different environments
   - Regular access reviews

## 🚨 Error Handling Security

### Secure Error Messages

```typescript
// Don't expose sensitive information in errors
catch (error) {
  console.error('Database error:', error) // Log full error
  throw new Error('Unable to process request') // Generic user message
}

// Production error handling
if (process.env.NODE_ENV === 'production') {
  // Log to external service, show generic message
} else {
  // Show detailed error for development
}
```

### Error Handling Best Practices

1. **Information Disclosure**
   - Generic error messages for users
   - Detailed logging for developers
   - No stack traces in production

2. **Error Monitoring**
   - Centralized error tracking (Sentry recommended)
   - Security event monitoring
   - Performance monitoring

## 🔍 Security Monitoring

### Logging and Monitoring

1. **Authentication Events**
   - Login attempts and failures
   - Password reset requests
   - Account creation and changes

2. **API Usage**
   - DUPR API request patterns
   - Failed authentication attempts
   - Rate limiting events

3. **Database Activity**
   - RLS policy violations
   - Unusual query patterns
   - Data access patterns

### Monitoring Tools

```typescript
// Example: Sentry integration
import * as Sentry from "@sentry/nextjs"

Sentry.captureException(error, {
  tags: {
    section: 'dupr-api',
    action: 'authentication'
  },
  user: {
    id: userId,
    email: userEmail
  }
})
```

## 🔒 Deployment Security

### Production Deployment Checklist

- [ ] **HTTPS Enforced**: All traffic encrypted
- [ ] **Security Headers**: CSP, HSTS, X-Frame-Options
- [ ] **Environment Variables**: All secrets in env vars
- [ ] **Database Security**: RLS enabled and tested  
- [ ] **API Keys**: Separate production keys
- [ ] **Monitoring**: Error tracking configured
- [ ] **Backups**: Regular database backups
- [ ] **Updates**: Dependencies kept current

### Security Headers

```typescript
// next.config.js security headers
const securityHeaders = [
  {
    key: 'X-DNS-Prefetch-Control',
    value: 'on'
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload'
  },
  {
    key: 'X-XSS-Protection',
    value: '1; mode=block'
  },
  {
    key: 'X-Frame-Options',
    value: 'DENY'
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff'
  },
  {
    key: 'Referrer-Policy',
    value: 'origin-when-cross-origin'
  }
]
```

## 🔐 Data Privacy

### GDPR/Privacy Compliance

1. **Data Collection**
   - Minimal data collection principle
   - Clear privacy policy and consent
   - Purpose limitation for data usage

2. **Data Processing**
   - Lawful basis for processing
   - Data minimization practices
   - Retention period limits

3. **User Rights**
   - Account deletion functionality
   - Data export capabilities
   - Opt-out mechanisms

### Data Handling

```typescript
// Example: User data deletion
async function deleteUserData(userId: string) {
  // Delete in correct order due to foreign key constraints
  await supabase.from('player_analytics').delete().match({ 
    dupr_account_id: { in: userAccountIds }
  })
  
  await supabase.from('dupr_accounts').delete().match({ user_id: userId })
  
  // User account deleted automatically by Supabase Auth
}
```

## 🛡️ Security Testing

### Testing Strategies

1. **Authentication Testing**
   - Test unauthorized access attempts
   - Verify session timeout behavior
   - Test password reset functionality

2. **Authorization Testing**
   - Verify RLS policy enforcement
   - Test cross-user data access attempts
   - Validate permission boundaries

3. **Input Validation Testing**
   - SQL injection attempts
   - XSS payload testing
   - Malformed input handling

### Security Tools

```bash
# Dependency vulnerability scanning
npm audit

# Static analysis tools
npm install --save-dev eslint-plugin-security

# OWASP ZAP for web application testing
# Manual testing with Burp Suite
```

## 🚨 Incident Response

### Security Incident Plan

1. **Detection**
   - Monitor error rates and patterns
   - Watch for unusual API usage
   - Track authentication failures

2. **Response**
   - Isolate affected systems
   - Assess impact and scope
   - Notify relevant stakeholders

3. **Recovery**
   - Apply security patches
   - Update credentials if compromised
   - Implement additional monitoring

### Emergency Contacts

- **Technical Lead**: [Your contact information]
- **Security Team**: [Security team contact]
- **Supabase Support**: [support@supabase.io]
- **DUPR Support**: [DUPR API support contact]

## 🔧 Security Maintenance

### Regular Security Tasks

1. **Weekly**
   - Review error logs and monitoring
   - Check for dependency updates
   - Monitor authentication patterns

2. **Monthly**
   - Review access permissions
   - Update dependencies with security patches
   - Review and test backup procedures

3. **Quarterly**
   - Security audit and penetration testing
   - Review and update security policies
   - Credential rotation (if applicable)

### Security Updates

```bash
# Regular dependency updates
npm audit
npm audit fix

# Check for security advisories
npm install -g npm-check-updates
ncu -u
```

## 📚 Security Resources

### Documentation
- [Supabase Security](https://supabase.com/docs/guides/auth/row-level-security)
- [Next.js Security](https://nextjs.org/docs/advanced-features/security-headers)
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)

### Tools
- [Supabase Dashboard](https://app.supabase.com) - Monitor auth and database
- [Sentry](https://sentry.io) - Error tracking and monitoring
- [npm audit](https://docs.npmjs.com/cli/v8/commands/npm-audit) - Dependency scanning

### Training
- Regular security training for team members
- Keep up with security best practices
- Subscribe to security newsletters and advisories

Remember: Security is an ongoing process, not a one-time setup. Regularly review and update these security measures as your application evolves and new threats emerge.