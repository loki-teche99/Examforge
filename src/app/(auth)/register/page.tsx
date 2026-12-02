'use client';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function RegisterForm() {
  return (
    <>
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold tracking-tight">Create an account</h1>
        <p className="text-sm text-muted-foreground mt-2">Start your preparation journey with ExamForge</p>
      </div>

      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); window.location.href = '/dashboard'; }}>
        <div className="space-y-2">
          <label className="text-sm font-medium">Full Name</label>
          <input type="text" required className="w-full flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm" placeholder="John Doe" />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Email Address</label>
          <input type="email" required className="w-full flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm" placeholder="you@example.com" />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Password</label>
          <input type="password" required className="w-full flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm" placeholder="••••••••" />
        </div>
        <Button type="submit" className="w-full mt-6">Create Account</Button>
      </form>

      <div className="mt-6 text-center text-sm">
        Already have an account? <Link href="/login" className="text-primary font-medium hover:underline">Sign in</Link>
      </div>
    </>
  );
}
