import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from '@/components/ui/table';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle
} from '@/components/ui/dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select';
import { Avatar } from '@/components/ui/avatar';
import { ArrowLeft, ArrowRight, FolderX } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import axiosClient from '@/services/axiosClient';
import { Check, X, Eye, UserCheck, UserX, Search, Filter } from 'lucide-react';

// Interface for dashboard statistics
interface DashboardStats {
  totalVendors: number;
  activeVendors: number;
  inactiveVendors: number;
  suspendedVendors: number;
  totalProducts: number;
  approvedProducts: number;
  rejectedProducts: number;
  pendingProducts: number;
}

const VendorManagement = () => {
  const { toast } = useToast();
  const [vendors, setVendors] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [pageNo, setPageNo] = useState<number>(1);
  const [pageSize] = useState<number>(10);
  const [totalVendors, setTotalVendors] = useState<number>(0);
  
  // Dashboard statistics state
  const [dashboardStats, setDashboardStats] = useState<DashboardStats>({
    totalVendors: 0,
    activeVendors: 0,
    inactiveVendors: 0,
    suspendedVendors: 0,
    totalProducts: 0,
    approvedProducts: 0,
    rejectedProducts: 0,
    pendingProducts: 0,
  });
  const [statsLoading, setStatsLoading] = useState<boolean>(false);

  const [selectedVendor, setSelectedVendor] = useState<any>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchText, setSearchText] = useState('');
  
  const [vendorStats, setVendorStats] = useState<{
  totalProducts: number;
  approvedProducts: number;
  rejectedProducts: number;
  pendingProducts: number;
}>({
  totalProducts: 0,
  approvedProducts: 0,
  rejectedProducts: 0,
  pendingProducts: 0,
});
const [vendorStatsLoading, setVendorStatsLoading] = useState(false);

const [confirmationOpen, setConfirmationOpen] = useState(false);
const [confirmationAction, setConfirmationAction] = useState<'SUSPEND' | 'ACTIVATE' | 'INACTIVE' | null>(null);
const [confirmationVendor, setConfirmationVendor] = useState<any>(null);


  // Fetch dashboard statistics
 const fetchDashboardStats = async () => {
  setStatsLoading(true);
  try {
    const response = await axiosClient.get('/admin/reports/', {
      params: { section: 'VENDORS' }
    });

    const data = response.data?.data || {};
    setDashboardStats({
      totalVendors: data.totalVendors || 0,
      activeVendors: data.activeVendors || 0,
      inactiveVendors: data.inactiveVendors || 0,
      suspendedVendors: data.suspendedVendors || 0,
      totalProducts: data.totalProducts || 0,
      approvedProducts: data.approvedProducts || 0,
      rejectedProducts: data.rejectedProducts || 0,
      pendingProducts: data.pendingProducts || 0,
    });
  } catch (error) {
    toast({
      title: 'Failed to fetch dashboard statistics',
      description: 'Please try again later.',
      variant: 'destructive',
      duration: 3000,
    });
  } finally {
    setStatsLoading(false);
  }
};

// Then call it in useEffect
useEffect(() => {
  fetchDashboardStats();
}, [toast]);

  const fetchVendors = async () => {
  setIsLoading(true);
  try {
    const requestBody = {
      searchText,
      status: filterStatus === 'all' ? null : filterStatus,
      page: pageNo,
      size: pageSize,
    };

    const response = await axiosClient.put('vendor/all', requestBody);
    const data = response.data?.data || {};
    setVendors(data.data || []);
    setTotalVendors(data.total || 0);
  } catch (error) {
    toast({
      title: 'Failed to fetch vendors',
      description: 'Please try again later.',
      variant: 'destructive',
      duration: 3000,
    });
  } finally {
    setIsLoading(false);
  }
};



  useEffect(() => {
  fetchVendors();
}, [toast, pageNo, pageSize, filterStatus, searchText]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'APPROVED': return 'bg-green-100 text-green-800 hover:bg-green-100 hover:text-green-800';
      case 'PENDING': return 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100 hover:text-yellow-800';
      case 'REJECTED': return 'bg-red-100 text-red-800 hover:bg-red-100 hover:text-red-800';
      case 'DISABLED': return 'bg-gray-100 text-gray-800 hover:bg-gray-100 hover:text-gray-800';
      default: return 'bg-gray-100 text-gray-800 hover:bg-gray-100 hover:text-gray-800';
    }
  };

  const handleViewDetails = (vendor: any) => {
    setSelectedVendor(vendor);
    setIsDetailsOpen(true);
  };

  // Function to open confirmation dialog
