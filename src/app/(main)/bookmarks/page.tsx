import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function BookmarksPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-6">Bookmarks</h1>
      
      <Tabs defaultValue="questions">
        <TabsList className="mb-6">
          <TabsTrigger value="questions">Questions</TabsTrigger>
          <TabsTrigger value="tests">Tests</TabsTrigger>
          <TabsTrigger value="topics">Topics</TabsTrigger>
        </TabsList>
        <TabsContent value="questions" className="space-y-4">
          <div className="border rounded-xl p-6 bg-card">
            <div className="text-sm text-muted-foreground mb-2">Physics &gt; Kinematics</div>
            <div className="font-medium mb-4">A car accelerates uniformly from rest to a speed of 20 m/s in 10 seconds. What is the acceleration?</div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-semibold text-green-600">Ans: 2 m/s²</span>
              <button className="text-destructive text-sm font-medium hover:underline">Remove Bookmark</button>
            </div>
          </div>
        </TabsContent>
        <TabsContent value="tests">
          <p className="text-muted-foreground">No bookmarked tests yet.</p>
        </TabsContent>
        <TabsContent value="topics">
          <p className="text-muted-foreground">No bookmarked topics yet.</p>
        </TabsContent>
      </Tabs>
    </div>
  );
}
