'use client';

import { useEffect, useState } from 'react';
import axiosClient from '@/services/axiosClient';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import {
  Check,
  X,
  Eye,
  Search,
  Filter,
  MapPin,
  DollarSign,
  ArrowLeft,
  ArrowRight,
  IndianRupee,
  ZoomIn,
  Download,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

// Interface for dashboard statistics
interface ProductDashboardStats {
  totalProducts: number;
  approvedProducts: number;
  rejectedProducts: number;
  pendingProducts: number;
}

// Compact Image Grid with Fullscreen Preview (No Numbers)
const ImageGrid = ({ images }) => {
  const [previewOpen, setPreviewOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  if (!images || images.length === 0) {
    return (
      <div className="flex items-center justify-center h-32 bg-gray-100 rounded-lg">
        <p className="text-gray-500 text-sm">No images available</p>
      </div>
    );
  }

  const openPreview = (index) => {
    setCurrentImageIndex(index);
    setPreviewOpen(true);
  };

  const closePreview = () => {
    setPreviewOpen(false);
  };

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  // Keyboard navigation for preview
  useEffect(() => {
    if (!previewOpen) return;

    const handleKeyDown = (e) => {
      switch (e.key) {
        case 'ArrowLeft':
          prevImage();
          break;
        case 'ArrowRight':
          nextImage();
          break;
        case 'Escape':
          closePreview();
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden'; // Prevent background scrolling

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [previewOpen]);

  return (
    <>
      {/* Compact Image Grid - No Numbers */}
      <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {images.map((image, index) => (
          <div
            key={index}
            className="relative group cursor-pointer aspect-square"
            onClick={() => openPreview(index)}
          >
            {/* Clean image containers without numbers */}
            <div className="w-full h-full bg-gray-100 rounded-md overflow-hidden">
              <img
                src={image}
                alt={`Product image ${index + 1}`}
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
              />
              
              {/* Hover overlay */}
              <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all duration-300 flex items-center justify-center">
                <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="bg-white bg-opacity-90 text-gray-800 p-1.5 rounded-full">
                    <ZoomIn className="h-4 w-4" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Fullscreen Image Preview Modal */}
      {previewOpen && (
        <div className="fixed inset-0 z-[9999] bg-black bg-opacity-95 flex items-center justify-center">
          {/* Header Controls */}
          <div className="absolute top-0 left-0 right-0 z-50 p-4 bg-gradient-to-b from-black to-transparent">
            <div className="flex justify-between items-center">
              {/* Image counter */}
              <div className="text-white bg-black bg-opacity-50 px-3 py-2 rounded-lg">
                <span className="text-sm font-medium">
                  {currentImageIndex + 1} of {images.length}
                </span>
              </div>

              {/* Action buttons */}
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    const link = document.createElement('a');
                    link.href = images[currentImageIndex];
                    link.download = `product-image-${currentImageIndex + 1}`;
                    link.click();
                  }}
                  className="bg-black bg-opacity-50 hover:bg-opacity-70 text-white p-2 rounded-lg transition-all"
                  title="Download image"
                >
                  <Download className="h-5 w-5" />
                </button>
                <button
                  onClick={closePreview}
                  className="bg-black bg-opacity-50 hover:bg-opacity-70 text-white p-2 rounded-lg transition-all"
                  title="Close (Esc)"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Navigation arrows */}
          {images.length > 1 && (
            <>
              <button
                onClick={prevImage}
                className="absolute left-4 top-1/2 transform -translate-y-1/2 z-50 text-white hover:text-gray-300 transition-colors p-2 bg-black bg-opacity-30 hover:bg-opacity-50 rounded-full"
              >
                <ChevronLeft className="h-8 w-8" />
              </button>
              <button
                onClick={nextImage}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 z-50 text-white hover:text-gray-300 transition-colors p-2 bg-black bg-opacity-30 hover:bg-opacity-50 rounded-full"
              >
                <ChevronRight className="h-8 w-8" />
              </button>
            </>
          )}

          {/* Main image container - Full screen */}
          <div className="relative w-full h-full flex items-center justify-center p-4 pt-20 pb-20">
            <img
              src={images[currentImageIndex]}
              alt={`Product image ${currentImageIndex + 1}`}
              className="max-w-full max-h-full object-contain"
              style={{ maxHeight: 'calc(100vh - 120px)' }}
            />
          </div>

          {/* Bottom thumbnail navigation */}
          {images.length > 1 && (
            <div className="absolute bottom-0 left-0 right-0 z-50 p-4 bg-gradient-to-t from-black to-transparent">
              <div className="flex justify-center">
                <div className="flex gap-2 bg-black bg-opacity-50 p-2 rounded-lg overflow-x-auto max-w-full">
                  {images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentImageIndex(index)}
                      className={`flex-shrink-0 w-12 h-12 rounded overflow-hidden border-2 transition-all ${
                        index === currentImageIndex 
                          ? 'border-white ring-1 ring-white' 
                          : 'border-transparent hover:border-gray-300'
                      }`}
                    >
                      <img
                        src={image}
                        alt={`Thumbnail ${index + 1}`}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Click outside to close */}
          <div 
            className="absolute inset-0 z-10" 
            onClick={closePreview}
          ></div>
        </div>
      )}
    </>
  );
};

const ProductManagement = () => {
  const { toast } = useToast();
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');

  // Dashboard statistics state
  const [dashboardStats, setDashboardStats] = useState<ProductDashboardStats>({
    totalProducts: 0,
    approvedProducts: 0,
    rejectedProducts: 0,
    pendingProducts: 0,
  });
  const [statsLoading, setStatsLoading] = useState<boolean>(false);

  // now will store categoryId instead of category name
  const [filterCategory, setFilterCategory] = useState('all');

  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [categories, setCategories] = useState([]);

  // Search state
  const [searchText, setSearchText] = useState('');

  // Pagination
  const [pageNo, setPageNo] = useState(1);
  const [pageSize] = useState(10);
  const [totalProducts, setTotalProducts] = useState(0);

  // Reject dialog states
  const [isRejectDialogOpen, setIsRejectDialogOpen] = useState(false);
  const [rejectProduct, setRejectProduct] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  // Fetch dashboard statistics
  useEffect(() => {
    const fetchDashboardStats = async () => {
      setStatsLoading(true);
      try {
        const response = await axiosClient.get('/admin/reports/', {
          params: {
            section: 'PRODUCTS'
          }
        });
        
        const data = response.data?.data || {};
        setDashboardStats({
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

    fetchDashboardStats();
  }, [toast]);

  const fetchProducts = async () => {
    setIsLoading(true);
    try {
      const res = await axiosClient.put('product/all', {
        page: pageNo,
        size: pageSize,
        searchText: searchText.trim() || undefined, // Pass searchText to API
        status: filterStatus !== 'all' ? filterStatus.toUpperCase() : undefined,

        // ✅ changed from passing category name to passing categoryId
        categoryId: filterCategory !== 'all' ? filterCategory : undefined
      });
      const list = res.data?.data?.data || [];
      setProducts(list);
      setTotalProducts(res.data?.data?.total || 0);
    } catch (err) {
      toast({
        title: 'Failed to load products',
        description: 'An error occurred while fetching product data.',
        variant: 'destructive',
        duration: 3000
      });
    } finally {
      setIsLoading(false);
    }
  };

  async function fetchCategories() {
    setIsLoading(true);
    try {
      const res = await axiosClient.put('category/list');
      const categoryList = Array.isArray(res.data?.data) ? res.data.data : [];
      setCategories(categoryList);
    } catch {
      toast({
        title: 'Failed to load categories',
        description: 'An error occurred while fetching category data.',
        variant: 'destructive',
        duration: 3000,
      });
    } finally {
      setIsLoading(false);
    }
  }

  // Debounce search to avoid too many API calls
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchProducts();
      fetchCategories();
    }, 100);

    return () => clearTimeout(delayDebounce);
  }, [pageNo, pageSize, filterStatus, filterCategory, searchText]);

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved':
        return 'bg-green-100 text-green-800 hover:bg-green-100 hover:text-green-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100 hover:text-yellow-800';
      case 'rejected':
        return 'bg-red-100 text-red-800 hover:bg-red-100 hover:text-red-800';
      default:
        return 'bg-gray-100 text-gray-800 hover:bg-gray-100 hover:text-gray-800';
    }
  };

  const handleApprove1 = async (product) => {
    try {
      const updatedProduct = { ...product, productStatus: 'APPROVED' };
      await axiosClient.post('product/', updatedProduct);
      toast({
        title: 'Product Approved',
        description: 'Product has been approved and is now visible to users.'
      });
      fetchProducts();
      setIsDetailsOpen(false);
    } catch {
      toast({
        title: 'Approval Failed',
        description: 'Could not approve the product. Please try again.',
        variant: 'destructive'
      });
    }
  };

  const handleApprove = async (product:any) => {
  try {
    const payload = {
      id: product.id,
      status: 'APPROVED'
    };

    await axiosClient.post('product/status', payload);

    toast({
      title: 'Product Approved',
      description: 'Product has been approved and is now visible to users.',
      duration: 3000
    });

    fetchProducts();
    setIsDetailsOpen(false);
  } catch (error) {
    toast({
      title: 'Approval Failed',
      description: 'Could not approve the product. Please try again.',
      variant: 'destructive',
      duration: 3000
    });
  }
};


  const handleOpenRejectDialog = (product) => {
    setRejectProduct(product);
    setRejectReason('');
    setIsRejectDialogOpen(true);
  };

  const handleConfirmReject1 = async () => {
    if (!rejectProduct) return;
    try {
      const updatedProduct = {
        ...rejectProduct,
        productStatus: 'REJECTED',
        rejectionReason: rejectReason || ''
      };
      await axiosClient.post('product/', updatedProduct);
      toast({
        title: 'Product Rejected',
        description: 'The product has been rejected and the vendor will be notified.'
      });
      fetchProducts();
    } catch {
      toast({
        title: 'Rejection Failed',
        description: 'Could not reject the product. Please try again.',
        variant: 'destructive'
      });
    } finally {
      setIsRejectDialogOpen(false);
      setRejectProduct(null);
    }
  };

  const handleConfirmReject = async () => {
  if (!rejectProduct) return;
  try {
    const payload = {
      id: rejectProduct.id,
      status: 'REJECTED',
      rejectReason: rejectReason.trim() || undefined, // optional reason
    };

    await axiosClient.post('product/status', payload);

    toast({
      title: 'Product Rejected',
      description: rejectReason
        ? `The product has been rejected. Reason: ${rejectReason}`
        : 'The product has been rejected and the vendor will be notified.',
      duration: 3000,
    });

    fetchProducts();
  } catch (error) {
    toast({
      title: 'Rejection Failed',
      description: 'Could not reject the product. Please try again.',
      variant: 'destructive',
      duration: 3000,
    });
  } finally {
    setIsRejectDialogOpen(false);
    setRejectProduct(null);
    setRejectReason('');
  }
};


  const handleViewDetails = (product) => {
    setSelectedProduct(product);
    setIsDetailsOpen(true);
  };

  // Handle status filter change - ensure proper case handling
  const handleStatusChange = (value) => {
    setFilterStatus(value);
    setPageNo(1); // Reset to first page when filter changes
  };

  const filteredProducts = products; // Filtering now handled in API

  // Pagination rendering
  const totalPages = Math.ceil(totalProducts / pageSize);
  const renderPagination = () => {
    const pages = [];
    const maxVisible = 3;
    let start = Math.max(1, pageNo - 1);
    let end = Math.min(totalPages, start + maxVisible - 1);
    if (end - start < maxVisible - 1) start = Math.max(1, end - maxVisible + 1);

    pages.push(
      <button
        key="prev"
        onClick={() => setPageNo(pageNo - 1)}
        disabled={pageNo === 1}
        className={`text-muted-foreground flex items-center gap-1 ${pageNo === 1 ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <ArrowLeft className="inline" /> Previous
      </button>
    );

    if (start > 1) {
      pages.push(<span key="start">1</span>);
      if (start > 2) pages.push(<span key="dots1">...</span>);
    }

    for (let i = start; i <= end; i++) {
      pages.push(
        <button
          key={i}
          onClick={() => setPageNo(i)}
          className={`px-3 py-1 rounded ${i === pageNo ? 'bg-gray-200 font-semibold' : 'text-muted-foreground'}`}
        >
          {i}
        </button>
      );
    }

    if (end < totalPages) {
      if (end < totalPages - 1) pages.push(<span key="dots2">...</span>);
      pages.push(<span key="end">{totalPages}</span>);
    }

    pages.push(
      <button
        key="next"
        onClick={() => setPageNo(pageNo + 1)}
        disabled={pageNo === totalPages}
        className={`text-muted-foreground flex items-center gap-1 ${pageNo === totalPages ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        Next <ArrowRight className="inline" />
      </button>
    );

    return (
      <div className="flex justify-between items-center px-4 py-3">
        <div className="flex gap-2 items-center text-sm">{pages}</div>
        <div className="text-sm text-muted-foreground">
          Showing {(pageNo - 1) * pageSize + 1} - {Math.min(pageNo * pageSize, totalProducts)} of {totalProducts}
        </div>
      </div>
    );
  };

  return (
    <div className="p-2 md:p-4 space-y-6">
      {/* Filters */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Product Management</h2>
        <div className="flex gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search products..."
              className="pl-10 w-64"
              value={searchText}
              onChange={(e) => {
                setPageNo(1); // Reset to first page when searching
                setSearchText(e.target.value);
              }}
            />
          </div>

          {/* ✅ Category Filter using API list */}
          <Select value={filterCategory} onValueChange={(value) => {
            setFilterCategory(value);
            setPageNo(1); // Reset to first page when filter changes
          }}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* ✅ Updated Status Filter - properly handles uppercase conversion */}
          <Select value={filterStatus} onValueChange={handleStatusChange}>
            <SelectTrigger className="w-40">
              <Filter className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Dashboard Statistics Cards from API */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            {statsLoading ? (
              <div className="animate-pulse">
                <div className="h-8 bg-gray-200 rounded w-16 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-32"></div>
              </div>
            ) : (
              <>
                <div className="text-2xl font-bold text-blue-600">{dashboardStats.totalProducts}</div>
                <p className="text-sm text-muted-foreground">Total Products</p>
              </>
            )}
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            {statsLoading ? (
              <div className="animate-pulse">
                <div className="h-8 bg-gray-200 rounded w-16 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-32"></div>
              </div>
            ) : (
              <>
                <div className="text-2xl font-bold text-green-600">{dashboardStats.approvedProducts}</div>
                <p className="text-sm text-muted-foreground">Approved Products</p>
              </>
            )}
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            {statsLoading ? (
              <div className="animate-pulse">
                <div className="h-8 bg-gray-200 rounded w-16 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-32"></div>
              </div>
            ) : (
              <>
                <div className="text-2xl font-bold text-yellow-600">{dashboardStats.pendingProducts}</div>
                <p className="text-sm text-muted-foreground">Pending Products</p>
              </>
            )}
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            {statsLoading ? (
              <div className="animate-pulse">
                <div className="h-8 bg-gray-200 rounded w-16 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-32"></div>
              </div>
            ) : (
              <>
                <div className="text-2xl font-bold text-red-600">{dashboardStats.rejectedProducts}</div>
                <p className="text-sm text-muted-foreground">Rejected Products</p>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="p-0 flex flex-col h-[calc(100vh-230px)]">
          {isLoading ? (
            <div className="space-y-3 p-4">
              {Array(5)
                .fill(0)
                .map((_, idx) => (
                  <Skeleton key={idx} className="h-10 w-full" />
                ))}
            </div>
          ) : (
            <>
              {/* This wrapper is what scrolls */}
              <div className="flex-1 overflow-y-auto">
                <table className="border border-gray-200 w-full border-collapse">
                  <thead className="bg-white sticky top-0 z-10">
                    <tr>
                      <TableHead className="px-4 py-2 text-left border-b text-sm">Product</TableHead>
                      <TableHead className="px-4 py-2 text-left border-b text-sm">Vendor</TableHead>
                      <TableHead className="px-4 py-2 text-left border-b text-sm">Category</TableHead>
                      <TableHead className="px-4 py-2 text-left border-b text-sm">Price</TableHead>
                      <TableHead className="px-4 py-2 text-center border-b text-sm">Status</TableHead>
                      <TableHead className="px-4 py-2 text-left border-b text-sm">Engagement</TableHead>
                      <TableHead className="px-4 py-2 text-right border-b text-sm">Actions</TableHead>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredProducts.length > 0 ? (
                      filteredProducts.map((product) => (
                        <tr key={product.id} className="border-b border-gray-200">
                          <td className="px-4 py-2 align-top text-sm">
                            <div>
                              <div className="font-medium">{product.title}</div>
                              <div className="text-sm text-muted-foreground flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                {product.location?.area?.name}, {product.location?.city?.name}
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-2 text-sm">{product.userContactDetails?.name}</td>
                          <td className="px-4 py-2 text-sm">
                            <div>
                              <div className="font-medium">{product.category?.name}</div>
                              <div className="text-sm text-muted-foreground">
                                {product.subCategory?.name}
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-2 text-sm">
                            <div className="flex items-center gap-1">
                              <IndianRupee className="h-3 w-3" /> {product.price?.toLocaleString('en-IN')}
                            </div>
                          </td>
                          {/* ✅ Updated Status column - centered alignment and no hover effect */}
                          <td className="px-4 py-2 text-center text-sm">
                            <div className="flex flex-col items-center gap-1">
                              <Badge className={`${getStatusColor(product.productStatus)} pointer-events-none`}>
                                {product.productStatus?.toUpperCase()}
                              </Badge>
                              {product.sold && (
                                <Badge variant="secondary" className="text-xs pointer-events-none">
                                  Sold
                                </Badge>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-2 text-sm">
                            <div>{product.views} views</div>
                            <div className="text-muted-foreground">{product.likes} likes</div>
                          </td>
                          <td className="px-4 py-2 text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleViewDetails(product)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              {product.productStatus?.toLowerCase() === "pending" && (
                                <>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleApprove(product)}
                                  >
                                    <Check className="h-4 w-4 text-green-600" />
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleOpenRejectDialog(product)}
                                  >
                                    <X className="h-4 w-4 text-red-600" />
                                  </Button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={7} className="text-center py-6 text-muted-foreground">
                          No products found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {filteredProducts.length > 0 && (
                <div className="bg-white border-t border-gray-200 shadow-sm">
                  {renderPagination()}
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Product Details Dialog - Fixed Header and Footer with Scrollable Body */}
      <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
        <DialogContent className="max-w-6xl h-[95vh] flex flex-col">
          {/* Fixed Header */}
          <DialogHeader className="flex-shrink-0 border-b pb-4">
            <DialogTitle>Product Details</DialogTitle>
          </DialogHeader>
          
          {selectedProduct && (
            <>
              {/* Scrollable Body Content */}
              <div className="flex-1 overflow-y-auto pr-2 space-y-6 py-4">
                {/* Compact Image Grid Section */}
                {selectedProduct.images && selectedProduct.images.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="font-medium flex items-center gap-2">
                      Product Images 
                      <span className="text-sm text-muted-foreground">
                        ({selectedProduct.images.length} images)
                      </span>
                    </h4>
                    <ImageGrid images={selectedProduct.images} />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium mb-3">Product Information</h4>
                    <div className="space-y-2 text-sm">
                      <div><span className="font-medium">Title:</span> {selectedProduct.title}</div>
                      <div><span className="font-medium">Category:</span> {selectedProduct.category?.name}</div>
                      <div><span className="font-medium">Subcategory:</span> {selectedProduct.subCategory?.name}</div>
                      <div><span className="font-medium">Price:</span> ₹{selectedProduct.price?.toLocaleString('en-IN')}</div>
                      <div><span className="font-medium">Location:</span> {selectedProduct.location?.area?.name}, {selectedProduct.location?.city?.name}, {selectedProduct.location?.state?.name}</div>
                      <div><span className="font-medium">Upload Date:</span> {new Date(selectedProduct.createdTimeStamp).toLocaleDateString()}</div>
                      <div><span className="font-medium">Description:</span> {selectedProduct.description}</div>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-medium mb-3">Vendor & Status</h4>
                    <div className="space-y-2 text-sm">
                      <div><span className="font-medium">Vendor:</span> {selectedProduct.userContactDetails?.name}</div>
                      <div><span className="font-medium">Contact:</span> {selectedProduct.userContactDetails?.mobile}</div>
                      {selectedProduct.userContactDetails?.email && (
                        <div><span className="font-medium">Email:</span> {selectedProduct.userContactDetails?.email}</div>
                      )}
                      <div className="flex items-center">
                        <span className="font-medium">Status:</span>
                        <Badge className={`ml-2 ${getStatusColor(selectedProduct.productStatus)} pointer-events-none`}>
                          {selectedProduct.productStatus?.toUpperCase()}
                        </Badge>
                      </div>
                      <div><span className="font-medium">Images:</span> {selectedProduct.images?.length || 0} uploaded</div>
                      <div><span className="font-medium">Views:</span> {selectedProduct.views}</div>
                      <div><span className="font-medium">Likes:</span> {selectedProduct.likes}</div>
                      <div><span className="font-medium">Sold:</span> {selectedProduct.sold ? 'Yes' : 'No'}</div>
                      <div><span className="font-medium">Negotiable:</span> {selectedProduct.isNegotiable ? 'Yes' : 'No'}</div>
                      <div><span className="font-medium">Commission:</span> ₹{selectedProduct.commissionAmount?.toLocaleString('en-IN')}</div>
                    </div>
                  </div>
                </div>

                {/* Product Attributes - Fixed TypeScript Error */}
                {selectedProduct.attributes && Object.keys(selectedProduct.attributes).length > 0 && (
                  <div>
                    <h4 className="font-medium mb-3">Additional Details</h4>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      {Object.entries(selectedProduct.attributes).map(([key, value]) => (
                        <div key={key}>
                          <span className="font-medium">{key}:</span> {
                            value !== null && value !== undefined 
                              ? String(value) 
                              : 'N/A'
                          }
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Rejection Reason if applicable */}
                {selectedProduct.productStatus?.toLowerCase() === 'rejected' && selectedProduct.rejectionReason && (
                  <div>
                    <h4 className="font-medium mb-3 text-red-600">Rejection Reason</h4>
                    <p className="text-sm bg-red-50 p-3 rounded border border-red-200">
                      {selectedProduct.rejectionReason}
                    </p>
                  </div>
                )}
              </div>

              {/* Fixed Footer */}
              <div className="flex-shrink-0 border-t pt-4">
                <div className="flex gap-2">
                  {selectedProduct.productStatus?.toLowerCase() === 'pending' ? (
                    <>
                      <Button onClick={() => handleApprove(selectedProduct)} className="flex-1">
                        Approve Product
                      </Button>
                      <Button variant="outline" onClick={() => handleOpenRejectDialog(selectedProduct)} className="flex-1">
                        Reject Product
                      </Button>
                    </>
                  ) : (
                    <Button variant="outline" onClick={() => setIsDetailsOpen(false)} className="flex-1">
                      Close
                    </Button>
                  )}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Reject Confirmation Dialog */}
      {/* <Dialog open={isRejectDialogOpen} onOpenChange={setIsRejectDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-red-600">Reject Product</DialogTitle>
          </DialogHeader>
          {rejectProduct && (
            <div className="space-y-4">
              <p>
                Are you sure you want to reject the product{' '}
                <span className="font-semibold">{rejectProduct.title}</span>?
              </p>
              <Textarea
                placeholder="Reason for rejection..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="min-h-[80px]"
              />
              <div className="flex gap-3 justify-end">
                <Button variant="outline" onClick={() => setIsRejectDialogOpen(false)}>
                  Close
                </Button>
                <Button variant="destructive" onClick={handleConfirmReject}>
                  Reject
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog> */}

      {/* Reject Confirmation Dialog */}
<Dialog open={isRejectDialogOpen} onOpenChange={setIsRejectDialogOpen}>
  <DialogContent className="max-w-md">
    <DialogHeader>
      <DialogTitle className="text-red-600">Reject Product</DialogTitle>
    </DialogHeader>
    {rejectProduct && (
      <div className="space-y-4">
        <p>
          You are about to reject the product{' '}
          <span className="font-semibold">{rejectProduct.title}</span>.
        </p>
        <p className="text-sm text-muted-foreground">
          Please provide a clear reason for rejection. This reason will be visible to the vendor.
        </p>

        <Textarea
          placeholder="Enter the reason for rejection..."
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
          className="min-h-[100px]"
        />

        <div className="flex gap-3 justify-end">
          <Button variant="outline" onClick={() => setIsRejectDialogOpen(false)}>
            Close
          </Button>
          <Button
            variant="destructive"
            onClick={handleConfirmReject}
            disabled={!rejectReason.trim()} // Make button disabled if reason is empty
          >
            Reject
          </Button>
        </div>

        {!rejectReason.trim() && (
          <p className="text-sm text-red-600 mt-1">
            Rejection reason is required.
          </p>
        )}
      </div>
    )}
  </DialogContent>
</Dialog>

    </div>
  );
};

export default ProductManagement;
