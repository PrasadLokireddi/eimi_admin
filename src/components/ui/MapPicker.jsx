import React, { useState, useCallback, useEffect } from 'react';
import { GoogleMap, LoadScript, Marker } from '@react-google-maps/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { MapPin, Navigation, Search, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const MapPicker = ({ 
  isOpen, 
  onClose, 
  onLocationSelect,
  initialLocation = { lat: 24.813967, lng: 93.950279 }, // Manipur coordinates as default
  googleMapsApiKey,
  cityName = ''
}) => {
  const { toast } = useToast();
  const [selectedLocation, setSelectedLocation] = useState(initialLocation);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [hasTriedGeolocation, setHasTriedGeolocation] = useState(false);
  const [isMapLoaded, setIsMapLoaded] = useState(false);
  const [mapError, setMapError] = useState(null);
  
  // REDUCED: Smaller map height
  const mapContainerStyle = {
    width: '100%',
    height: '300px', // Reduced from 450px to 300px
    minHeight: '300px'
  };

  // Manipur coordinates as fallback
  const MANIPUR_COORDS = { lat: 24.813967, lng: 93.950279 };

  // Libraries needed for Places API
  const libraries = ['places', 'geometry'];

  // Auto-detect location on component mount
  useEffect(() => {
    if (isOpen && !hasTriedGeolocation) {
      handleInitialLocationDetection();
      setHasTriedGeolocation(true);
    }
    
    // Auto-search for city if provided - wait a bit for Google to load
    if (isOpen && cityName && window.google && hasTriedGeolocation) {
      setTimeout(() => {
        setSearchQuery(cityName);
        handleSearchLocationByName(cityName);
      }, 1000);
    }
  }, [isOpen, cityName, hasTriedGeolocation]);

  // Reset state when dialog closes
  useEffect(() => {
    if (!isOpen) {
      setHasTriedGeolocation(false);
      setMapError(null);
    }
  }, [isOpen]);

  const handleInitialLocationDetection = () => {
    if (navigator.geolocation) {
      navigator.permissions?.query({ name: 'geolocation' }).then((result) => {
        if (result.state === 'granted') {
          getCurrentLocation();
        } else if (result.state === 'prompt') {
          getCurrentLocation();
        } else {
          setSelectedLocation(MANIPUR_COORDS);
        }
      }).catch(() => {
        getCurrentLocation();
      });
    } else {
      setSelectedLocation(MANIPUR_COORDS);
      console.log('Geolocation is not supported by this browser');
    }
  };

  const getCurrentLocation = () => {
    setIsLoadingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        setSelectedLocation({ lat, lng });
        setIsLoadingLocation(false);
      },
      (error) => {
        setSelectedLocation(MANIPUR_COORDS);
        setIsLoadingLocation(false);
        console.log('Geolocation error, using Manipur as default:', error);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000
      }
    );
  };

  const handleMapClick = useCallback((event) => {
    const lat = event.latLng.lat();
    const lng = event.latLng.lng();
    setSelectedLocation({ lat, lng });
  }, []);

  const handleConfirmLocation = () => {
    onLocationSelect(selectedLocation.lat, selectedLocation.lng);
    onClose();
  };

  const handleGetCurrentLocation = () => {
    setIsLoadingLocation(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          setSelectedLocation({ lat, lng });
          setIsLoadingLocation(false);
          toast({
            title: 'Location Found',
            description: 'Current location has been set successfully.',
            duration: 3000,
          });
        },
        (error) => {
          setIsLoadingLocation(false);
          toast({
            title: 'Location Error',
            description: 'Unable to get current location. Using Manipur as default.',
            variant: 'destructive',
            duration: 3000,
          });
          setSelectedLocation(MANIPUR_COORDS);
          console.error('Error getting current location:', error);
        }
      );
    } else {
      setIsLoadingLocation(false);
      toast({
        title: 'Geolocation Not Supported',
        description: 'Your browser does not support geolocation. Using Manipur as default.',
        variant: 'destructive',
        duration: 3000,
      });
      setSelectedLocation(MANIPUR_COORDS);
    }
  };

  const handleSearchLocationByName = async (searchTerm) => {
    if (!searchTerm.trim() || !window.google) return;
    
    try {
      const geocoder = new window.google.maps.Geocoder();
      geocoder.geocode({ address: searchTerm }, (results, status) => {
        if (status === 'OK' && results[0]) {
          const location = results[0].geometry.location;
          const lat = location.lat();
          const lng = location.lng();
          setSelectedLocation({ lat, lng });
          
          if (searchTerm !== cityName) {
            toast({
              title: 'Location Found',
              description: `Found location: ${results[0].formatted_address}`,
              duration: 3000,
            });
          }
        } else {
          if (searchTerm !== cityName) {
            toast({
              title: 'Location Not Found',
              description: 'Could not find the specified location.',
              variant: 'destructive',
              duration: 3000,
            });
          }
        }
      });
    } catch (error) {
      console.error('Error searching for location:', error);
    }
  };

  const handleSearchLocation = async () => {
    handleSearchLocationByName(searchQuery);
  };

  // Handle map load
  const onMapLoad = useCallback((map) => {
    setIsMapLoaded(true);
    setMapError(null);
    console.log('Map loaded successfully');
  }, []);

  // Handle map load error
  const onMapLoadError = useCallback((error) => {
    console.error('Map failed to load:', error);
    setMapError('Failed to load Google Maps. Please check your API key and internet connection.');
    setIsMapLoaded(false);
  }, []);

  // Validate API key
  if (!googleMapsApiKey || googleMapsApiKey === 'YOUR_GOOGLE_MAPS_API_KEY') {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-red-500" />
              API Key Required
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Google Maps API key is required to display the map. Please add your API key to the environment variables.
            </p>
            <Button onClick={onClose} className="w-full">
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] flex flex-col p-0">
        {/* FIXED HEADER */}
        <div className="flex-shrink-0 p-4 border-b bg-white">
          <DialogHeader className="mb-3">
            <DialogTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Select Location {cityName && `for ${cityName}`}
            </DialogTitle>
          </DialogHeader>
          
          {/* Search and Current Location Controls */}
          <div className="flex gap-2">
            <div className="flex-1 flex gap-2">
              <Input
                placeholder={`Search for a location${cityName ? ` in ${cityName}` : ''}...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1"
                onKeyPress={(e) => e.key === 'Enter' && handleSearchLocation()}
              />
              <Button 
                variant="outline" 
                onClick={handleSearchLocation}
                disabled={!searchQuery.trim()}
                className="flex items-center gap-2"
              >
                <Search className="h-4 w-4" />
              </Button>
            </div>
            <Button 
              variant="outline" 
              onClick={handleGetCurrentLocation}
              disabled={isLoadingLocation}
              className="flex items-center gap-2"
            >
              <Navigation className="h-4 w-4" />
              {isLoadingLocation ? 'Getting...' : 'Current'}
            </Button>
          </div>
        </div>

        {/* REDUCED HEIGHT: Map Container */}
        <div className="flex-1 p-4 overflow-y-auto">
          {mapError ? (
            // Error State with reduced height
            <div className="flex items-center justify-center h-[300px] bg-muted/50 border rounded-lg">
              <div className="text-center p-6">
                <AlertCircle className="h-8 w-8 text-red-500 mx-auto mb-3" />
                <h3 className="text-lg font-semibold mb-2">Map Loading Error</h3>
                <p className="text-sm text-muted-foreground mb-4">{mapError}</p>
                <Button 
                  onClick={() => {
                    setMapError(null);
                    setIsMapLoaded(false);
                  }}
                  variant="outline"
                  size="sm"
                >
                  Retry
                </Button>
              </div>
            </div>
          ) : (
            <div className="relative">
              {/* Loading State */}
              {!isMapLoaded && (
                <div className="absolute inset-0 flex items-center justify-center bg-muted/50 z-10 rounded-lg">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-3"></div>
                    <p className="text-sm text-muted-foreground">Loading Google Maps...</p>
                  </div>
                </div>
              )}
              
              {/* REDUCED HEIGHT: Map Component */}
              <div className="border rounded-lg overflow-hidden">
                <LoadScript 
                  googleMapsApiKey={googleMapsApiKey}
                  libraries={libraries}
                  loadingElement={
                    <div style={{ height: '300px' }} className="flex items-center justify-center">
                      <div className="text-center">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto mb-2"></div>
                        <p className="text-xs">Loading...</p>
                      </div>
                    </div>
                  }
                >
                  <GoogleMap
                    mapContainerStyle={mapContainerStyle}
                    center={selectedLocation}
                    zoom={13}
                    onClick={handleMapClick}
                    onLoad={onMapLoad}
                    onUnmount={() => console.log('Map unmounted')}
                    options={{
                      zoomControl: true,
                      streetViewControl: false,
                      mapTypeControl: false,
                      fullscreenControl: false,
                    }}
                  >
                    <Marker position={selectedLocation} />
                  </GoogleMap>
                </LoadScript>
              </div>
            </div>
          )}
        </div>

        {/* FIXED FOOTER - Reduced padding */}
        <div className="flex-shrink-0 p-4 border-t bg-white">
          {/* Selected Coordinates Display */}
          <div className="grid grid-cols-2 gap-3 mb-3">
            <div>
              <Label className="text-xs font-medium">Latitude</Label>
              <Input 
                value={selectedLocation.lat.toFixed(6)} 
                readOnly 
                className="mt-1 bg-muted text-xs h-8"
              />
            </div>
            <div>
              <Label className="text-xs font-medium">Longitude</Label>
              <Input 
                value={selectedLocation.lng.toFixed(6)} 
                readOnly 
                className="mt-1 bg-muted text-xs h-8"
              />
            </div>
          </div>

          {/* Compact Instructions */}
          <div className="text-xs text-muted-foreground bg-muted/50 p-2 rounded mb-3">
            <p><strong>Instructions:</strong> Click map to select • Search locations • Use "Current" for your location</p>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={onClose} size="sm">
              Cancel
            </Button>
            <Button onClick={handleConfirmLocation} size="sm">
              Confirm Location
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default MapPicker;
