export default function TestLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-background text-foreground">
      {/* Test interface is completely fullscreen without normal site headers/footers */}
      {children}
    </div>
  );
}
