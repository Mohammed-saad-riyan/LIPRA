import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  const response = NextResponse.next()
  
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''
  
  if (!supabaseUrl || !supabaseAnonKey) {
    return response
  }
  
  try {
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
      }
    })
    
    // Try to get session from cookies
    const cookies = request.cookies
    let hasValidSession = false
    
    // Check for Supabase session cookies
    const sessionCookies = cookies.getAll().filter(cookie => 
      cookie.name.includes('supabase') || 
      cookie.name.includes('sb-') ||
      cookie.name.includes('auth-token')
    )
    
    if (sessionCookies.length > 0) {
      try {
        // Try to verify the session by getting user
        const authHeader = request.headers.get('authorization')
        if (authHeader) {
          const { data } = await supabase.auth.getUser(authHeader.replace('Bearer ', ''))
          hasValidSession = !!data.user
        } else {
          // Check if any session cookies exist (basic check)
          hasValidSession = sessionCookies.some(cookie => cookie.value && cookie.value !== '')
        }
      } catch (error) {
        hasValidSession = false
      }
    }
    
    const isAuthPage = request.nextUrl.pathname.startsWith('/auth')
    const isCallbackPage = request.nextUrl.pathname.startsWith('/auth/callback')
    const isErrorPage = request.nextUrl.pathname.startsWith('/auth/auth-code-error')
    
    // Allow callback and error pages
    if (isCallbackPage || isErrorPage) {
      return response
    }
    
    // Redirect authenticated users away from auth pages
    if (isAuthPage && hasValidSession) {
      console.log('Redirecting authenticated user from auth page to home')
      return NextResponse.redirect(new URL('/', request.url))
    }

    // For now, let's not protect other routes to see if login works
    // We'll add protection back once login redirection is working
    
  } catch (error) {
    console.error('Middleware error:', error)
  }

  return response
}

export const config = {
  matcher: ['/auth/:path*'],
}