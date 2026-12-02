'use client';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function ForgotPasswordForm() {
  return (
    <>
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold tracking-tight">Forgot Password</h1>
        <p className="text-sm text-muted-foreground mt-2">Enter your email and we'll send you a reset link</p>
      </div>

      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); alert('Reset link sent!'); }}>
        <div className="space-y-2">
          <label className="text-sm font-medium">Email Address</label>
          <input type="email" required className="w-full flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm" placeholder="you@example.com" />
        </div>
        <Button type="submit" className="w-full mt-6">Send Reset Link</Button>
      </form>

      <div className="mt-6 text-center text-sm">
        Remember your password? <Link href="/login" className="text-primary font-medium hover:underline">Back to login</Link>
      </div>
    </>
  );
}
