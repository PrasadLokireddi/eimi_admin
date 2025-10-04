import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter } from "lucide-react";
import RecentActivity from "@/components/admin/overview/RecentActivity";

const NotificationManagement = () => {
  // Static stats data
  const stats = {
    totalAdmins: 3,
  };

  const [searchText, setSearchText] = useState("");
  const [filterType, setFilterType] = useState("ALL"); // NotificationType filter

  // List of Notification Types
  const notificationTypes = ["ALL", "SYSTEM","PRODUCT", "BOOKING", "OFFER",  "PROMOTION", "SECURITY", "OTHER"];

  return (
    <div className="p-4 space-y-6 min-h-screen bg-background">
      
      {/* Header Row with Search & Filter */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <h2 className="text-2xl font-bold">Admin Notifications</h2>

        <div className="flex flex-row gap-4 w-full md:w-auto">
          {/* Search Input */}
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search notifications..."
              className="pl-10 w-full"
              value={searchText}
              onChange={e => setSearchText(e.target.value)}
            />
          </div>

          {/* Notification Type Filter */}
          <Select value={filterType} onValueChange={val => setFilterType(val)}>
            <SelectTrigger className="w-full sm:w-48">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue placeholder="All Types" />
            </SelectTrigger>
            <SelectContent>
              {notificationTypes.map(type => (
                <SelectItem key={type} value={type}>{type}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Recent Activity */}
      <RecentActivity
        pageSize={10}
        showLoadMore={true}
        searchTerm={searchText}
        filterType={filterType === "ALL" ? "" : filterType} // send empty if ALL
      />
    </div>
  );
};

export default NotificationManagement;
