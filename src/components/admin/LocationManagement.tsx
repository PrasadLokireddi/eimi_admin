import { useEffect, useState } from 'react';
import {
  Card, CardContent, CardHeader, CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Table, TableBody, TableCell, TableHead,
  TableHeader, TableRow,
} from '@/components/ui/table';
import {
  Dialog, DialogContent, DialogHeader,
  DialogTitle, DialogTrigger,
} from '@/components/ui/dialog';
import { Plus, Edit, Trash2, MapPin, AlertTriangle, Search, Building2, ChevronDown,ChevronUp, X, Map } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import axiosClient from '@/services/axiosClient';
import MapPicker from '../ui/MapPicker'; // Adjust path as needed


// Interface for dashboard statistics
interface LocationDashboardStats {
  totalCites: number;
  totalAreas: number;
  totalListings: number;
  totalVendors: number;
}

// Skeleton Components
const SkeletonCard = () => (
  <Card>
    <CardHeader>
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 bg-gray-200 rounded animate-pulse"></div>
          <div className="w-64 h-6 bg-gray-200 rounded animate-pulse"></div>
          <div className="w-16 h-5 bg-gray-200 rounded-full animate-pulse"></div>
        </div>
        <div className="flex gap-2">
          <div className="w-20 h-8 bg-gray-200 rounded animate-pulse"></div>
          <div className="w-8 h-8 bg-gray-200 rounded animate-pulse"></div>
          <div className="w-8 h-8 bg-gray-200 rounded animate-pulse"></div>
        </div>
      </div>
    </CardHeader>
    <CardContent>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="text-center p-3 bg-muted/50 rounded">
            <div className="w-12 h-8 bg-gray-200 rounded animate-pulse mx-auto mb-2"></div>
            <div className="w-20 h-4 bg-gray-200 rounded animate-pulse mx-auto"></div>
          </div>
        ))}
      </div>
      <div className="space-y-3">
        <div className="flex gap-4 py-2 border-b">
          <div className="w-32 h-4 bg-gray-200 rounded animate-pulse"></div>
          <div className="w-24 h-4 bg-gray-200 rounded animate-pulse"></div>
          <div className="flex-1"></div>
          <div className="w-16 h-4 bg-gray-200 rounded animate-pulse"></div>
        </div>
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex gap-4 py-2">
            <div className="w-32 h-4 bg-gray-200 rounded animate-pulse"></div>
            <div className="w-24 h-4 bg-gray-200 rounded animate-pulse"></div>
            <div className="flex-1"></div>
            <div className="flex gap-2">
              <div className="w-8 h-8 bg-gray-200 rounded animate-pulse"></div>
              <div className="w-8 h-8 bg-gray-200 rounded animate-pulse"></div>
            </div>
          </div>
        ))}
      </div>
    </CardContent>
  </Card>
);

