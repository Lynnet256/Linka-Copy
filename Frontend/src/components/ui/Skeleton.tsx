import React from 'react';
import { cn } from '../../lib/utils';

// Base skeleton component
interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  count?: number;
  lines?: number;
}

const Skeleton: React.FC<SkeletonProps> = ({ 
  className, 
  count = 1, 
  lines = 1, 
  ...props 
}) => {
  if (count > 1) {
    return (
      <div className="space-y-2" {...props}>
        {Array.from({ length: count }).map((_, i) => (
          <Skeleton key={i} lines={lines} />
        ))}
      </div>
    );
  }

  if (lines > 1) {
    return (
      <div className="space-y-2" {...props}>
        {Array.from({ length: lines }).map((_, i) => (
          <div
            key={i}
            className={cn(
              'h-4 bg-gray-200 rounded animate-pulse',
              i === lines - 1 ? 'w-3/4' : 'w-full',
              className
            )}
          />
        ))}
      </div>
    );
  }

  return (
    <div
      className={cn('h-4 bg-gray-200 rounded animate-pulse', className)}
      {...props}
    />
  );
};

// Card skeleton for listing cards
export const CardSkeleton: React.FC = () => (
  <div className="bg-white rounded-lg shadow-md overflow-hidden">
    {/* Image skeleton */}
    <div className="h-48 bg-gray-200 animate-pulse" />
    
    {/* Content skeleton */}
    <div className="p-4">
      {/* Title */}
      <Skeleton className="h-6 w-3/4 mb-2" />
      
      {/* Price */}
      <Skeleton className="h-5 w-1/2 mb-3" />
      
      {/* Description lines */}
      <Skeleton lines={2} className="mb-3" />
      
      {/* Location */}
      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-4 w-4" />
      </div>
    </div>
  </div>
);

// List skeleton for category lists
export const ListSkeleton: React.FC<{ items?: number }> = ({ items = 5 }) => (
  <div className="space-y-4">
    {Array.from({ length: items }).map((_, i) => (
      <div key={i} className="flex items-center space-x-4 p-4 bg-white rounded-lg shadow">
        {/* Icon skeleton */}
        <div className="h-12 w-12 bg-gray-200 rounded-full animate-pulse" />
        
        {/* Text skeleton */}
        <div className="flex-1">
          <Skeleton className="h-5 w-1/2 mb-1" />
          <Skeleton className="h-4 w-2/3" />
        </div>
        
        {/* Arrow skeleton */}
        <Skeleton className="h-5 w-5" />
      </div>
    ))}
  </div>
);

// Profile skeleton
export const ProfileSkeleton: React.FC = () => (
  <div className="bg-white rounded-lg shadow p-6">
    <div className="flex items-center space-x-4 mb-6">
      {/* Avatar skeleton */}
      <div className="h-20 w-20 bg-gray-200 rounded-full animate-pulse" />
      
      {/* Name and info skeleton */}
      <div className="flex-1">
        <Skeleton className="h-6 w-1/3 mb-2" />
        <Skeleton className="h-4 w-1/2 mb-2" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    </div>
    
    {/* Stats skeleton */}
    <div className="grid grid-cols-3 gap-4 mb-6">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="text-center">
          <Skeleton className="h-6 w-12 mx-auto mb-1" />
          <Skeleton className="h-4 w-16 mx-auto" />
        </div>
      ))}
    </div>
    
    {/* Description skeleton */}
    <Skeleton lines={3} />
  </div>
);

// Form skeleton
export const FormSkeleton: React.FC<{ fields?: number }> = ({ fields = 4 }) => (
  <div className="bg-white rounded-lg shadow p-6">
    {Array.from({ length: fields }).map((_, i) => (
      <div key={i} className="mb-4">
        <Skeleton className="h-4 w-1/4 mb-2" />
        <Skeleton className="h-10 w-full" />
      </div>
    ))}
    
    {/* Button skeleton */}
    <Skeleton className="h-10 w-1/3 mt-6" />
  </div>
);

// Table skeleton
export const TableSkeleton: React.FC<{ 
  rows?: number; 
  columns?: number; 
}> = ({ rows = 5, columns = 4 }) => (
  <div className="bg-white rounded-lg shadow overflow-hidden">
    {/* Header skeleton */}
    <div className="bg-gray-50 px-6 py-3 border-b">
      <div className="grid" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
        {Array.from({ length: columns }).map((_, i) => (
          <Skeleton key={i} className="h-4" />
        ))}
      </div>
    </div>
    
    {/* Row skeletons */}
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="px-6 py-4 border-b">
        <div className="grid" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
          {Array.from({ length: columns }).map((_, j) => (
            <Skeleton key={j} className="h-4" />
          ))}
        </div>
      </div>
    ))}
  </div>
);

// Navigation skeleton
export const NavbarSkeleton: React.FC = () => (
  <nav className="bg-white shadow-sm border-b">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex justify-between items-center h-16">
        {/* Logo skeleton */}
        <Skeleton className="h-8 w-32" />
        
        {/* Search skeleton */}
        <div className="hidden md:block flex-1 max-w-lg mx-8">
          <Skeleton className="h-10 w-full" />
        </div>
        
        {/* User menu skeleton */}
        <div className="flex items-center space-x-4">
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-8 w-8 rounded-full" />
        </div>
      </div>
    </div>
  </nav>
);

// Search results skeleton
export const SearchResultsSkeleton: React.FC<{ results?: number }> = ({ results = 6 }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    {Array.from({ length: results }).map((_, i) => (
      <CardSkeleton key={i} />
    ))}
  </div>
);

// Category page skeleton
export const CategoryPageSkeleton: React.FC = () => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    {/* Category header */}
    <div className="mb-8">
      <Skeleton className="h-8 w-1/3 mb-2" />
      <Skeleton className="h-5 w-2/3" />
    </div>
    
    {/* Filters skeleton */}
    <div className="bg-white rounded-lg shadow p-6 mb-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-10" />
        ))}
      </div>
    </div>
    
    {/* Results skeleton */}
    <SearchResultsSkeleton />
  </div>
);

// Listing detail skeleton
export const ListingDetailSkeleton: React.FC = () => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Image gallery skeleton */}
      <div>
        <Skeleton className="h-96 w-full mb-4" />
        <div className="grid grid-cols-4 gap-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      </div>
      
      {/* Listing info skeleton */}
      <div>
        <Skeleton className="h-8 w-3/4 mb-4" />
        <Skeleton className="h-6 w-1/2 mb-6" />
        
        <div className="space-y-4">
          <Skeleton lines={3} />
          
          <div className="grid grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i}>
                <Skeleton className="h-4 w-1/2 mb-1" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            ))}
          </div>
        </div>
        
        {/* Contact button skeleton */}
        <Skeleton className="h-12 w-full mt-6" />
      </div>
    </div>
    
    {/* Seller info skeleton */}
    <div className="mt-8">
      <ProfileSkeleton />
    </div>
  </div>
);

export { Skeleton };
export type { SkeletonProps };