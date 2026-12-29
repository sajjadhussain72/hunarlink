'use client'

import { FormEvent, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { authClient } from '@/lib/auth-client'

export function AuthForm({ mode }: { mode: 'sign-in' | 'sign-up' }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const roleParam = searchParams.get('role')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (event.nativeEvent instanceof SubmitEvent && (event.nativeEvent as SubmitEvent).submitter === null) return
    setPending(true); setError('')
    const data = new FormData(event.currentTarget)
    const result = mode === 'sign-up'
      ? await authClient.signUp.email({ 
          name: String(data.get('name')), 
          email: String(data.get('email')), 
          password: String(data.get('password')),
          fetchOptions: {
            body: {
              role: roleParam || 'CUSTOMER'
            }
          }
        })
      : await authClient.signIn.email({ email: String(data.get('email')), password: String(data.get('password')) })
    if (result.error) {
      console.error('Auth error:', result.error)
      setError(result.error.message || 'We could not complete that request. Check your details and try again.')
      setPending(false)
    }
    else {
      // Role-based redirect after sign-in
      if (mode === 'sign-in') {
        const { data: sessionData } = await authClient.getSession()
        const role = (sessionData?.user as any)?.role
        let redirectPath = '/dashboard'
        if (role === 'PROFESSIONAL') {
          redirectPath = '/professional/dashboard'
        } else if (role === 'STAFF' || role === 'ADMIN' || role === 'SUPER_ADMIN') {
          redirectPath = '/admin'
        }
        router.push(redirectPath)
        router.refresh()
      } else {
        router.push('/dashboard')
        router.refresh()
      }
    }
  }

  async function signInWithGoogle() {
    setPending(true)
    setError('')
    
    try {
      await authClient.signIn.social({
        provider: 'google',
        callbackURL: `/auth/callback?role=${roleParam || 'CUSTOMER'}`,
        fetchOptions: {
          onSuccess: async () => {
            const { data: sessionData } = await authClient.getSession()
            const role = (sessionData?.user as any)?.role
            let redirectPath = '/dashboard'
            
            if (role === 'PROFESSIONAL') {
              // Check if professional profile exists and is verified
              const profileCheck = await fetch('/api/user/professional-status')
              const profileData = await profileCheck.json()
              
              if (!profileData.hasProfile || profileData.verificationStatus !== 'VERIFIED') {
                redirectPath = '/professional/register'
              } else {
                redirectPath = '/professional/dashboard'
              }
            } else if (role === 'STAFF' || role === 'ADMIN' || role === 'SUPER_ADMIN') {
              redirectPath = '/admin'
            }
            
            router.push(redirectPath)
            router.refresh()
          },
          onError: (ctx) => {
            setError(ctx.error.message || 'Google sign-in failed. Please try again.')
            setPending(false)
          }
        }
      })
    } catch {
      setError('Google sign-in failed. Please try again.')
      setPending(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Google Sign In Button */}
      <button
        type="button"
        onClick={signInWithGoogle}
        disabled={pending}
        className="flex items-center justify-center gap-3 rounded-lg border border-[#DCE6EF] bg-white px-4 py-3 font-semibold text-[#172B4D] transition-all hover:bg-[#F5F9FC] disabled:opacity-60"
      >
        <svg className="size-5" viewBox="0 0 24 24">
          <path
            fill="#4285F4"
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.c-.24 1.04-.93 1.94-1.97 2.5v2.09h3.16c1.86-1.71 2.93-4.23 2.93-7.6z"
          />
          <path
            fill="#34A853"
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.16-2.09c-.86.59-1.98.95-3.12.95-2.4 0-4.44-1.62-5.16-3.8H3.9v2.16C5.71 20.88 8.61 23 12 23z"
          />
          <path
            fill="#FBBC05"
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H3.9c-.69 1.28-1.09 2.75-1.09 4.33s.4 3.05 1.09 4.33l1.94-1.64z"
          />
          <path
            fill="#EA4335"
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.16-3.16C17.45 2.09 14.97 1 12 1 7.98 1 4.43 3.54 3.9 7.07l1.94 1.64c.72-2.18 2.76-3.8 5.16-3.8z"
          />
        </svg>
        Continue with Google
      </button>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-[#DCE6EF]" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="bg-white px-2 text-[#64748B]">or continue with email</span>
        </div>
      </div>

      <form onSubmit={submit} className="flex flex-col gap-4">
        {mode === 'sign-up' && <label className="flex flex-col gap-2 text-sm font-semibold">Full name<input name="name" required minLength={2} className="rounded-lg border px-3 py-2.5 font-normal" /></label>}
        <label className="flex flex-col gap-2 text-sm font-semibold">Email<input name="email" required type="email" className="rounded-lg border px-3 py-2.5 font-normal" /></label>
        <label className="flex flex-col gap-2 text-sm font-semibold">Password<input name="password" required type="password" minLength={8} className="rounded-lg border px-3 py-2.5 font-normal" /></label>
        {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        <button disabled={pending} className="rounded-lg bg-[#153443] px-4 py-3 font-bold text-white disabled:opacity-60">{pending ? 'Please wait…' : mode === 'sign-up' ? 'Create account' : 'Sign in'}</button>
      </form>
    </div>
  )
}
