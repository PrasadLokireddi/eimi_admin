import { Card } from '@/components/ui/card';
import { Users, Package, Calendar, Image, ArrowUpRight } from 'lucide-react';

interface StatsGridProps {
  stats: {
    totalVendors: number;
    totalProducts: number;
    totalBookings: number;
    totalImages: number;
  };
  onCardClick?: (tabId: string) => void; // Add navigation handler prop
}

const StatsGrid = ({ stats, onCardClick }: StatsGridProps) => {
  // Define card configurations with navigation mappings
  const cardConfigs = [
    {
      id: 'vendors',
      value: stats.totalVendors,
      label: 'Sellers',
      icon: Users,
      bgColor: 'bg-blue-100',
      iconColor: 'text-blue-600',
      hoverColor: 'hover:bg-blue-50',
      borderColor: 'hover:border-l-blue-500'
    },
    {
      id: 'products',
      value: stats.totalProducts,
      label: 'Products',
      icon: Package,
      bgColor: 'bg-green-100',
      iconColor: 'text-green-600',
      hoverColor: 'hover:bg-green-50',
      borderColor: 'hover:border-l-green-500'
    },
    {
      id: 'bookings',
      value: stats.totalBookings,
      label: 'Bookings',
      icon: Calendar,
      bgColor: 'bg-orange-100',
      iconColor: 'text-orange-600',
      hoverColor: 'hover:bg-orange-50',
      borderColor: 'hover:border-l-orange-500'
    },
    {
      id: 'users',
      value: stats.totalImages,
      label: 'Users',
      icon: Image,
      bgColor: 'bg-purple-100',
      iconColor: 'text-purple-600',
      hoverColor: 'hover:bg-purple-50',
      borderColor: 'hover:border-l-purple-500'
    }
  ];

  const handleCardClick = (cardId: string) => {
    if (onCardClick) {
      onCardClick(cardId);
    }
  };

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cardConfigs.map((config) => {
        const Icon = config.icon;
        const isClickable = !!onCardClick;
        
        return (
          <Card
            key={config.id}
            className={`
              p-4 transition-all duration-200 border-l-4 border-l-transparent
              ${isClickable ? 'cursor-pointer hover:shadow-lg hover:scale-105' : ''} 
              ${config.hoverColor} ${config.borderColor}
            `}
            onClick={() => isClickable && handleCardClick(config.id)}
          >
            <div className="flex items-center gap-3">
              <div className={`p-2 ${config.bgColor} rounded-lg transition-transform duration-200 ${isClickable ? 'group-hover:scale-110' : ''}`}>
                <Icon className={`h-5 w-5 ${config.iconColor}`} />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-bold">{config.value.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">{config.label}</p>
                  </div>
                  {isClickable && (
                    <ArrowUpRight className="h-4 w-4 text-gray-400 group-hover:text-gray-600 transition-colors" />
                  )}
                </div>
                {/* {isClickable && (
                  <div className="mt-2 pt-2 border-t border-gray-100">
                    <p className="text-xs text-blue-600 font-medium">Click to manage →</p>
                  </div>
                )} */}
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
};

export default StatsGrid;
