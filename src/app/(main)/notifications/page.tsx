import { Button } from '@/components/ui/button';

export default function NotificationsPage() {
  const notifications = [
    { id: 1, title: 'New Mock Test Available', message: 'JEE Main Full Test 5 is now live.', time: '2 hours ago', read: false },
    { id: 2, title: 'Daily Challenge Completed', message: 'You earned 50 XP for completing today\'s challenge.', time: '1 day ago', read: true },
  ];

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Notifications</h1>
        <Button variant="outline" size="sm">Mark all as read</Button>
      </div>

      <div className="space-y-4">
        {notifications.map(n => (
          <div key={n.id} className={`p-4 border rounded-xl ${n.read ? 'bg-card' : 'bg-primary/5 border-primary/20'}`}>
            <div className="flex justify-between items-start">
              <div>
                <h3 className={`font-semibold ${n.read ? '' : 'text-primary'}`}>{n.title}</h3>
                <p className="text-sm text-muted-foreground mt-1">{n.message}</p>
                <span className="text-xs text-muted-foreground mt-2 block">{n.time}</span>
              </div>
              {!n.read && <div className="w-2 h-2 bg-primary rounded-full mt-2"></div>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
