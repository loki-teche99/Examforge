export default function HelpPage() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <h1 className="text-3xl font-bold mb-8">Help & FAQ</h1>
      <div className="space-y-6">
        <div className="bg-card border rounded-xl p-6">
          <h3 className="font-bold text-lg mb-2">How do I start a mock test?</h3>
          <p className="text-muted-foreground">Navigate to the Mock Tests section, select a test, and click "Start Test Now". Ensure you have a stable internet connection.</p>
        </div>
        <div className="bg-card border rounded-xl p-6">
          <h3 className="font-bold text-lg mb-2">How is the leaderboard calculated?</h3>
          <p className="text-muted-foreground">The leaderboard is based on your total XP, which you earn by completing tests, answering correctly, and maintaining daily streaks.</p>
        </div>
      </div>
    </div>
  );
}
