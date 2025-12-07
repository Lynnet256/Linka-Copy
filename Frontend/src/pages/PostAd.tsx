import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../contexts/AuthContext';
import { ProtectedRoute } from '../contexts/AuthContext';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Loading } from '../components/ui/Loading';
import { listingService, ListingCreateRequest } from '../services/listingService';
import { enhancedCategoryService, Category } from '../services/enhancedCategoryService';
import { X, AlertCircle } from 'lucide-react';

// Validation schema
const postAdSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  price: z.number().min(1, 'Price must be greater than 0'),
  categoryId: z.number().min(1, 'Please select a category'),
  listingType: z.enum(['SELL', 'BUY', 'RENT', 'SERVICE', 'JOB', 'EVENT']),
  conditionType: z.enum(['NEW', 'LIKE_NEW', 'GOOD', 'FAIR', 'POOR', 'REFURBISHED']),
  location: z.string().min(2, 'Location is required'),
  city: z.string().min(2, 'City is required'),
  brand: z.string().optional(),
  model: z.string().optional(),
  color: z.string().optional(),
  size: z.string().optional(),
  negotiable: z.boolean(),
  allowOffers: z.boolean(),
  quantityAvailable: z.number().min(1, 'Quantity must be at least 1').optional(),
});

type PostAdFormData = z.infer<typeof postAdSchema>;

