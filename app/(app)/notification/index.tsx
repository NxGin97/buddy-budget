import { useBudget } from '@/src/context/BudgetContext';
import { Card, CardContent } from '@/src/components/ui/card';
import { Button } from '@/src/components/ui/button';
import { Bell, AlertTriangle, Receipt, CheckCheck } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export default function NotificationsPage() {
const { notifications, markNotificationAsRead, clearAllNotifications } = useBudget();

const unreadCount = notifications.filter(n => !n.read).length;

return (
    <div className="space-y-4 pb-4">
    {/* Header */}
    <div className="flex items-center justify-between">
        <div>
        <h2 className="text-xl font-semibold">Notifications</h2>
        <p className="text-sm text-muted-foreground">
            {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up!'}
        </p>
        </div>
        {unreadCount > 0 && (
        <Button
            onClick={async () => await clearAllNotifications()}
            variant="outline"
            size="sm"
            className="h-9"
        >
            <CheckCheck className="h-4 w-4 mr-1" />
            Mark all read
        </Button>
        )}
    </div>

    {/* Notifications List */}
    <div className="space-y-2">
        {notifications.length > 0 ? (
        notifications.map((notification) => {
            const Icon = notification.type === 'expense' ? Receipt : AlertTriangle;
            const iconColor = notification.type === 'expense' 
            ? 'text-primary' 
            : 'text-destructive';
            const bgColor = notification.type === 'expense'
            ? 'bg-primary/10'
            : 'bg-destructive/10';

            return (
            <Card
                key={notification.id}
                className={`border-2 transition-all ${
                notification.read 
                    ? 'border-border bg-muted/30' 
                    : 'border-primary/30 bg-white'
                }`}
            >
                <CardContent className="p-4">
                <div className="flex items-start gap-3">
                    <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${bgColor}`}
                    >
                    <Icon className={`h-5 w-5 ${iconColor}`} />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                    <p className={`text-sm ${notification.read ? 'text-muted-foreground' : 'font-medium'}`}>
                        {notification.message}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                        {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true })}
                    </p>
                    </div>

                    {!notification.read && (
                    <button
                        onClick={async () => await markNotificationAsRead(notification.id)}
                        className="flex-shrink-0 text-primary hover:underline text-sm"
                    >
                        Mark read
                    </button>
                    )}
                </div>
                </CardContent>
            </Card>
            );
        })
        ) : (
        <Card className="border-2 border-dashed">
            <CardContent className="py-16 text-center">
            <div className="w-16 h-16 rounded-full bg-secondary mx-auto mb-4 flex items-center justify-center">
                <Bell className="h-8 w-8 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground font-medium">No notifications</p>
            <p className="text-sm text-muted-foreground mt-1">
                You're all caught up!
            </p>
            </CardContent>
        </Card>
        )}
    </div>
    </div>
);
}