const openConfirmation = (vendor: any, action: 'SUSPEND' | 'ACTIVATE' | 'INACTIVE') => {
  setConfirmationVendor(vendor);
  setConfirmationAction(action);
  setConfirmationOpen(true);
};

// Function to update vendor status
const updateVendorStatus = async (vendorId: string, status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED') => {
  try {
    await axiosClient.put('/vendor/status', null, { params: { id: vendorId, status } });
    toast({
      title: `Vendor ${status === 'ACTIVE' ? 'Activated' : status === 'SUSPENDED' ? 'Suspended' : 'Set Inactive'}`,
      description: `Vendor status has been updated to ${status}.`,
      duration: 3000,
    });
    // Refresh vendor list and dashboard
    fetchVendors();
    fetchDashboardStats();
  } catch (error) {
    toast({
      title: 'Failed to update vendor status',
      description: 'Please try again.',
      variant: 'destructive',
      duration: 3000,
    });
  }
};

  const statusCounts = vendors.reduce((acc, v) => {
    acc[v.status] = (acc[v.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const totalPages = Math.max(1, Math.ceil(totalVendors / pageSize));

// Function to record vendor view and fetch stats
const recordVendorView = async (vendorId: string) => {
  setVendorStatsLoading(true);
  try {
     const response = await axiosClient.get('vendor/reports', {
          params: {
            id: vendorId
          }
        });

    const data = response.data?.data || {};
    setVendorStats({
      totalProducts: data.totalProducts || 0,
      approvedProducts: data.approvedProducts || 0,
      rejectedProducts: data.rejectedProducts || 0,
      pendingProducts: data.pendingProducts || 0,
    });
  } catch (error) {
    console.error('Failed to record vendor view:', error);
    setVendorStats({
      totalProducts: 0,
      approvedProducts: 0,
      rejectedProducts: 0,
      pendingProducts: 0,
    });
  } finally {
    setVendorStatsLoading(false);
  }
};
useEffect(() => {
  if (isDetailsOpen && selectedVendor?.id) {
    recordVendorView(selectedVendor.id);
  }
}, [isDetailsOpen, selectedVendor]);

  const handleApprove = (vendorId: number) => {
    toast({
      title: "Vendor Approved",
      description: "Vendor has been successfully approved and can now list products.",
    });
  };

  const handleReject = (vendorId: number) => {
    toast({
      title: "Vendor Rejected",
      description: "Vendor application has been rejected.",
    });
  };


  const renderPagination = () => {
    const pages = [];
    const maxVisible = 3;
    let start = Math.max(1, pageNo - 1);
    let end = Math.min(totalPages, start + maxVisible - 1);

    if (end - start < maxVisible - 1) start = Math.max(1, end - maxVisible + 1);

    pages.push(
      <button key="prev" onClick={() => setPageNo(pageNo - 1)} disabled={pageNo === 1}
        className={`text-muted-foreground flex items-center gap-1 ${pageNo === 1 ? 'opacity-50 cursor-not-allowed' : ''}`}>
        <ArrowLeft className="inline" /> Previous
      </button>
    );

    if (start > 1) {
      pages.push(<span key="start">1</span>);
      if (start > 2) pages.push(<span key="dots1">...</span>);
    }

    for (let i = start; i <= end; i++) {
      pages.push(
        <button key={i} onClick={() => setPageNo(i)}
          className={`px-3 py-1 rounded ${i === pageNo ? 'bg-gray-200 font-semibold' : 'text-muted-foreground'}`}>
          {i}
        </button>
      );
    }

    if (end < totalPages) {
      if (end < totalPages - 1) pages.push(<span key="dots2">...</span>);
      pages.push(<span key="end">{totalPages}</span>);
    }

    pages.push(
      <button key="next" onClick={() => setPageNo(pageNo + 1)} disabled={pageNo === totalPages}
        className={`text-muted-foreground flex items-center gap-1 ${pageNo === totalPages ? 'opacity-50 cursor-not-allowed' : ''}`}>
        Next <ArrowRight className="inline" />
      </button>
    );

    return (
      <div className="flex justify-between items-center px-4 pt-6 pb-6">
        <div className="flex gap-2 items-center text-sm">{pages}</div>
        <div className="text-sm text-muted-foreground">
          Showing {(pageNo - 1) * pageSize + 1} - {Math.min(pageNo * pageSize, totalVendors)} of {totalVendors}
        </div>
      </div>
    );
  };

  return (
    <div className="p-2 md:p-4 lg:p-4 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <h2 className="text-2xl font-bold">Seller Management</h2>
        <div className="flex flex-row sm:flex-row gap-4 w-full md:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search Sellers..."
              className="pl-10 w-full"
              value={searchText}
              onChange={e => {
                setSearchText(e.target.value);
                setPageNo(1);
              }}
            />
          </div>
          <Select value={filterStatus} onValueChange={val => { setFilterStatus(val); setPageNo(1); }}>
            <SelectTrigger className="w-full sm:w-40">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="ACTIVE">Active</SelectItem>
              <SelectItem value="INACTIVE">Inactive</SelectItem>
              <SelectItem value="SUSPENDED">Suspended</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Dashboard Statistics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="px-2 py-3 flex flex-col items-center text-center">
            {statsLoading ? (
              <div className="animate-pulse">
                <div className="h-8 bg-gray-200 rounded w-16 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-24"></div>
              </div>
            ) : (
              <>
                <div className="text-2xl font-bold text-blue-600">{dashboardStats.totalVendors}</div>
                <p className="text-sm text-muted-foreground">Total Vendors</p>
              </>
            )}
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="px-2 py-3 flex flex-col items-center text-center">
            {statsLoading ? (
              <div className="animate-pulse">
                <div className="h-8 bg-gray-200 rounded w-16 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-24"></div>
              </div>
            ) : (
              <>
                <div className="text-2xl font-bold text-green-600">{dashboardStats.activeVendors}</div>
                <p className="text-sm text-muted-foreground">Active Vendors</p>
              </>
            )}
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="px-2 py-3 flex flex-col items-center text-center">
            {statsLoading ? (
              <div className="animate-pulse">
                <div className="h-8 bg-gray-200 rounded w-16 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-24"></div>
              </div>
            ) : (
              <>
                <div className="text-2xl font-bold text-gray-600">{dashboardStats.inactiveVendors}</div>
                <p className="text-sm text-muted-foreground">Inactive Vendors</p>
              </>
            )}
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="px-2 py-3 flex flex-col items-center text-center">
            {statsLoading ? (
              <div className="animate-pulse">
                <div className="h-8 bg-gray-200 rounded w-16 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-24"></div>
              </div>
            ) : (
              <>
                <div className="text-2xl font-bold text-red-600">{dashboardStats.suspendedVendors}</div>
                <p className="text-sm text-muted-foreground">Suspended Vendors</p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Table or Empty */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto max-h-[calc(100vh-310px)] overflow-y-auto">
            {/* <div className="max-h-[calc(100vh-310px)] overflow-y-auto"> */}
              {!isLoading && vendors.length === 0? (
                 <div className="flex flex-col items-center justify-center py-24 text-center text-muted-foreground">
                  <FolderX className="h-16 w-16 mb-4 text-gray-400" />
                  <p className="text-lg font-medium">No vendors found</p>
                  <p className="text-sm">Try changing filters or search keywords</p>
                </div>
              ) : (
                <Table className="table-auto text-sm">
                  <TableHeader className="bg-gray-50 sticky top-0 z-10">
                    <TableRow>
                      <TableHead>Seller</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Business</TableHead>
                      <TableHead>Products</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Joined</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading
                      ? Array.from({ length: 5 }).map((_, i) => (
                        <TableRow key={i} className="animate-pulse">
                          {Array.from({ length: 7 }).map((_, j) => (
                            <TableCell key={j}>
                              <div className="h-4 bg-muted rounded w-full" />
                            </TableCell>
                          ))}
                        </TableRow>
                      )):vendors.map(vendor => (
                      <TableRow key={vendor.id}>
                        <TableCell>{vendor.contactDetails?.name || 'N/A'}</TableCell>
                        <TableCell>{vendor.contactDetails?.email || 'N/A'}</TableCell>
                        <TableCell>{vendor.businessName || 'N/A'}</TableCell>
                        <TableCell>{vendor.totalProducts || 0}</TableCell>
                        <TableCell>
                          <Badge className={`${getStatusColor(vendor.status)} pointer-events-none`}>
                            {vendor.status}
                          </Badge>
                        </TableCell>
                        <TableCell>{vendor.createdTimeStamp?.split('T')[0]}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            {/* View Details */}
                            <Button
                              variant="ghost"
                              size="sm"
                              className="p-2 rounded-full hover:bg-blue-100"
                              onClick={() => handleViewDetails(vendor)}
                            >
                              <Eye className="h-5 w-5 text-blue-600" />
                            </Button>

                            {/* Toggle Active / Inactive / Suspend */}
                            {vendor.status === 'INACTIVE' ? (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="p-2 rounded-full hover:bg-green-100"
                                onClick={() => openConfirmation(vendor, 'ACTIVATE')}
                              >
                                <UserCheck className="h-5 w-5 text-green-600" />
                              </Button>
                            ) : vendor.status === 'ACTIVE' ? (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="p-2 rounded-full hover:bg-red-100"
                                onClick={() => openConfirmation(vendor, 'INACTIVE')}
                              >
                                <UserX className="h-5 w-5 text-red-600" />
                              </Button>
                            ) : (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="p-2 rounded-full hover:bg-red-100"
                                onClick={() => openConfirmation(vendor, 'ACTIVATE')}
                              >
                                <UserCheck className="h-5 w-5 text-green-600" />
                              </Button>
                            )}
                          </div>
                        </TableCell>

                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            {/* </div> */}
          </div>
          {renderPagination()}
        </CardContent>
      </Card>

      {/* Details Dialog */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Vendor Details</DialogTitle>
          </DialogHeader>
          {selectedVendor && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium mb-2">Basic Information</h4>
                  <div className="space-y-2 text-sm">
                    <div><span className="font-medium">Name:</span> {selectedVendor.contactDetails?.name || 'N/A'}</div>
                    <div><span className="font-medium">Email:</span> {selectedVendor.contactDetails?.email || 'N/A'}</div>
                    <div><span className="font-medium">Phone:</span> {selectedVendor.contactDetails?.mobile || 'N/A'}</div>
                    <div><span className="font-medium">Location:</span> {selectedVendor.contactDetails?.location || 'N/A'}</div>
                  </div>
                </div>
                <div>
                  <h4 className="font-medium mb-2">Business Details</h4>
                  <div className="space-y-2 text-sm">
                    <div><span className="font-medium">Type:</span> {selectedVendor.businessName || 'N/A'}</div>
                    <div><span className="font-medium">Join Date:</span> {selectedVendor.createdTimeStamp?.split('T')[0] || 'N/A'}</div>
                    <div><span className="font-medium">Status:</span> 
                      <Badge className={`ml-2 ${getStatusColor(selectedVendor.status)} pointer-events-none`}>
                        {selectedVendor.status}
                      </Badge>
                    </div>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="font-medium mb-2">Product Statistics</h4>
                <div className="grid grid-cols-3 gap-4">
                  <Card>
                    <CardContent className="p-3 text-center">
                      <div className="text-xl font-bold">{vendorStats.totalProducts}</div>
                      <div className="text-sm text-muted-foreground">Total Products</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-3 text-center">
                      <div className="text-xl font-bold text-green-600">{vendorStats.approvedProducts}</div>
                      <div className="text-sm text-muted-foreground">Approved</div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="p-3 text-center">
                      <div className="text-xl font-bold text-yellow-600">
                        {vendorStats.rejectedProducts}
                      </div>
                      <div className="text-sm text-muted-foreground">Pending</div>
                    </CardContent>
                  </Card>
                </div>
              </div>

              <div className="flex gap-2 pt-4 justify-end">
                <Button variant="outline" onClick={() => setIsDetailsOpen(false)}>
                  Back
                </Button>
                <Button
                  className={`text-white ${selectedVendor?.status === 'SUSPENDED' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'}`}
                  onClick={() => {
                    if (!selectedVendor) return;
                    openConfirmation(
                      selectedVendor,
                      selectedVendor.status === 'SUSPENDED' ? 'ACTIVATE' : 'SUSPEND'
                    );
                    setIsDetailsOpen(false); // Close details when opening confirmation
                  }}
                >
                  {selectedVendor?.status === 'SUSPENDED' ? 'Activate Vendor' : 'Suspend Vendor'}
                </Button>
              </div>


            </div>
          )}
        </DialogContent>
      </Dialog>
      <Dialog open={confirmationOpen} onOpenChange={setConfirmationOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm Vendor Status Change</DialogTitle>
          </DialogHeader>
          {confirmationVendor && (
            <div className="space-y-4">
              <p className="text-sm text-gray-700">
                You are about to{' '}
                <span
                  className={`font-semibold ${confirmationAction === 'ACTIVATE' ? 'text-green-600' : 'text-red-600'
                    }`}
                >
                  {confirmationAction === 'ACTIVATE' ? 'Activate' : confirmationAction === 'SUSPEND' ? 'Suspend' : 'Set Inactive'}
                </span>{' '}
                the following vendor:
              </p>

              <div className="p-4 bg-gray-50 rounded-lg flex items-center gap-4">
                <Avatar className="h-10 w-10">
                  <div className="bg-primary/10 w-full h-full flex items-center justify-center text-primary font-medium">
                    {(confirmationVendor.contactDetails?.name || 'V').charAt(0)}
                  </div>
                </Avatar>
                <div className="text-sm">
                  <div className="font-medium">{confirmationVendor.contactDetails?.name || 'Unknown'}</div>
                  <div className="text-gray-500">{confirmationVendor.contactDetails?.email || '-'}</div>
                  <div className="text-gray-500">{confirmationVendor.contactDetails?.mobile || '-'}</div>
                  <div className="mt-1">
                    Current Status:{' '}
                    <span
                      className={`font-semibold ${confirmationVendor.status === 'ACTIVE'
                          ? 'text-green-600'
                          : confirmationVendor.status === 'INACTIVE'
                            ? 'text-red-600'
                            : 'text-gray-600'
                        }`}
                    >
                      {confirmationVendor.status || 'N/A'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setConfirmationOpen(false)}>Cancel</Button>
                <Button
                  className={`${confirmationAction === 'ACTIVATE'
                      ? 'bg-green-600 hover:bg-green-700'
                      : 'bg-red-600 hover:bg-red-700'
                    } text-white`}
                  onClick={async () => {
                    if (!confirmationVendor || !confirmationAction) return;
                    let statusToUpdate: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' =
                      confirmationAction === 'ACTIVATE'
                        ? 'ACTIVE'
                        : confirmationAction === 'INACTIVE'
                          ? 'INACTIVE'
                          : 'SUSPENDED';
                    await updateVendorStatus(confirmationVendor.id, statusToUpdate);
                    setConfirmationOpen(false);
                  }}
                >
                  {confirmationAction === 'ACTIVATE' ? 'Activate' : confirmationAction === 'SUSPEND' ? 'Suspend' : 'Set Inactive'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

    </div>
  );
};

export default VendorManagement;