const LocationManagement = () => {
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState<any>(null);
  const [selectedCountry, setSelectedCountry] = useState<any>(null);
  const [selectedState, setSelectedState] = useState<any>(null);
  const [selectedCityObj, setSelectedCityObj] = useState<any>(null);
  const [countries, setCountries] = useState<any[]>([]);
  const [states, setStates] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [showStateDropdown, setShowStateDropdown] = useState(false);
  const [showCityDropdown, setShowCityDropdown] = useState(false);

  // Search and filter state
  const [searchText, setSearchText] = useState('');
  const [filterState, setFilterState] = useState<any>(null);
  const [showFilterStateDropdown, setShowFilterStateDropdown] = useState(false);
  const [allStates, setAllStates] = useState<any[]>([]);

  // Loading states - CHANGED: Initialize isLoadingCities as true
  const [isLoadingCities, setIsLoadingCities] = useState(true);
  const [isLoadingStates, setIsLoadingStates] = useState(false);
   const [isDeletingCity, setDeletingCity] = useState(false);

  // Edit city state
  const [isEditingCity, setIsEditingCity] = useState(false);
  const [cityBeingEdited, setCityBeingEdited] = useState<any>(null);

  // Add/Edit Area dialog state
  const [isAddAreaDialogOpen, setIsAddAreaDialogOpen] = useState(false);
  const [newArea, setNewArea] = useState({ name: '', latitude: '', longitude: '' });
  const [activeCityForArea, setActiveCityForArea] = useState<any>(null);

  // Edit area state
  const [isEditingArea, setIsEditingArea] = useState(false);
  const [editingAreaIndex, setEditingAreaIndex] = useState<number | null>(null);

  // Area Delete Warning Dialog state
  const [warningDialogOpen, setWarningDialogOpen] = useState(false);
  const [areaToDelete, setAreaToDelete] = useState<{
    city: any,
    area: any,
    areaIndex: number
  } | null>(null);

  // City Delete Warning Dialog state
  const [cityWarningDialogOpen, setCityWarningDialogOpen] = useState(false);
  const [cityToDelete, setCityToDelete] = useState<any | null>(null);

  // NEW: Map picker state
  const [isMapPickerOpen, setIsMapPickerOpen] = useState(false);
  const [manualCoordinateMode, setManualCoordinateMode] = useState(true);

  // Dashboard statistics state
  const [dashboardStats, setDashboardStats] = useState<LocationDashboardStats>({
    totalCites: 0,
    totalAreas: 0,
    totalListings : 0,
    totalVendors : 0
  });
  const [statsLoading, setStatsLoading] = useState<boolean>(false);

  const [expandedCities, setExpandedCities] = useState<{ [cityId: string]: boolean }>({});


  // Google Maps API Key - replace with your actual key
  const GOOGLE_MAPS_API_KEY = "AIzaSyDjOcdDo78v7TuPUrmdX-UxAUjOx5J7KQU";

  // Fetch dashboard statistics from API with LOCATIONS section
  useEffect(() => {
    const fetchDashboardStats = async () => {
      setStatsLoading(true);
      try {
        const response = await axiosClient.get('/admin/reports/', {
          params: {
            section: 'LOCATIONS'
          }
        });
        
        const data = response.data?.data || {};
        setDashboardStats({
          totalCites: data.totalCites || 0,
          totalAreas: data.totalAreas || 0,
          totalListings: data.totalProducts || 0,
          totalVendors: data.activeVendors || 0,
        });
      } catch (error) {
        console.error('Failed to fetch dashboard statistics:', error);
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

  // Initial data fetch
  useEffect(() => {
    const init = async () => {
      setIsLoadingCities(true); // Ensure loading state is set
      await Promise.all([
        fetchCountries(),
        fetchAllStates(),
        fetchCities() // This will set isLoadingCities to false when done
      ]);
    };
    init();
  }, []);

  // MODIFIED: Effect for search and filter - skip initial render
  useEffect(() => {
    // Skip the initial render when both are empty/null
    if (searchText === '' && filterState === null) {
      return;
    }
    
    const delayDebounceFn = setTimeout(() => {
      fetchCities();
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchText, filterState]);

  const fetchCountries = async () => {
    try {
      const requestBody = { searchText: '', page: 0, size: 1000, };
      const response = await axiosClient.put('location/country', requestBody);
      const data = response.data?.data || {};
      setCountries(data.data || []);
    } catch (error) {
      console.error('Failed to fetch countries:', error);
      toast({
        title: 'Failed to fetch countries',
        description: 'Please try again later.',
        variant: 'destructive',
        duration: 3000,
      });
    }
  };

  const fetchAllStates = async () => {
    setIsLoadingStates(true);
    try {
      const requestBody = {
        countryIds: [], // Empty to get all states
        searchText: '', 
        page: 1, 
        size: 1000,
      };
      const response = await axiosClient.put('location/state', requestBody);
      const data = response.data?.data || {};
      setAllStates(data.data || []);
    } catch (error) {
      console.error('Failed to fetch states:', error);
      toast({
        title: 'Failed to fetch states',
        description: 'Please try again later.',
        variant: 'destructive',
        duration: 3000,
      });
    } finally {
      setIsLoadingStates(false);
    }
  };

  const fetchStates = async (countryId: string) => {
    try {
      const requestBody = {
        countryIds: [countryId], 
        searchText: '', 
        page: 1, 
        size: 1000,
      };
      const response = await axiosClient.put('location/state', requestBody);
      const data = response.data?.data || {};
      setStates(data.data || []);
    } catch (error) {
      console.error('Failed to fetch states:', error);
      toast({
        title: 'Failed to fetch states',
        description: 'Please try again later.',
        variant: 'destructive',
        duration: 3000,
      });
    }
  };

  const fetchCities = async () => {
    setIsLoadingCities(true);
    try {
      const requestBody = { 
        searchText: searchText, 
        page: 1, 
        size: 10000,
        status:true,
        fromAdmin:true,
        ...(filterState ? { stateIds: [filterState.id] } : {})
      };
      const response = await axiosClient.put('location/district', requestBody);
      const data = response.data?.data || {};
      setCities(
        (data.data || []).map((city) => ({
          ...city,
          areaList: city.areaList || [],
        }))
      );
    } catch (error) {
      console.error('Failed to fetch cities:', error);
      toast({
        title: 'Failed to fetch cities',
        description: 'Please try again later.',
        variant: 'destructive',
        duration: 3000,
      });
    } finally {
      setIsLoadingCities(false);
    }
  };

  // Add/Edit City handler
  const handleCreateOrUpdateCity = async () => {
    if (!selectedCountry || !selectedState || !selectedCityObj?.name) {
      toast({
        title: 'Missing Details',
        description: 'Please select country, state and enter city name.',
        variant: 'destructive',
      });
      return;
    }
    
    const requestBody = {
      ...(
        isEditingCity && cityBeingEdited
          ? { id: cityBeingEdited.id } // pass id for update
          : {}
      ),
      name: selectedCityObj.name,
      state: { id: selectedState.id, name: selectedState.name },
      country: { id: selectedCountry.id, name: selectedCountry.name },
      areaList: isEditingCity && cityBeingEdited ? cityBeingEdited.areaList : [],
      createdBy: null,
      active: true
    };
    
    try {
      await axiosClient.post('location/district', requestBody);
      toast({
        title: isEditingCity ? 'City Updated' : 'City Added',
        description: isEditingCity 
          ? 'City has been updated successfully.' 
          : 'New city has been successfully added to the platform.',
        duration: 3000,
      });
      
      await fetchCities();
      
      // Reset form
      setIsDialogOpen(false);
      setSelectedCityObj(null);
      setIsEditingCity(false);
      setCityBeingEdited(null);
      setSelectedCountry(null);
      setSelectedState(null);
      setStates([]);
    } catch (error) {
      console.error('City operation failed:', error);
      toast({
        title: isEditingCity ? 'Failed to update city' : 'Failed to add city',
        description: 'Please try again later.',
        variant: 'destructive',
        duration: 3000,
      });
    }
  };

  // Open City Warning Dialog
  const handleOpenCityWarningDialog = (city: any) => {
    setCityToDelete(city);
    setCityWarningDialogOpen(true);
  };

  // Confirm City Delete
  const handleConfirmDeleteCity1 = () => {
    if (!cityToDelete) return;
    toast({
      title: 'City Removed',
      description: 'City and all its areas have been removed from the platform.',
      variant: 'destructive',
      duration: 3000,
    });
    setCityWarningDialogOpen(false);
    setCityToDelete(null);
  };
  const handleConfirmDeleteCity = async () => {
  if (!cityToDelete) return;

  setDeletingCity(true);
  try {
    // Make API call to delete the city
    await axiosClient.delete('location/districts/delete', { params: { id: cityToDelete.id } });

    toast({
      title: 'City Removed',
      description: 'City and all its areas have been removed from the platform.',
      duration: 3000,
    });

    // Close dialog and reset state
    setCityWarningDialogOpen(false);
    setCityToDelete(null);

    // Optionally, refresh the city list
    fetchCities();
  } catch (error) {
    toast({
      title: 'Delete Failed',
      description: 'Failed to delete city.',
      variant: 'destructive',
      duration: 3000,
    });
  } finally {
    setDeletingCity(false);
  }
};


  const handleEditCityButton = async (city: any) => {
    setIsEditingCity(true);
    setCityBeingEdited(city);

    setSelectedCountry(city.country || null);
    if (city.country?.id) {
      await fetchStates(city.country.id);
    }
    setSelectedState(city.state || null);
    setSelectedCityObj({ name: city.name });
    setIsDialogOpen(true);
  };

  // Add Area
  const handleAddArea = (city: any) => {
    setActiveCityForArea(city);
    setIsEditingArea(false);
    setEditingAreaIndex(null);
    setNewArea({ name: '', latitude: '', longitude: '' });
    setManualCoordinateMode(true); // Reset to manual mode
    setIsAddAreaDialogOpen(true);
  };

  // Edit Area
  const handleEditArea = (city: any, area: any, areaIndex: number) => {
    setActiveCityForArea(city);
    setIsEditingArea(true);
    setEditingAreaIndex(areaIndex);
    setNewArea({
      name: area.name || '',
      latitude: area.latitude?.toString() || '',
      longitude: area.longitude?.toString() || ''
    });
    setManualCoordinateMode(true); // Reset to manual mode
    setIsAddAreaDialogOpen(true);
  };

  // NEW: Handle location selection from map
  const handleLocationSelect = (lat: number, lng: number) => {
    setNewArea({
      ...newArea,
      latitude: lat.toString(),
      longitude: lng.toString()
    });
  };

  // Add or Update Area in City
  const handleAddOrUpdateAreaToCity = async () => {
    if (!newArea.name || !newArea.latitude || !newArea.longitude) {
      toast({ title: 'All fields are required', variant: 'destructive' });
      return;
    }
    
    const areaObject = {
      ...activeCityForArea.areaList?.[editingAreaIndex ?? -1],
      name: newArea.name,
      latitude: parseFloat(newArea.latitude as any),
      longitude: parseFloat(newArea.longitude as any)
    };
    
    let updatedAreas;
    if (isEditingArea && editingAreaIndex !== null && editingAreaIndex >= 0) {
      updatedAreas = [...activeCityForArea.areaList];
      updatedAreas[editingAreaIndex] = areaObject;
    } else {
      updatedAreas = [
        ...(activeCityForArea.areaList || []),
        areaObject
      ];
    }
    
    const updatedCity = { ...activeCityForArea, areaList: updatedAreas };
    
    try {
      await axiosClient.post('location/district', updatedCity);
      toast({
        title: isEditingArea ? 'Area Updated' : 'Area Added',
        description: isEditingArea
          ? 'Area updated successfully.'
          : 'Area added successfully.'
      });
      
      setIsAddAreaDialogOpen(false);
      setActiveCityForArea(null);
      setIsEditingArea(false);
      setEditingAreaIndex(null);
      setManualCoordinateMode(true);
      
      await fetchCities();
    } catch (err) {
      console.error('Area operation failed:', err);
      toast({
        title: isEditingArea ? 'Failed to update area' : 'Failed to add area',
        variant: 'destructive'
      });
    }
  };

  // Open Warning Dialog for Area Delete
  const handleOpenWarningDialog = (city: any, area: any, areaIndex: number) => {
    setAreaToDelete({ city, area, areaIndex });
    setWarningDialogOpen(true);
  };

  // Confirm Area Delete
  const handleConfirmDeleteArea = async () => {
    if (!areaToDelete) return;
    
    const { city, areaIndex } = areaToDelete;
    const updatedAreas = [...(city.areaList || [])];
    updatedAreas.splice(areaIndex, 1);
    const updatedCity = { ...city, areaList: updatedAreas };
    
    try {
      await axiosClient.post('location/district', updatedCity);
      toast({
        title: 'Area Deleted',
        description: 'Area removed successfully from the city.'
      });
      
      setWarningDialogOpen(false);
      setAreaToDelete(null);
      
      await fetchCities();
    } catch (err) {
      console.error('Area deletion failed:', err);
      toast({
        title: 'Failed to delete area',
        description: 'Please try again later.',
        variant: 'destructive'
      });
      setWarningDialogOpen(false);
      setAreaToDelete(null);
    }
  };

  const handleFilterStateSelect = (state: any) => {
    setIsLoadingCities(true);
    setFilterState(state);
    setShowFilterStateDropdown(false);
  };

  const handleClearFilterState = () => {
    setFilterState(null);
  };

  const toggleCityExpand = (cityId: string) => {
  setExpandedCities(prev => ({
    ...prev,
    [cityId]: !prev[cityId],
  }));
};


  return (
    <div className="h-screen overflow-hidden">
      <div className="sticky top-4 z-10 bg-white shadow-sm">
         {/* Title */}
        <div className="col-span-1 px-3">
          <h2 className="text-2xl font-bold">Location Management</h2>
        </div>

        {/* Dashboard Statistics Cards + Add City Button */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 px-2 py-2 md:px-4 pb-4 items-stretch">

          {/* Card 1: Total Cities */}
          <Card className="flex flex-col justify-center">
            <CardContent className="px-2 py-3 flex flex-col items-center text-center">
              {statsLoading ? (
                <div className="animate-pulse">
                  <div className="h-8 bg-gray-200 rounded w-16 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-32"></div>
                </div>
              ) : (
                <>
                  <div className="text-2xl font-bold text-blue-600">{dashboardStats.totalCites}</div>
                  <p className="text-sm text-muted-foreground">Total Cities</p>
                </>
              )}
            </CardContent>
          </Card>

          {/* Card 2: Total Areas */}
          <Card className="flex flex-col justify-center">
            <CardContent className="px-2 py-3 flex flex-col items-center text-center">
              {statsLoading ? (
                <div className="animate-pulse">
                  <div className="h-8 bg-gray-200 rounded w-16 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-32"></div>
                </div>
              ) : (
                <>
                  <div className="text-2xl font-bold text-green-600">{dashboardStats.totalAreas}</div>
                  <p className="text-sm text-muted-foreground">Total Areas</p>
                </>
              )}
            </CardContent>
          </Card>

          {/* Card 3: Total Listings */}
          <Card className="flex flex-col justify-center">
            <CardContent className="px-2 py-3 flex flex-col items-center text-center">
              {statsLoading ? (
                <div className="animate-pulse">
                  <div className="h-8 bg-gray-200 rounded w-16 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-32"></div>
                </div>
              ) : (
                <>
                   <div className="text-2xl font-bold text-blue-600">{dashboardStats.totalListings}</div>
                  <p className="text-sm text-muted-foreground">Total Listings</p>
                </>
              )}
            </CardContent>
          </Card>

          {/* Card 4: Add City Button */}
          <Card className="flex items-center justify-center">
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  variant="default"
                  className="w-full h-20 bg-primary text-primary-foreground hover:bg-primary/90 transition-colors flex items-center justify-center gap-2"
                  onClick={() => {
                    setIsEditingCity(false);
                    setCityBeingEdited(null);
                  }}
                >
                  <Plus className="h-4 w-4" /> Add City
                </Button>
              </DialogTrigger>

              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{isEditingCity ? 'Edit City' : 'Add New City'}</DialogTitle>
                </DialogHeader>

                <div className="space-y-5">
                  {/* Country Dropdown */}
                  <div className="relative">
                    <Label className="mb-1 block">Country</Label>
                    <button
                      type="button"
                      onClick={() => setShowCountryDropdown(!showCountryDropdown)}
                      className="w-full p-2 border rounded flex items-center justify-between mt-2"
                    >
                      <span className="flex items-center gap-2">
                        {selectedCountry?.name || 'Select Country'}
                      </span>
                      <ChevronDown className="h-4 w-4" />
                    </button>
                    {showCountryDropdown && (
                      <ul className="absolute z-10 w-full bg-white border mt-1 rounded shadow-md max-h-60 overflow-y-auto">
                        {countries.map((country) => (
                          <li
                            key={country.id}
                            onClick={async () => {
                              setSelectedCountry(country);
                              setSelectedState(null);
                              setSelectedCityObj(null);
                              await fetchStates(country.id);
                              setShowCountryDropdown(false);
                            }}
                            className="px-4 py-2 hover:bg-gray-100 flex justify-between cursor-pointer"
                          >
                            <span>{country.name}</span>
                            {selectedCountry?.id === country.id && (
                              <svg className="h-4 w-4 text-primary" viewBox="0 0 24 24">
                                <path fill="currentColor" d="M5 13l4 4L19 7" />
                              </svg>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* State Dropdown */}
                  <div className="relative">
                    <Label className="mb-1 block">State</Label>
                    <button
                      type="button"
                      onClick={() => setShowStateDropdown(!showStateDropdown)}
                      className="w-full p-2 border rounded flex items-center justify-between mt-2"
                      disabled={!selectedCountry}
                    >
                      <span className="flex items-center gap-2">
                        {selectedState?.name || 'Select State'}
                      </span>
                      <ChevronDown className="h-4 w-4" />
                    </button>
                    {showStateDropdown && (
                      <ul className="absolute z-10 w-full bg-white border mt-1 rounded shadow-md max-h-60 overflow-y-auto">
                        {states.map((state) => (
                          <li
                            key={state.id}
                            onClick={() => {
                              setSelectedState(state);
                              setSelectedCityObj(null);
                              setShowStateDropdown(false);
                            }}
                            className="px-4 py-2 hover:bg-gray-100 flex justify-between cursor-pointer"
                          >
                            <span>{state.name}</span>
                            {selectedState?.id === state.id && (
                              <svg className="h-4 w-4 text-primary" viewBox="0 0 24 24">
                                <path fill="currentColor" d="M5 13l4 4L19 7" />
                              </svg>
                            )}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* City Input */}
                  <div>
                    <Label className="mb-1 block">City</Label>
                    <Input
                      type="text"
                      placeholder="Enter City Name"
                      value={selectedCityObj?.name || ''}
                      onChange={(e) =>
                        setSelectedCityObj(e.target.value ? { name: e.target.value } : null)
                      }
                      className="mt-2"
                      disabled={!selectedState}
                    />
                  </div>

                  {/* Submit Button */}
                  <Button
                    onClick={handleCreateOrUpdateCity}
                    className="w-full mt-4 bg-primary text-primary-foreground hover:bg-primary/90"
                    disabled={!selectedCityObj}
                  >
                    {isEditingCity ? 'Update City' : 'Add City'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </Card>

        </div>
      

      {/* Row: Search + Filters + Button */}
      <div className="flex flex-row md:flex-row md:items-end gap-4 py-4 px-2 md:px-4 w-full">

        {/* Column 1: Search */}
        <div className="w-full md:w-1/3">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search cities..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="pl-10 w-full"
            />
          </div>
        </div>

        {/* Column 2: Filters + Add Button */}
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">

          {/* State Filter Dropdown */}
          <div className="flex-1 relative min-w-[120px]">
            <button
              type="button"
              onClick={() => setShowFilterStateDropdown(!showFilterStateDropdown)}
              className="w-full p-2 border rounded flex items-center justify-between bg-white hover:bg-gray-50 transition-colors text-sm"
              disabled={isLoadingStates}
            >
              <span className="flex items-center gap-2 truncate">
                {filterState ? filterState.name : 'All States'}
              </span>
              <ChevronDown className="h-4 w-4 flex-shrink-0" />
            </button>
            {showFilterStateDropdown && (
              <ul className="absolute z-20 w-full bg-white border mt-1 rounded shadow-lg max-h-60 overflow-y-auto">
                <li
                  onClick={() => handleFilterStateSelect('')}
                  className="px-4 py-2 hover:bg-gray-100 cursor-pointer text-sm border-b"
                >
                  All States
                </li>
                {allStates.map((state) => (
                  <li
                    key={state.id}
                    onClick={() => handleFilterStateSelect(state)}
                    className="px-4 py-2 hover:bg-gray-100 flex justify-between cursor-pointer text-sm"
                  >
                    <span className="truncate">{state.name}</span>
                    {filterState?.id === state.id && (
                      <svg className="h-4 w-4 text-primary flex-shrink-0" viewBox="0 0 24 24">
                        <path fill="currentColor" d="M5 13l4 4L19 7" />
                      </svg>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>

        </div>
      </div>

      </div>

      <div className="overflow-y-auto h-[calc(100vh-210px)] min-h-0 px-2 md:px-4 pt-4 pb-20 sm:pb-1">
        {isLoadingCities ? (
          <div className="grid gap-6">
            {[1, 2, 3].map((i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : cities.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-20">
            <Building2 className="h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold text-muted-foreground mb-2">
              {searchText || filterState ? 'No cities found' : 'No cities available'}
            </h3>
            <p className="text-muted-foreground mb-6 max-w-md">
              {searchText || filterState
                ? `No cities match your current filters. Try adjusting your search terms or filters.`
                : 'Get started by adding your first city to the platform.'}
            </p>
            {!searchText && !filterState && (
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button
                    className="bg-primary text-primary-foreground hover:bg-primary/90"
                    onClick={() => {
                      setIsEditingCity(false);
                      setCityBeingEdited(null);
                    }}
                  >
                    <Plus className="h-4 w-4 mr-2" /> Add Your First City
                  </Button>
                </DialogTrigger>
              </Dialog>
            )}
          </div>
        ) : (
          <div className="grid gap-6">
            {cities.map((location) => (
              <Card key={location.id}>
                {/* Row 1: Location Name + Actions */}
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 p-4">
                  {/* Title + Icon + Badge */}
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <MapPin className="h-5 w-5 flex-shrink-0 text-gray-500" />
                    <span className="text-sm sm:text-base font-medium truncate max-w-[180px] sm:max-w-full">
                      {location.name}, {location.state.name}, {location.country.name}
                    </span>
                    <Badge variant="secondary" className="flex-shrink-0 ml-2">
                      {location.areaList?.length || 0} areas
                    </Badge>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap gap-3 sm:gap-2 mt-2 sm:mt-0">
                    <Button
                      variant="outline"
                      size="sm"
                      className="bg-white text-primary border-primary hover:bg-primary hover:text-primary-foreground transition-colors"
                      onClick={() => handleAddArea(location)}
                    >
                      Add Area
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEditCityButton(location)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleOpenCityWarningDialog(location)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                    <button
                      onClick={() => toggleCityExpand(location.id)}
                      className="p-2 rounded-full bg-[#0F766E]/20 text-[#0F766E] hover:bg-[#0F766E]/30 transition-colors flex items-center justify-center"
                    >
                      {expandedCities[location.id] ? (
                        <ChevronUp className="h-5 w-5" />
                      ) : (
                        <ChevronDown className="h-5 w-5" />
                      )}
                    </button>
                  </div>

                </div>



                {/* Row 2: Stats Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4">
                  <div className="text-center p-3 bg-muted/50 rounded">
                    <div className="text-2xl font-bold text-blue-600">{location.totalListings || 0}</div>
                    <div className="text-sm text-muted-foreground">Total Listings</div>
                  </div>
                  <div className="text-center p-3 bg-muted/50 rounded">
                    <div className="text-2xl font-bold text-green-600">{location.approvedListings || 0}</div>
                    <div className="text-sm text-muted-foreground">Approved Listings</div>
                  </div>
                  <div className="text-center p-3 bg-muted/50 rounded">
                    <div className="text-2xl font-bold text-blue-600">{location.pendingListings || 0}</div>
                    <div className="text-sm text-muted-foreground">Pending Listings</div>
                  </div>
                  <div className="text-center p-3 bg-muted/50 rounded">
                    <div className="text-2xl font-bold text-blue-600">{location.rejectedListings || 0}</div>
                    <div className="text-sm text-muted-foreground">Rejected Listings</div>
                  </div>
                </div>

                {/* Row 3: Area List (Collapsible) */}
                {expandedCities[location.id] && (
                  <CardContent className="p-4">
                    <div className="overflow-x-auto">
                      <table className="min-w-full border border-gray-200 divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-2 text-left text-sm font-medium text-gray-700">Area Name</th>
                            <th className="px-4 py-2 text-center text-sm font-medium text-gray-700">Active Listings</th>
                            <th className="px-4 py-2 text-right text-sm font-medium text-gray-700">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                          {location.areaList.length === 0 ? (
                            <tr>
                              <td colSpan={3} className="text-center py-8">
                                No areas found for this city.
                              </td>
                            </tr>
                          ) : (
                            location.areaList.map((area, idx) => (
                              <tr key={area.id || idx} className="hover:bg-gray-50">
                                <td className="px-4 py-2 font-medium whitespace-normal">{area.name}</td>
                                <td className="px-4 py-2 text-center">
                                  <Badge variant="outline">{area.totalListings || 0} listings</Badge>
                                </td>
                                <td className="px-4 py-2 text-right">
                                  <div className="flex justify-end gap-2 flex-wrap">
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => handleEditArea(location, area, idx)}
                                    >
                                      <Edit className="h-4 w-4" />
                                    </Button>
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => handleOpenWarningDialog(location, area, idx)}
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  </div>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                )}

              </Card>
            ))}
          </div>
        )}
      </div>


      


      {/* ENHANCED Add/Edit Area Dialog */}
      <Dialog open={isAddAreaDialogOpen} onOpenChange={(open) => {
        setIsAddAreaDialogOpen(open);
        if (!open) {
          setManualCoordinateMode(true);
        }
      }}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {isEditingArea
                ? `Edit Area in ${activeCityForArea?.name}`
                : `Add Area to ${activeCityForArea?.name}`}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {/* Area Name */}
            <div>
              <Label>Area Name</Label>
              <Input
                placeholder="Area Name"
                value={newArea.name}
                onChange={e => setNewArea({ ...newArea, name: e.target.value })}
                className="mt-1"
              />
            </div>

            {/* Coordinate Selection Mode Toggle */}
            <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
              <Label className="text-sm font-medium">Coordinate Input Method</Label>
              <div className="flex gap-2">
                <Button
                  variant={manualCoordinateMode ? "default" : "outline"}
                  size="sm"
                  onClick={() => setManualCoordinateMode(true)}
                >
                  Manual Entry
                </Button>
                <Button
                  variant={!manualCoordinateMode ? "default" : "outline"}
                  size="sm"
                  onClick={() => setManualCoordinateMode(false)}
                >
                  Map Selection
                </Button>
              </div>
            </div>

            {manualCoordinateMode ? (
              // Manual Entry Mode
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Latitude</Label>
                  <Input
                    placeholder="Latitude"
                    type="number"
                    step="any"
                    value={newArea.latitude}
                    onChange={e => setNewArea({ ...newArea, latitude: e.target.value })}
                    className="mt-1"
                  />
                </div>
                <div>
                  <Label>Longitude</Label>
                  <Input
                    placeholder="Longitude"
                    type="number"
                    step="any"
                    value={newArea.longitude}
                    onChange={e => setNewArea({ ...newArea, longitude: e.target.value })}
                    className="mt-1"
                  />
                </div>
              </div>
            ) : (
              // Map Selection Mode
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Latitude</Label>
                    <Input
                      value={newArea.latitude}
                      readOnly
                      className="mt-1 bg-muted"
                      placeholder="Select from map"
                    />
                  </div>
                  <div>
                    <Label>Longitude</Label>
                    <Input
                      value={newArea.longitude}
                      readOnly
                      className="mt-1 bg-muted"
                      placeholder="Select from map"
                    />
                  </div>
                </div>
                <Button
                  variant="outline"
                  onClick={() => setIsMapPickerOpen(true)}
                  className="w-full flex items-center gap-2"
                >
                  <Map className="h-4 w-4" />
                  {newArea.latitude && newArea.longitude ? 'Change Location' : 'Select Location from Map'}
                </Button>
              </div>
            )}

            <div className="flex gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => {
                  setIsAddAreaDialogOpen(false);
                  setManualCoordinateMode(true);
                }}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={handleAddOrUpdateAreaToCity}
                disabled={!newArea.name || !newArea.latitude || !newArea.longitude}
                className="flex-1"
              >
                {isEditingArea ? 'Update Area' : 'Add Area'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Map Picker Dialog */}
      <MapPicker
        isOpen={isMapPickerOpen}
        onClose={() => setIsMapPickerOpen(false)}
        onLocationSelect={handleLocationSelect}
        initialLocation={
          newArea.latitude && newArea.longitude
            ? { lat: parseFloat(newArea.latitude), lng: parseFloat(newArea.longitude) }
            : undefined
        }
        googleMapsApiKey={GOOGLE_MAPS_API_KEY}
      />

      {/* WARNING DIALOG for Area Delete */}
      <Dialog open={warningDialogOpen} onOpenChange={(open) => {
        if (!open) {
          setWarningDialogOpen(false);
          setAreaToDelete(null);
        }
      }}>
        <DialogContent>
          <div className="flex flex-col items-center gap-4 py-2 text-center">
            <AlertTriangle className="h-12 w-12 text-red-500" />
            <div>
              <DialogTitle>Delete Area?</DialogTitle>
              <div className="mt-2 text-sm text-muted-foreground">
                Are you sure you want to delete
                <b> {areaToDelete?.area?.name} </b>
                from city
                <b> {areaToDelete?.city?.name} </b>?
                <br />
                This action cannot be undone.
              </div>
            </div>
            <div className="flex gap-4 mt-4">
              <Button
                variant="outline"
                onClick={() => {
                  setWarningDialogOpen(false);
                  setAreaToDelete(null);
                }}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handleConfirmDeleteArea}
              >
                Delete
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* WARNING DIALOG for City Delete */}
      <Dialog open={cityWarningDialogOpen} onOpenChange={(open) => {
        if (!open) {
          setCityWarningDialogOpen(false);
          setCityToDelete(null);
        }
      }}>
        <DialogContent>
          <div className="flex flex-col items-center gap-4 py-2 text-center">
            <AlertTriangle className="h-12 w-12 text-red-500" />
            <div>
              <DialogTitle>Delete City?</DialogTitle>
              <div className="mt-2 text-sm text-muted-foreground">
                Are you sure you want to delete
                <b> {cityToDelete?.name} </b>?
                <br />
                This action cannot be undone.
              </div>
            </div>
            <div className="flex gap-4 mt-4">
              <Button
                variant="outline"
                onClick={() => {
                  setCityWarningDialogOpen(false);
                  setCityToDelete(null);
                }}>
                Cancel
              </Button>
              {/* <Button
                variant="destructive"
                onClick={handleConfirmDeleteCity}
              >
                Delete
              </Button> */}
              <Button
                variant="destructive"
                onClick={handleConfirmDeleteCity}
                disabled={isDeletingCity}
              >
                {isDeletingCity ? 'Deleting...' : 'Delete'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default LocationManagement;
