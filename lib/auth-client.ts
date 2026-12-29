import { createAuthClient } from 'better-auth/react'

// Use a consistent baseURL to prevent hydration mismatch
// The actual origin will be determined at runtime by better-auth
export const authClient = createAuthClient({ 
  baseURL: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000' 
})
