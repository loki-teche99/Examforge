import Link from 'next/link';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col justify-center items-center p-4 bg-muted/40">
      <div className="w-full max-w-md">
        <div className="flex justify-center mb-8">
          <Link href="/" className="text-3xl font-bold text-primary tracking-tight">
            ExamForge
          </Link>
        </div>
        <div className="bg-card text-card-foreground shadow-sm rounded-xl border p-6 sm:p-8">
          {children}
        </div>
      </div>
    </div>
  );
}
