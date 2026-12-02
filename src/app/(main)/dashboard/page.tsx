export default function DashboardPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8 tracking-tight">Welcome back, Student!</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="p-6 bg-card border rounded-xl shadow-sm">
          <div className="text-muted-foreground text-sm font-medium mb-2">Tests Completed</div>
          <div className="text-4xl font-bold">24</div>
        </div>
        <div className="p-6 bg-card border rounded-xl shadow-sm">
          <div className="text-muted-foreground text-sm font-medium mb-2">Average Accuracy</div>
          <div className="text-4xl font-bold text-green-600">68%</div>
        </div>
        <div className="p-6 bg-card border rounded-xl shadow-sm">
          <div className="text-muted-foreground text-sm font-medium mb-2">Current Level</div>
          <div className="text-4xl font-bold text-purple-600">Lvl 12</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="border rounded-xl p-6 bg-card">
          <h3 className="text-xl font-bold mb-4">Recent Activity</h3>
          <div className="space-y-4">
            <div className="p-4 bg-muted/30 rounded-lg text-sm">Completed JEE Mock Test 4 - Scored 180/300</div>
            <div className="p-4 bg-muted/30 rounded-lg text-sm">Earned badge: Weekend Warrior</div>
          </div>
        </div>
        <div className="border rounded-xl p-6 bg-card">
          <h3 className="text-xl font-bold mb-4">Recommended for You</h3>
          <div className="space-y-4">
            <div className="p-4 border border-primary/20 bg-primary/5 rounded-lg text-sm font-medium text-primary cursor-pointer hover:bg-primary/10">
              Practice weak topics in Physics &rarr;
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
