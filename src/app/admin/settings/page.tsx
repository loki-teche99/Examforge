import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Settings</h2>
        <p className="text-muted-foreground">Manage platform configuration and preferences</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Platform Details</CardTitle>
            <CardDescription>Basic information about your platform</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none">Platform Name</label>
              <input className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" defaultValue="ExamForge" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none">Tagline</label>
              <input className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" defaultValue="Production-ready exam preparation platform" />
            </div>
            <Button>Save Changes</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Default Test Settings</CardTitle>
            <CardDescription>Default values for new mock tests</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none">Default Passing Percentage</label>
              <input type="number" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" defaultValue="40" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none">Default Negative Marking</label>
              <input type="number" className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" defaultValue="0.25" step="0.01" />
            </div>
            <Button>Save Settings</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>System Information</CardTitle>
            <CardDescription>Read-only system metrics</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between py-2 border-b">
              <span className="text-sm font-medium">Database Connection</span>
              <span className="text-sm text-green-600">Connected</span>
            </div>
            <div className="flex justify-between py-2 border-b">
              <span className="text-sm font-medium">Node Version</span>
              <span className="text-sm text-muted-foreground">{process.version}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-sm font-medium">Environment</span>
              <span className="text-sm text-muted-foreground">{process.env.NODE_ENV}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