function PostAdContent() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<PostAdFormData>({
    resolver: zodResolver(postAdSchema),
    defaultValues: {
      listingType: 'SELL',
      conditionType: 'GOOD',
      negotiable: true,
      allowOffers: false,
    },
  });

  const negotiable = watch('negotiable');
  const allowOffers = watch('allowOffers');

  // Load categories on component mount
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const activeCategoriesResult = await enhancedCategoryService.getActiveCategories();
        const activeCategories = activeCategoriesResult.categories;
        setCategories(activeCategories);
      } catch (error) {
        console.error('Failed to load categories:', error);
      }
    };
    loadCategories();
  }, []);

  // Handle file selection
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length > 10) {
      setError('You can upload maximum 10 images');
      return;
    }

    setSelectedFiles(files);
    
    // Create preview URLs
    const urls = files.map(file => URL.createObjectURL(file));
    setPreviewUrls(urls);

    // Clean up previous URLs
    return () => {
      urls.forEach(url => URL.revokeObjectURL(url));
    };
  };

  // Remove selected file
  const removeFile = (index: number) => {
    const newFiles = selectedFiles.filter((_, i) => i !== index);
    const newUrls = previewUrls.filter((_, i) => i !== index);
    
    setSelectedFiles(newFiles);
    setPreviewUrls(newUrls);
    
    // Revoke the URL
    URL.revokeObjectURL(previewUrls[index]);
  };

  const onSubmit = async (data: PostAdFormData) => {
    if (!user) {
      setError('You must be logged in to post an ad');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const listingData: ListingCreateRequest = {
        ...data,
        district: data.city, // Using city as district for simplicity
        featuredImageIndex: 0,
        autoApproveOffers: false,
        minOrderQuantity: data.quantityAvailable || 1,
      };

      await listingService.createListing(listingData, selectedFiles);
      
      // Redirect to home page after successful submission
      navigate('/', { 
        state: { message: 'Your listing has been posted successfully!' }
      });
    } catch (error: any) {
      console.error('Failed to create listing:', error);
      setError(error.response?.data?.error || 'Failed to post ad. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="max-w-md mx-auto">
          <AlertCircle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-4">Please login to post an ad</h1>
          <p className="text-gray-600 mb-6">
            You need to be logged in to create a new listing.
          </p>
          <Button onClick={() => navigate('/login')}>
            Login to Continue
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Post Your Ad</h1>
        <p className="text-gray-600">
          Fill in the details below to create your listing and reach potential buyers.
        </p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
          <div className="flex">
            <AlertCircle className="h-5 w-5 text-red-400" />
            <div className="ml-3">
              <p className="text-sm text-red-800">{error}</p>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
            <CardDescription>
              Tell us about what you're selling
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <Input
              label="Title"
              placeholder="What are you selling?"
              error={errors.title?.message}
              {...register('title')}
            />

            <div>
              <label className="block text-sm font-medium mb-2">Description</label>
              <textarea
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={4}
                placeholder="Describe your item in detail..."
                {...register('description')}
              />
              {errors.description && (
                <p className="text-red-600 text-sm mt-1">{errors.description.message}</p>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2">Category</label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  {...register('categoryId', { valueAsNumber: true })}
                >
                  <option value="">Select a category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
                {errors.categoryId && (
                  <p className="text-red-600 text-sm mt-1">{errors.categoryId.message}</p>
                )}
              </div>

              <Input
                label="Price (UGX)"
                type="number"
                placeholder="0"
                error={errors.price?.message}
                {...register('price', { valueAsNumber: true })}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2">Listing Type</label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  {...register('listingType')}
                >
                  <option value="SELL">Sell</option>
                  <option value="BUY">Buy</option>
                  <option value="RENT">Rent</option>
                  <option value="SERVICE">Service</option>
                  <option value="JOB">Job</option>
                  <option value="EVENT">Event</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Condition</label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  {...register('conditionType')}
                >
                  <option value="NEW">New</option>
                  <option value="LIKE_NEW">Like New</option>
                  <option value="GOOD">Good</option>
                  <option value="FAIR">Fair</option>
                  <option value="POOR">Poor</option>
                  <option value="REFURBISHED">Refurbished</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Location</CardTitle>
            <CardDescription>
              Where is this item located?
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="City"
                placeholder="e.g., Kampala"
                error={errors.city?.message}
                {...register('city')}
              />
              
              <Input
                label="Area/Location"
                placeholder="e.g., Kampala Central"
                error={errors.location?.message}
                {...register('location')}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Item Details</CardTitle>
            <CardDescription>
              Additional details about your item (optional)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Brand"
                placeholder="e.g., Apple"
                {...register('brand')}
              />
              
              <Input
                label="Model"
                placeholder="e.g., iPhone 14"
                {...register('model')}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Input
                label="Color"
                placeholder="e.g., Black"
                {...register('color')}
              />
              
              <Input
                label="Size"
                placeholder="e.g., Large, 32GB"
                {...register('size')}
              />
            </div>

            <Input
              label="Quantity Available"
              type="number"
              placeholder="1"
              {...register('quantityAvailable', { valueAsNumber: true })}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Photos</CardTitle>
            <CardDescription>
              Add up to 10 photos of your item
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleFileChange}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />

              {previewUrls.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {previewUrls.map((url, index) => (
                    <div key={index} className="relative">
                      <img
                        src={url}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-32 object-cover rounded-md"
                      />
                      <button
                        type="button"
                        onClick={() => removeFile(index)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Listing Options</CardTitle>
            <CardDescription>
              Configure your listing preferences
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-4">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  className="mr-3"
                  {...register('negotiable')}
                />
                <span className="text-sm font-medium">Price is negotiable</span>
              </label>

              <label className="flex items-center">
                <input
                  type="checkbox"
                  className="mr-3"
                  {...register('allowOffers')}
                />
                <span className="text-sm font-medium">Allow offers from buyers</span>
              </label>
            </div>

            {allowOffers && (
              <div className="text-sm text-gray-600">
                <p>Buyers will be able to make offers on your listing.</p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/')}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="flex-1"
          >
            {isSubmitting ? 'Posting...' : 'Post Ad'}
          </Button>
        </div>
      </form>
    </div>
  );
}

export default function PostAd() {
  return (
    <ProtectedRoute requiredAuth={true}>
      <PostAdContent />
    </ProtectedRoute>
  );
}