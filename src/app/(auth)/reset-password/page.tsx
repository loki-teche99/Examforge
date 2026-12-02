'use client';
import { Button } from '@/components/ui/button';
import { useSearchParams } from 'next/navigation';

export default function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams?.get('token');

  return (
    <>
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold tracking-tight">Reset Password</h1>
        <p className="text-sm text-muted-foreground mt-2">Enter your new password below</p>
      </div>

      {token ? (
        <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); window.location.href = '/login'; }}>
          <div className="space-y-2">
            <label className="text-sm font-medium">New Password</label>
            <input type="password" required className="w-full flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm" placeholder="••••••••" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Confirm Password</label>
            <input type="password" required className="w-full flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm" placeholder="••••••••" />
          </div>
          <Button type="submit" className="w-full mt-6">Update Password</Button>
        </form>
      ) : (
        <div className="text-center text-destructive">Invalid or missing reset token.</div>
      )}
    </>
  );
}
