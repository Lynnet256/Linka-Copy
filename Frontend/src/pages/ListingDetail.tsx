import React, { useState } from 'react';
import { useParams, useNavigate, Link as RouterLink } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Heart, MapPin, Eye, MessageCircle, Phone, Share2, ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { listingService, Listing } from '../services/listingService';
import { enhancedCategoryService } from '../services/enhancedCategoryService';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Loading } from '../components/ui/Loading';

export default function ListingDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showContactModal, setShowContactModal] = useState(false);

  // Fetch listing details
  const { data: listing, isLoading, error } = useQuery(
    ['listing', id],
    () => listingService.getListingById(parseInt(id!)),
    {
      enabled: !!id,
    }
  );

  // Fetch category details
  const { data: category } = useQuery(
    ['category', listing?.categoryId],
    () => enhancedCategoryService.getCategoryById(listing!.categoryId),
    {
      enabled: !!listing?.categoryId,
    }
  );

  // Toggle favorite mutation
  const favoriteMutation = useMutation(
    (listingId: number) => listingService.toggleFavorite(listingId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['listing', id]);
      },
    }
  );

  // Contact increment mutation
  const contactMutation = useMutation(
    (listingId: number) => listingService.incrementContactCount(listingId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['listing', id]);
      },
    }
  );

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-UG', {
      style: 'currency',
      currency: 'UGX',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-UG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getImageUrl = (imageName: string) => {
    // If imageName is already a full URL, use it directly
    if (imageName.startsWith('http://') || imageName.startsWith('https://')) {
      return imageName;
    }
    // Otherwise, construct the upload URL
    return `${import.meta.env.VITE_UPLOAD_BASE_URL || '/api/uploads'}/listings/${listing?.id}/${imageName}`;
  };

  const getAllImages = () => {
    if (!listing) return [];
    
    const images = [];
    if (listing.mainImage) {
      images.push(listing.mainImage);
    }
    if (listing.imageUrls) {
      images.push(...listing.imageUrls);
    }
    return [...new Set(images)]; // Remove duplicates
  };

  const handleFavorite = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    favoriteMutation.mutate(parseInt(id!));
  };

  const handleContact = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    contactMutation.mutate(parseInt(id!));
    setShowContactModal(true);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: listing?.title,
          text: listing?.description,
          url: window.location.href,
        });
      } catch (error) {
        console.log('Error sharing:', error);
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  const getConditionColor = (condition: string) => {
    switch (condition) {
      case 'NEW':
        return 'bg-green-100 text-green-800';
      case 'LIKE_NEW':
        return 'bg-blue-100 text-blue-800';
      case 'GOOD':
        return 'bg-yellow-100 text-yellow-800';
      case 'FAIR':
        return 'bg-orange-100 text-orange-800';
      case 'POOR':
        return 'bg-red-100 text-red-800';
      case 'REFURBISHED':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getListingTypeColor = (type: string) => {
    switch (type) {
      case 'SELL':
        return 'bg-blue-500 text-white';
      case 'BUY':
        return 'bg-green-500 text-white';
      case 'RENT':
        return 'bg-purple-500 text-white';
      case 'SERVICE':
        return 'bg-indigo-500 text-white';
      case 'JOB':
        return 'bg-orange-500 text-white';
      case 'EVENT':
        return 'bg-pink-500 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  const nextImage = () => {
    const images = getAllImages();
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    const images = getAllImages();
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center min-h-64">
          <Loading size="lg" text="Loading listing..." />
        </div>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Listing Not Found</h1>
          <p className="text-gray-600 mb-6">The listing you're looking for doesn't exist.</p>
          <Button onClick={() => navigate('/')}>
            Back to Home
          </Button>
        </div>
      </div>
    );
  }

  const images = getAllImages();

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-600 mb-6">
        <RouterLink to="/" className="hover:text-blue-600">Home</RouterLink>
        <span>/</span>
        <RouterLink to="/categories" className="hover:text-blue-600">Categories</RouterLink>
        <span>/</span>
        {category && (
          <>
            <RouterLink to={`/category/${category.slug}`} className="hover:text-blue-600">
              {category.name}
            </RouterLink>
            <span>/</span>
          </>
        )}
        <span className="text-gray-900 font-medium truncate">{listing.title}</span>
      </div>

      {/* Back button */}
      <Button
        variant="outline"
        onClick={() => navigate(-1)}
        className="mb-6 flex items-center gap-2"
      >
        <ArrowLeft size={16} />
        Back
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Images */}
        <div className="lg:col-span-2">
          <div className="relative bg-white rounded-lg shadow-md overflow-hidden">
            {/* Listing type badge */}
            <div className={`absolute top-4 left-4 z-10 px-3 py-1 rounded-full text-sm font-medium ${getListingTypeColor(listing.listingType)}`}>
              {listing.listingType}
            </div>

            {/* Favorite button */}
            <button
              onClick={handleFavorite}
              className="absolute top-4 right-4 z-10 p-3 bg-white rounded-full shadow-md hover:shadow-lg transition-shadow"
            >
              <Heart
                size={20}
                className="text-gray-400 hover:text-red-500"
              />
            </button>

            {/* Main image */}
            {images.length > 0 ? (
              <div className="relative">
                <img
                  src={getImageUrl(images[currentImageIndex])}
                  alt={listing.title}
                  className="w-full h-96 object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = '/placeholder-image.jpg';
                  }}
                />
                
                {/* Image navigation */}
                {images.length > 1 && (
                  <>
                    <button
                      onClick={prevImage}
                      className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-75"
                    >
                      <ChevronLeft size={24} />
                    </button>
                    <button
                      onClick={nextImage}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-75"
                    >
                      <ChevronRight size={24} />
                    </button>
                  </>
                )}

                {/* Image indicators */}
                {images.length > 1 && (
                  <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
                    {images.map((_, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentImageIndex(index)}
                        className={`w-2 h-2 rounded-full ${
                          index === currentImageIndex ? 'bg-white' : 'bg-white bg-opacity-50'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="w-full h-96 bg-gray-200 flex items-center justify-center">
                <span className="text-gray-500">No images available</span>
              </div>
            )}
          </div>

          {/* Image thumbnails */}
          {images.length > 1 && (
            <div className="mt-4 flex gap-2 overflow-x-auto">
              {images.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentImageIndex(index)}
                  className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 ${
                    index === currentImageIndex ? 'border-blue-500' : 'border-gray-200'
                  }`}
                >
                  <img
                    src={getImageUrl(image)}
                    alt={`Thumbnail ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Column - Details */}
        <div className="lg:col-span-1">
          <div className="space-y-6">
            {/* Title and Price */}
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">{listing.title}</h1>
              
              {/* Price */}
              <div className="mb-4">
                <div className="text-3xl font-bold text-green-600">
                  {formatPrice(listing.price)}
                  {listing.originalPrice && listing.originalPrice > listing.price && (
                    <span className="text-lg text-gray-500 line-through ml-3">
                      {formatPrice(listing.originalPrice)}
                    </span>
                  )}
                </div>
                {listing.negotiable && (
                  <span className="text-sm text-yellow-600 font-medium">Negotiable</span>
                )}
              </div>

              {/* Condition and Status */}
              <div className="flex gap-2 mb-4">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getConditionColor(listing.conditionType)}`}>
                  {listing.conditionType.replace('_', ' ')}
                </span>
                <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">
                  {listing.status}
                </span>
              </div>

              {/* Stats */}
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-1">
                  <Eye size={16} />
                  <span>{listing.viewCount} views</span>
                </div>
                <div className="flex items-center gap-1">
                  <Heart size={16} />
                  <span>{listing.favoriteCount} favorites</span>
                </div>
              </div>
            </div>

            {/* Location */}
            {(listing.city || listing.location) && (
              <Card>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 text-gray-600">
                    <MapPin size={16} />
                    <span>
                      {listing.city}{listing.location && `, ${listing.location}`}
                      {listing.district && `, ${listing.district}`}
                    </span>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Item Details */}
            <Card>
              <CardHeader>
                <CardTitle>Item Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {category && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Category:</span>
                    <span className="font-medium">{category.name}</span>
                  </div>
                )}
                {listing.brand && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Brand:</span>
                    <span className="font-medium">{listing.brand}</span>
                  </div>
                )}
                {listing.model && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Model:</span>
                    <span className="font-medium">{listing.model}</span>
                  </div>
                )}
                {listing.color && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Color:</span>
                    <span className="font-medium">{listing.color}</span>
                  </div>
                )}
                {listing.size && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Size:</span>
                    <span className="font-medium">{listing.size}</span>
                  </div>
                )}
                {listing.quantityAvailable && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Available:</span>
                    <span className="font-medium">{listing.quantityAvailable}</span>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Seller Info */}
            {listing.seller && (
              <Card>
                <CardHeader>
                  <CardTitle>Seller Information</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <div className="w-16 h-16 bg-gray-200 rounded-full mx-auto mb-3 flex items-center justify-center">
                      <span className="text-2xl font-bold text-gray-600">
                        {listing.seller.firstName[0]}{listing.seller.lastName[0]}
                      </span>
                    </div>
                    <h3 className="font-semibold text-lg">
                      {listing.seller.firstName} {listing.seller.lastName}
                    </h3>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Action Buttons */}
            <div className="space-y-3">
              <Button
                onClick={handleContact}
                className="w-full flex items-center justify-center gap-2"
                size="lg"
              >
                <MessageCircle size={20} />
                Contact Seller
              </Button>
              
              <Button
                variant="outline"
                onClick={handleShare}
                className="w-full flex items-center justify-center gap-2"
              >
                <Share2 size={20} />
                Share Listing
              </Button>
            </div>

            {/* Posted date */}
            <div className="text-center text-sm text-gray-500">
              Posted on {formatDate(listing.createdAt)}
            </div>
          </div>
        </div>
      </div>

      {/* Description */}
      {listing.description && (
        <div className="mt-8">
          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 whitespace-pre-wrap">{listing.description}</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Contact Modal */}
      {showContactModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="max-w-md w-full mx-4">
            <CardHeader>
              <CardTitle>Contact Seller</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-gray-600">
                  Contact the seller for more information about "{listing.title}".
                </p>
                <div className="space-y-2">
                  <Button variant="outline" className="w-full justify-start">
                    <Phone size={16} className="mr-2" />
                    Call Seller
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <MessageCircle size={16} className="mr-2" />
                    Send Message
                  </Button>
                </div>
                <Button
                  variant="outline"
                  onClick={() => setShowContactModal(false)}
                  className="w-full"
                >
                  Close
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}