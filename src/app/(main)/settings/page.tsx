'use client';
import { Button } from '@/components/ui/button';

export default function SettingsPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-8">Account Settings</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-1 border-r pr-4 space-y-2">
          <div className="font-semibold text-primary cursor-pointer p-2 bg-muted/50 rounded-lg">Profile</div>
          <div className="text-muted-foreground hover:text-foreground cursor-pointer p-2 rounded-lg">Password</div>
          <div className="text-muted-foreground hover:text-foreground cursor-pointer p-2 rounded-lg">Notifications</div>
          <div className="text-destructive hover:bg-destructive/10 cursor-pointer p-2 rounded-lg">Danger Zone</div>
        </div>
        
        <div className="md:col-span-3 space-y-6">
          <div className="bg-card border rounded-xl p-6">
            <h2 className="text-xl font-bold mb-4">Profile Information</h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1 block">Display Name</label>
                <input type="text" className="w-full h-10 px-3 border rounded-md" defaultValue="John Doe" />
              </div>
              <div>
                <label className="text-sm font-medium mb-1 block">Bio</label>
                <textarea className="w-full p-3 border rounded-md" rows={3} defaultValue="Aspiring Engineer preparing for JEE."></textarea>
              </div>
              <Button>Save Changes</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
