export default function ProfilePage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <div className="flex flex-col md:flex-row gap-8">
        <div className="w-full md:w-1/3">
          <div className="bg-card border rounded-xl p-6 text-center shadow-sm">
            <div className="w-24 h-24 rounded-full bg-muted mx-auto mb-4 flex items-center justify-center text-3xl font-bold text-primary">JD</div>
            <h2 className="text-2xl font-bold">John Doe</h2>
            <p className="text-muted-foreground text-sm mb-4">Aspiring Engineer</p>
            <div className="inline-block bg-purple-100 text-purple-800 font-bold px-3 py-1 rounded-full text-sm mb-6">
              Level 12
            </div>
            <div className="text-left mb-2 text-sm font-medium">XP Progress</div>
            <div className="w-full bg-muted rounded-full h-2">
              <div className="bg-purple-600 h-2 rounded-full" style={{ width: '75%' }}></div>
            </div>
          </div>
        </div>
        <div className="w-full md:w-2/3 space-y-6">
          <div className="bg-card border rounded-xl p-6 shadow-sm">
            <h3 className="text-xl font-bold mb-4">Achievements</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="p-4 bg-muted/50 rounded-lg text-center">
                <div className="text-3xl mb-2">🔥</div>
                <div className="font-semibold text-sm">7 Day Streak</div>
              </div>
              <div className="p-4 bg-muted/50 rounded-lg text-center">
                <div className="text-3xl mb-2">🎯</div>
                <div className="font-semibold text-sm">Sharpshooter</div>
              </div>
            </div>
          </div>
          <div className="bg-card border rounded-xl p-6 shadow-sm">
            <h3 className="text-xl font-bold mb-4">Recent Tests</h3>
            <div className="space-y-4 text-sm">
              <div className="flex justify-between items-center p-3 border-b">
                <span>JEE Mock Test 4</span>
                <span className="font-bold text-green-600">180/300</span>
              </div>
              <div className="flex justify-between items-center p-3">
                <span>Physics Unit Test</span>
                <span className="font-bold text-green-600">45/50</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
