import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Users, Package, Calendar, Image, Percent, Box, ArrowUpRight
} from 'lucide-react';
import StatsGrid from './StatsGrid';
import RecentActivity from './RecentActivity';
import QuickActions from './QuickActions';
import axiosClient from '@/services/axiosClient';
import { useToast } from '@/hooks/use-toast';

interface AdminOverviewProps {
  stats: {
    totalVendors: number;
    pendingVendors: number;
    totalProducts: number;
    pendingProducts: number;
    totalBookings: number;
    todayBookings: number;
    totalUsers: number;
    activeUsers: number;
    totalLocations: number;
    categories: number;
    totalImages: number;
    storageUsed: string;
    activeDiscounts: number;
    totalPackages: number;
  };
  onCardClick?: (tabId: string) => void; // Add navigation prop
}

const AdminOverview = ({ stats, onCardClick }: AdminOverviewProps) => {
  const { toast } = useToast();
  const [apiStats, setApiStats] = useState(stats);

  // Fetch dashboard statistics from API
  useEffect(() => {
    const fetchDashboardStats = async () => {
      try {
        const response = await axiosClient.get('/admin/reports/', {
          params: {
            section: 'ALL'
          }
        });
        
        const data = response.data?.data || {};
        
        // Bind API data to existing stats structure
        setApiStats({
          totalVendors: data.totalVendors || stats.totalVendors,
          pendingVendors: data.inactiveVendors || stats.pendingVendors,
          totalProducts: data.totalProducts || stats.totalProducts,
          pendingProducts: data.pendingProducts || stats.pendingProducts,
          totalBookings: data.totalBookings || stats.totalBookings,
          todayBookings: data.completedBookings || stats.todayBookings,
          totalUsers: data.totalUsers || stats.totalUsers,
          activeUsers: data.activeUsers || stats.activeUsers,
          totalLocations: data.totalAreas || stats.totalLocations,
          categories: data.totalCites || stats.categories,
          totalImages: data.approvedProducts || stats.totalImages,
          storageUsed: stats.storageUsed,
          activeDiscounts: data.rejectedProducts || stats.activeDiscounts,
          totalPackages: data.suspendedVendors || stats.totalPackages,
        });
      } catch (error) {
        toast({
          title: 'Failed to fetch dashboard statistics',
          description: 'Showing cached data. Please try again later.',
          variant: 'destructive',
          duration: 3000,
        });
        setApiStats(stats);
      }
    };

    fetchDashboardStats();
  }, [toast, stats]);

  return (
    <div className="p-2 md:p-4 lg:p-4 space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Overview</h2>
      </div>
      
      {/* Pass both API stats and navigation handler to StatsGrid */}
      <StatsGrid 
        stats={{
          totalVendors: apiStats.totalVendors,
          totalProducts: apiStats.totalProducts,
          totalBookings: apiStats.totalBookings,
          totalImages: apiStats.totalUsers
        }}
        onCardClick={onCardClick} // Pass navigation handler
      />
      
     <div className="mt-6">
        <h3 className="text-lg font-semibold mb-2">Recent Activity</h3>
        <RecentActivity pageSize={10} showLoadMore={false} /> {/* Only show last 10 */}
      </div>
    </div>
  );
};

export default AdminOverview;
