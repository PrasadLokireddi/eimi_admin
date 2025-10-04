import { useState } from 'react';
import { 
  Users, Package, Calendar, MapPin, Grid3X3, BarChart3, 
  Image, Percent, Box, LogOut, User as UserIcon,Bell
} from 'lucide-react';
import CategoryManagement from '@/components/admin/CategoryManagement';
import VendorManagement from '@/components/admin/VendorManagement';
import ProductManagement from '@/components/admin/ProductManagement';
import BookingManagement from '@/components/admin/BookingManagement';
import UserManagement from '@/components/admin/UserManagement';
import LocationManagement from '@/components/admin/LocationManagement';
import ImageManagement from '@/components/admin/ImageManagement';
import DiscountManagement from '@/components/admin/DiscountManagement';
import PackageManagement from '@/components/admin/PackageManagement';
import AdminHeader from '@/components/admin/layout/AdminHeader';
import AdminSidebar from '@/components/admin/layout/AdminSidebar';
import AdminOverview from '@/components/admin/overview/AdminOverview';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import NotificationManagement from '@/components/admin/NotificationManagement';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  // const { logout, user } = useAuth(); // Assuming user is available from auth context

  const stats = {
    totalVendors: 0,
    pendingVendors: 0,
    totalProducts: 0,
    pendingProducts: 0,
    totalBookings: 0,
    todayBookings: 0,
    totalUsers: 0,
    activeUsers: 0,
    totalLocations: 0,
    categories: 0,
    totalImages: 0,
    storageUsed: '0',
    activeDiscounts: 0,
    totalPackages: 0
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'locations', label: 'Locations', icon: MapPin },
    { id: 'categories', label: 'Categories', icon: Grid3X3 },
    { id: 'vendors', label: 'Sellers', icon: Users },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'bookings', label: 'Bookings', icon: Calendar },
    { id: 'notifications', label: 'Notifications', icon: Bell },
  ];

  const handleCardNavigation = (tabId: string) => {
    setActiveTab(tabId);
    setSidebarOpen(false);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <AdminOverview 
            stats={stats} 
            onCardClick={handleCardNavigation}
          />
        );
      case 'categories':
        return <CategoryManagement />;
      case 'vendors':
        return <VendorManagement />;
      case 'products':
        return <ProductManagement />;
      case 'bookings':
        return <BookingManagement />;
      case 'users':
        return <UserManagement />;
      case 'locations':
        return <LocationManagement />;
      case 'images':
        return <ImageManagement />;
      case 'discounts':
        return <DiscountManagement />;
      case 'packages':
        return <PackageManagement />;
      case 'notifications':                  
      return <NotificationManagement />;
      default:
        return (
          <AdminOverview 
            stats={stats} 
            onCardClick={handleCardNavigation}
          />
        );
    }
  };

  const handleLogout = () => {
    // logout();
  };

  // Get current nav item for breadcrumb
  const currentNavItem = navItems.find(item => item.id === activeTab);

  return (
    <div className="min-h-screen bg-background flex">
      {/* Mobile Header */}
      <div className="fixed top-0 left-0 right-0 z-50 lg:hidden">
        <AdminHeader 
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          onLogout={handleLogout}
        />
      </div>

      {/* Sidebar */}
      <AdminSidebar 
        navItems={navItems}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        onLogout={handleLogout}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:ml-0 overflow-auto">
 

        {/* Scrollable Content Area */}
        <div className="flex-1 flex flex-col lg:ml-0 overflow-auto pt-[4rem] sm:pt-[5rem] lg:pt-0 px-0 sm:px-4 lg:px-6">
          {renderContent()}
        </div>

    
      </div>
    </div>
  );
};

export default AdminDashboard;
