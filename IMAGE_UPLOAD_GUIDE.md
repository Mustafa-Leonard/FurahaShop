# Image Upload Implementation Guide

## Overview
The image upload feature has been successfully implemented for the Admin Products management panel. Users can now upload product images instead of entering image URLs.

## Changes Made

### Frontend Changes

#### 1. **AdminProducts.jsx** (`frontend/src/pages/AdminProducts.jsx`)
- **Added state management for image preview:**
  - `imagePreview`: Stores the data URL for image preview display
  - Modified `formData.image`: Changed from string to File object

- **Added image handling functions:**
  - `handleImageChange()`: Handles file selection, validation, and preview creation
    - Validates file type (must be image)
    - Validates file size (max 5MB)
    - Creates preview using FileReader API
  - `removeImage()`: Removes selected image from form

- **Updated form submission:**
  - Now uses `API.createProductWithFile()` and `API.updateProductWithFile()`
  - Passes FormData instead of JSON for multipart/form-data requests

- **Updated product form:**
  - Replaced text input with file upload input
  - Added image preview display with remove button
  - Shows selected filename
  - Integrated Upload icon from lucide-react

- **Updated product table:**
  - Added Image column as first column
  - Displays product thumbnail using `product.main_image` field
  - Shows "No Image" placeholder if image missing

#### 2. **api.js** (`frontend/src/utils/api.js`)
- **Added new methods:**
  - `createProductWithFile(formData)`: Handles file upload for new products
  - `updateProductWithFile(productId, formData)`: Handles file upload for product updates

- **Key features:**
  - Maps frontend `image` field to backend `main_image` field
  - Sends multipart/form-data request (not JSON)
  - Preserves authentication token in headers
  - Proper error handling with user-friendly messages

### Backend Changes

#### 1. **config/urls.py** (`backend/config/urls.py`)
- Added media file serving for development:
  ```python
  if settings.DEBUG:
      urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
  ```

#### 2. **Existing Backend Configuration** (Already in place)
- **models.py**: Product model already has `main_image = models.ImageField(upload_to='products/')`
- **serializers.py**: ProductSerializer already includes `main_image` field
- **settings.py**: MEDIA_URL and MEDIA_ROOT already configured
- **views.py**: ViewSets already support multipart/form-data

## How to Test

### 1. **Admin Login**
- Navigate to `http://localhost:5173/admin`
- Enter credentials:
  - Username: `Mustafa`
  - Password: `mustafa372`

### 2. **Test Image Upload**
1. Click "Manage Products" or navigate to `/admin/products`
2. Click "Add Product" button
3. Fill in product details:
   - Product Name: Enter any name
   - Category: Select a category
   - Price: Enter price (KES)
   - Stock: Enter quantity
   - Description: Enter description
4. **Upload Image:**
   - Click on the upload area (dashed border box)
   - Select an image file from your computer
   - Image preview should appear immediately
   - Filename should display below the preview
5. Click "Create Product" button
6. Success message should appear
7. Verify the product appears in the table with the uploaded image thumbnail

### 3. **Test Image Edit**
1. Click the Edit button (pencil icon) on any product
2. Change the product details
3. Click on the preview image area or upload box to replace the image
4. Select a new image file
5. Preview should update
6. Click "Update Product"
7. Verify changes are saved with new image

### 4. **Test Image Removal**
1. Edit a product with an existing image
2. Click the X button on the image preview
3. The preview disappears
4. Click "Update Product"
5. Product image should be cleared (shows "No Image" in table)

## Technical Details

### Frontend to Backend Field Mapping
```
Frontend Form → Backend API
image (File)  → main_image (ImageField)
```

### Image Storage
- **Location:** `backend/media/products/`
- **Auto-created:** Django creates directories automatically
- **URL Format:** `/media/products/filename.jpg`
- **Full URL:** `http://localhost:8000/media/products/filename.jpg`

### Validation
**Frontend:**
- File type must be image (jpeg, png, gif, etc.)
- File size must be less than 5MB
- Real-time error messages shown to user

**Backend:**
- Django's ImageField validates image format
- Stores file with unique timestamp-based names

### File Size Limits
- Frontend limit: 5MB (configurable in `handleImageChange()`)
- Backend limit: Django default (typically 2.5GB)

## Troubleshooting

### Images not showing
1. **Check backend is running:** `python manage.py runserver`
2. **Check media serving:** Verify `/media/` URL returns image
3. **Check full URL:** Images should be at `http://localhost:8000/media/products/...`

### Upload fails with error
1. **Check file type:** Must be valid image format
2. **Check file size:** Must be less than 5MB
3. **Check server logs:** Look for validation errors
4. **Check token:** Ensure user is authenticated (admin logged in)

### Image preview not showing after selection
1. **Browser console:** Check for JavaScript errors
2. **FileReader API:** Ensure browser supports FileReader
3. **Try different image:** Some formats might have issues

## File Locations Summary

```
Frontend Files:
- frontend/src/pages/AdminProducts.jsx (Form UI, image handling)
- frontend/src/utils/api.js (API methods, FormData handling)

Backend Files:
- backend/config/urls.py (Media file serving)
- backend/config/settings.py (MEDIA_URL, MEDIA_ROOT)
- backend/apps/products/models.py (Product.main_image field)
- backend/apps/products/serializers.py (ProductSerializer)
- backend/apps/products/views.py (ProductViewSet)

Uploaded Images:
- backend/media/products/ (Directory created automatically)
```

## Future Enhancements

1. **Multiple Images:** Add support for multiple images per product
2. **Image Cropping:** Add crop/resize functionality before upload
3. **Drag & Drop:** Implement drag-and-drop file upload
4. **Image Optimization:** Compress images automatically
5. **CDN Integration:** Store images on external CDN
6. **Category Icons:** Add image upload for categories
7. **Vendor Products:** Extend to vendor product management

## API Endpoints Used

### Product Management
- `POST /api/vendors/products/` - Create product with image
- `PUT /api/vendors/products/{id}/` - Update product with image
- `DELETE /api/vendors/products/{id}/` - Delete product

### Media Serving
- `GET /media/products/{filename}` - Get uploaded image (served directly)

## Security Notes

1. **Authentication:** All file uploads require admin authentication (Token auth)
2. **CORS:** Frontend localhost:5173 allowed to upload to backend
3. **File Validation:** 
   - Frontend: File type and size validation
   - Backend: Django ImageField validation
4. **Media Storage:** Files stored in `backend/media/` directory (not in git)

---

**Implementation Date:** 2024
**Status:** ✅ Complete and functional
