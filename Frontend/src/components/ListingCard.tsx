import React from 'react';
import { Link } from 'react-router-dom';
import { Listing } from '../services/listingService';
import { Card } from './ui/Card';
import { Heart, MapPin, Eye } from 'lucide-react';

interface ListingCardProps {
  listing: Listing;
  onFavorite?: (listingId: number) => void;
  isFavorited?: boolean;
}

export default function ListingCard({ listing, onFavorite, isFavorited }: ListingCardProps) {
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
      month: 'short',
      day: 'numeric',
    });
  };

  const getImageUrl = () => {
    if (listing.mainImage) {
      // If mainImage is already a full URL, use it directly
      if (listing.mainImage.startsWith('http://') || listing.mainImage.startsWith('https://')) {
        return listing.mainImage;
      }
      // Otherwise, construct the upload URL
      return `${import.meta.env.VITE_UPLOAD_BASE_URL || '/api/uploads'}/listings/${listing.id}/${listing.mainImage}`;
    }
    if (listing.imageUrls && listing.imageUrls.length > 0) {
      const firstImage = listing.imageUrls[0];
      // If first image is already a full URL, use it directly
      if (firstImage.startsWith('http://') || firstImage.startsWith('https://')) {
        return firstImage;
      }
      // Otherwise, construct the upload URL
      return `${import.meta.env.VITE_UPLOAD_BASE_URL || '/api/uploads'}/listings/${listing.id}/${firstImage}`;
    }
    return 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop&crop=center'; // Fallback image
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

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-300">
      <Link to={`/listing/${listing.id}`} className="block">
        <div className="relative">
          <img
            src={getImageUrl()}
            alt={listing.title}
            className="w-full h-48 object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop&crop=center';
            }}
          />
          
          {/* Listing type badge */}
          <div className={`absolute top-2 left-2 px-2 py-1 rounded-full text-xs font-medium ${getListingTypeColor(listing.listingType)}`}>
            {listing.listingType}
          </div>

          {/* Favorite button */}
          {onFavorite && (
            <button
              onClick={(e) => {
                e.preventDefault();
                onFavorite(listing.id);
              }}
              className="absolute top-2 right-2 p-2 bg-white rounded-full shadow-md hover:shadow-lg transition-shadow"
            >
              <Heart
                size={16}
                className={isFavorited ? 'text-red-500 fill-current' : 'text-gray-400'}
              />
            </button>
          )}

          {/* Condition badge */}
          <div className={`absolute bottom-2 left-2 px-2 py-1 rounded-full text-xs font-medium ${getConditionColor(listing.conditionType)}`}>
            {listing.conditionType.replace('_', ' ')}
          </div>
        </div>
      </Link>

      <div className="p-4">
        <Link to={`/listing/${listing.id}`}>
          <h3 className="font-semibold text-lg mb-2 line-clamp-2 hover:text-blue-600 transition-colors">
            {listing.title}
          </h3>
        </Link>

        {listing.description && (
          <p className="text-gray-600 text-sm mb-3 line-clamp-2">
            {listing.description}
          </p>
        )}

        <div className="flex items-center justify-between mb-3">
          <div className="text-xl font-bold text-green-600">
            {formatPrice(listing.price)}
            {listing.originalPrice && listing.originalPrice > listing.price && (
              <span className="text-sm text-gray-500 line-through ml-2">
                {formatPrice(listing.originalPrice)}
              </span>
            )}
          </div>
          
          {listing.negotiable && (
            <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full">
              Negotiable
            </span>
          )}
        </div>

        {/* Location */}
        {(listing.city || listing.location) && (
          <div className="flex items-center text-gray-500 text-sm mb-2">
            <MapPin size={14} className="mr-1" />
            <span>
              {listing.city}{listing.location && `, ${listing.location}`}
            </span>
          </div>
        )}

        {/* Item details */}
        <div className="flex flex-wrap gap-1 mb-3">
          {listing.brand && (
            <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
              {listing.brand}
            </span>
          )}
          {listing.model && (
            <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
              {listing.model}
            </span>
          )}
          {listing.color && (
            <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
              {listing.color}
            </span>
          )}
        </div>

        {/* Stats */}
        <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t">
          <div className="flex items-center">
            <Eye size={14} className="mr-1" />
            <span>{listing.viewCount} views</span>
          </div>
          <span>{formatDate(listing.createdAt)}</span>
        </div>
      </div>
    </Card>
  );
}