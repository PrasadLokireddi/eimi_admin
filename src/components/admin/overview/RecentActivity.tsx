import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useEffect, useState, useCallback } from 'react';
import { toast } from '@/components/ui/use-toast';
import axiosClient from '@/services/axiosClient';

export interface Notification {
  id: string;
  targetId: string;
  targetType: string;
  title: string;
  description: string;
  imageUrl: string | null;
  type: string;
  metadata: any;
  createdTimeStamp: string;
  updatedTimeStamp: string;
  read: boolean;
}

interface RecentActivityProps {
  activities?: Notification[]; // If provided, use these instead of fetching
  pageSize?: number;           // Items per page
  showLoadMore?: boolean;      // Show Load More button
  title?: string;              // Card title
  searchTerm?: string;         // Filter by search
  filterType?: string;         // Filter by type: VENDOR, USER, ADMIN
}

interface NotificationResponse {
  data: {
    total: number;
    data: Notification[];
  };
}

const RecentActivity = ({
  activities: propActivities,
  pageSize = 10,
  showLoadMore = true,
  title = 'Recent Activity',
  searchTerm = '',
  filterType = ''
}: RecentActivityProps) => {
  const [activities, setActivities] = useState<Notification[]>(propActivities || []);
  const [loading, setLoading] = useState(!propActivities);
  const [loadingMore, setLoadingMore] = useState(false);
  const [total, setTotal] = useState(propActivities?.length || 0);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // Fetch notifications if no propActivities
  const fetchNotifications = useCallback(async (page = 1, append = false) => {
    if (propActivities) return;

    try {
      if (page === 1) setLoading(true);
      else setLoadingMore(true);

      const response = await axiosClient.put('notification/all', {
        page,
        size: pageSize,
        searchText: searchTerm,
        targetType: 'ADMIN',
        ...(filterType && filterType !== 'ALL' ? { type: filterType } : {})
      });

      const data: NotificationResponse = response.data;
      const newNotifications = data.data.data || [];
      const totalCount = data.data.total || 0;

      if (append) {
        setActivities(prev => {
          const existingIds = new Set(prev.map(n => n.id));
          const uniqueNotifications = newNotifications.filter(n => !existingIds.has(n.id));
          const updated = [...prev, ...uniqueNotifications];
          setHasMore(updated.length < totalCount);
          return updated;
        });
      } else {
        setActivities(newNotifications);
        setHasMore(newNotifications.length < totalCount);
      }

      setTotal(totalCount);
      setCurrentPage(page);
    } catch (err) {
      console.error(err);
      toast({
        title: 'Failed to fetch notifications',
        description: 'Please try again later.',
        variant: 'destructive',
        duration: 3000
      });
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [propActivities, pageSize, searchTerm, filterType, toast]);

  useEffect(() => {
    if (!propActivities) fetchNotifications(1);
  }, [propActivities, fetchNotifications, searchTerm, filterType]);

  const handleLoadMore = () => {
    if (loadingMore || !hasMore) return;
    fetchNotifications(currentPage + 1, true);
  };

  const handleRefresh = () => {
    if (propActivities) return;
    fetchNotifications(1, false);
  };

  const getActivityColor = (type: string) => {
    switch (type.toUpperCase()) {
      case 'BOOKING': return 'blue';
      case 'VENDOR': return 'green';
      case 'PRODUCT': return 'purple';
      case 'DISCOUNT': return 'orange';
      case 'PAYMENT': return 'yellow';
      case 'SYSTEM': return 'gray';
      default: return 'slate';
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type.toUpperCase()) {
      case 'BOOKING': return '📅';
      case 'VENDOR': return '🏢';
      case 'PRODUCT': return '📦';
      case 'DISCOUNT': return '🏷️';
      case 'PAYMENT': return '💳';
      case 'SYSTEM': return '⚙️';
      default: return '🔔';
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    const diffInDays = Math.floor(diffInMinutes / 1440);
    if (diffInDays < 7) return `${diffInDays}d ago`;
    return date.toLocaleDateString();
  };

  // Apply client-side search/filter if propActivities is provided
  const filteredActivities = propActivities
    ? activities.filter(a => 
        (!searchTerm || a.title.toLowerCase().includes(searchTerm.toLowerCase()) || a.description.toLowerCase().includes(searchTerm.toLowerCase()))
        && (!filterType || a.type.toUpperCase() === filterType.toUpperCase())
      )
    : activities;

  return (
    <Card className="w-full max-w-full flex flex-col">
      <CardContent className="flex-1 overflow-auto p-4">
        {loading ? (
          <p>Loading...</p>
        ) : filteredActivities.length > 0 ? (
          filteredActivities.map(a => (
            <div key={a.id} className={`flex items-start gap-3 p-2 rounded-lg ${!a.read ? 'bg-muted/50' : 'bg-muted/30'} mb-2`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center bg-${getActivityColor(a.type)}-100`}>
                {getActivityIcon(a.type)}
              </div>
              <div className="flex-1">
                <p className={`font-medium ${!a.read ? 'font-semibold' : ''}`}>{a.title}</p>
                <p className="text-sm text-muted-foreground line-clamp-2">{a.description}</p>
                <div className="text-xs text-muted-foreground mt-1">{formatTime(a.createdTimeStamp)}</div>
              </div>
            </div>
          ))
        ) : (
          <p className="text-center text-muted-foreground">No recent activity</p>
        )}
      </CardContent>

      {showLoadMore && hasMore && !propActivities && (
        <div className="p-4 border-t">
          <button
            onClick={handleLoadMore}
            disabled={loadingMore}
            className="w-full text-blue-600 border rounded-lg py-2 hover:bg-blue-50 disabled:opacity-50"
          >
            {loadingMore ? 'Loading...' : `Load More (${total - activities.length} remaining)`}
          </button>
        </div>
      )}
    </Card>
  );
};

export default RecentActivity;
