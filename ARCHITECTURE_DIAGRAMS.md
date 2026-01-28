# Image Upload Feature - Architecture & Flow Diagrams

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        BROWSER (React)                          │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              AdminProducts Component                      │  │
│  │                                                           │  │
│  │  State:                                                   │  │
│  │  - formData { name, price, category, image: File }      │  │
│  │  - imagePreview: string (data URL)                       │  │
│  │                                                           │  │
│  │  Handlers:                                               │  │
│  │  - handleImageChange() → Validate & preview             │  │
│  │  - removeImage() → Clear selection                       │  │
│  │  - handleAddProduct() → Create/Update with file         │  │
│  │                                                           │  │
│  │  UI:                                                      │  │
│  │  - File input (hidden)                                   │  │
│  │  - Upload area (click-able)                              │  │
│  │  - Image preview                                         │  │
│  │  - Product table with thumbnails                         │  │
│  └──────────────────────────────────────────────────────────┘  │
│                             ↓                                    │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              API Layer (api.js)                           │  │
│  │                                                           │  │
│  │  createProductWithFile(formData)                          │  │
│  │  - Map: image → main_image                               │  │
│  │  - Create: FormData object                               │  │
│  │  - POST: /api/vendors/products/                          │  │
│  │                                                           │  │
│  │  updateProductWithFile(id, formData)                      │  │
│  │  - Map: image → main_image                               │  │
│  │  - Create: FormData object                               │  │
│  │  - PUT: /api/vendors/products/{id}/                      │  │
│  └──────────────────────────────────────────────────────────┘  │
│                             ↓                                    │
│                    HTTP Request                                  │
│              multipart/form-data                                │
│                 + Token Auth Header                             │
└─────────────────────────────────────────────────────────────────┘
                               ↓
┌─────────────────────────────────────────────────────────────────┐
│                     DJANGO SERVER                               │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              URL Routing                                 │  │
│  │  /api/vendors/products/          (POST - create)        │  │
│  │  /api/vendors/products/{id}/     (PUT - update)         │  │
│  │  /media/products/                (GET - serve files)    │  │
│  └──────────────────────────────────────────────────────────┘  │
│                             ↓                                    │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │           ProductViewSet (REST Framework)                │  │
│  │                                                           │  │
│  │  - Validate authentication (Token)                       │  │
│  │  - Accept multipart/form-data                            │  │
│  │  - Pass to serializer                                    │  │
│  └──────────────────────────────────────────────────────────┘  │
│                             ↓                                    │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │         ProductSerializer                                │  │
│  │                                                           │  │
│  │  Fields:                                                 │  │
│  │  - name (CharField)                                      │  │
│  │  - price (DecimalField)                                  │  │
│  │  - main_image (ImageField)  ← File uploaded here        │  │
│  │  - category (ForeignKey)                                 │  │
│  │  - ...                                                   │  │
│  └──────────────────────────────────────────────────────────┘  │
│                             ↓                                    │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │      Product Model                                       │  │
│  │                                                           │  │
│  │  main_image: ImageField(upload_to='products/')          │  │
│  │  - Django handles file storage                           │  │
│  │  - Generates unique filename                             │  │
│  │  - Stores in: backend/media/products/                    │  │
│  └──────────────────────────────────────────────────────────┘  │
│                             ↓                                    │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              File System                                 │  │
│  │                                                           │  │
│  │  backend/media/products/                                 │  │
│  │  ├── image_1.jpg                                         │  │
│  │  ├── image_2.png                                         │  │
│  │  └── image_3.gif                                         │  │
│  └──────────────────────────────────────────────────────────┘  │
│                             ↓                                    │
│         Returns: {id, name, main_image: URL, ...}              │
└─────────────────────────────────────────────────────────────────┘
                               ↓
┌─────────────────────────────────────────────────────────────────┐
│                    BROWSER (Display)                             │
│                                                                 │
│  Product Table:                                                 │
│  ┌────┬──────────┬──────────┬────────┬────────────────────────┐ │
│  │Img │  Name    │Category  │ Price  │     Actions            │ │
│  ├────┼──────────┼──────────┼────────┼────────────────────────┤ │
│  │[🖼] │Product 1 │Electronics│ 5000  │ [Edit] [Delete]       │ │
│  │    │          │          │        │                        │ │
│  │[🖼] │Product 2 │Clothing  │ 2500  │ [Edit] [Delete]       │ │
│  │    │          │          │        │                        │ │
│  └────┴──────────┴──────────┴────────┴────────────────────────┘ │
│                                                                 │
│  Images served from: /media/products/...                        │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📤 File Upload Flow

```
START: User Actions
   │
   ├─ Click upload area
   │  └─ File picker dialog opens
   │     └─ User selects image
   │        └─ handleImageChange() triggered
   │
   ├─ VALIDATION PHASE
   │  ├─ Check: file.type.startsWith('image/')
   │  │  ├─ YES → Continue
   │  │  └─ NO → Show error "Invalid file type"
   │  │
   │  └─ Check: file.size < 5MB
   │     ├─ YES → Continue
   │     └─ NO → Show error "File too large"
   │
   ├─ PREVIEW PHASE
   │  ├─ Create FileReader
   │  ├─ Read file as Data URL
   │  ├─ Display in preview area
   │  └─ Show filename below preview
   │
   ├─ STATE MANAGEMENT
   │  ├─ formData.image = File object
   │  └─ imagePreview = Data URL string
   │
   ├─ USER ACTION
   │  └─ Click "Create Product"
   │
   ├─ FORM SUBMISSION
   │  ├─ handleAddProduct() triggered
   │  ├─ Validate form fields
   │  ├─ Create FormData object
   │  ├─ Map: image → main_image
   │  └─ Call API.createProductWithFile()
   │
   ├─ API REQUEST
   │  ├─ Method: POST
   │  ├─ URL: /api/vendors/products/
   │  ├─ Content-Type: multipart/form-data
   │  ├─ Headers: Authorization Token
   │  ├─ Body: FormData with file
   │  │
   │  └─ FETCH RESPONSE
   │     ├─ Status 201 Created
   │     ├─ Response: {id, main_image: "/media/products/..."}
   │     └─ Continue
   │
   ├─ SUCCESS HANDLING
   │  ├─ Show: "Product created successfully!"
   │  ├─ Reset form
   │  ├─ Clear preview
   │  └─ Fetch updated product list
   │
   ├─ DISPLAY UPDATE
   │  ├─ Fetch products from API
   │  ├─ For each product:
   │  │  └─ Display main_image as thumbnail
   │  │     └─ Image loaded from /media/products/...
   │  │
   │  └─ Show in product table
   │
   END: Image displayed in table ✅
```

---

## 🔄 Data Transformation

### Frontend State
```javascript
formData = {
  name: "Laptop",
  description: "Gaming laptop",
  price: "50000",
  category: "5",
  stock: "10",
  image: File {
    name: "gaming-laptop.jpg"
    size: 2500000
    type: "image/jpeg"
  }
}

imagePreview = "data:image/jpeg;base64,/9j/4AAQSkZJRg..."
```

### FormData Transformation
```javascript
FormData {
  name: "Laptop"
  description: "Gaming laptop"
  price: "50000"
  category: "5"
  stock: "10"
  main_image: File { ... }  // Renamed from 'image'
}
```

### API Response
```json
{
  "product_id": "abc123-def456",
  "id": 1,
  "name": "Laptop",
  "description": "Gaming laptop",
  "price": "50000.00",
  "category": 5,
  "quantity_in_stock": 10,
  "main_image": "/media/products/gaming-laptop_abc123.jpg",
  "vendor": 1,
  "vendor_name": "Mustafa Store",
  "category_name": "Electronics",
  "created_at": "2024-01-15T10:30:00Z",
  "updated_at": "2024-01-15T10:30:00Z"
}
```

### Display in Table
```
Product: Laptop
Thumbnail URL: http://localhost:8000/media/products/gaming-laptop_abc123.jpg
                └─ Image loaded and displayed 48x48px
```

---

## 🔀 Component Interaction Diagram

```
┌─────────────────────┐
│  AdminProducts.jsx  │
├─────────────────────┤
│ State:              │
│ ├─ formData         │  ◄──┐
│ ├─ imagePreview     │     │
│ ├─ products[]       │     │
│ └─ ...              │     │
│                     │     │
│ Render:             │     │
│ ├─ Form             │─────┼─────► File Input
│ │ ├─ Name Input     │     │       <input type="file">
│ │ ├─ Image Upload ──┼─────┤
│ │ └─ Submit         │     │
│ │                   │     │
│ ├─ Table            │     │
│ │ └─ Image          │─────┘
│ │    Thumbnails
│ │                   │
│ └─ Preview area     │
│    └─ Image preview │
│       + X button    │
└─────────────────────┘
         │
         │ handleImageChange()
         │ handleAddProduct()
         │ removeImage()
         ▼
┌─────────────────────┐
│   api.js            │
├─────────────────────┤
│ createProductWithFile()
│ ├─ Map image→main_image
│ ├─ Create FormData
│ ├─ POST request
│ └─ Return response
│                     │
│ updateProductWithFile()
│ ├─ Map image→main_image
│ ├─ Create FormData
│ ├─ PUT request
│ └─ Return response
└─────────────────────┘
         │
         │ HTTP Request
         │ multipart/form-data
         ▼
┌─────────────────────┐
│  Django Backend     │
├─────────────────────┤
│ POST /api/vendors/  │
│      products/      │
│                     │
│ - Authenticate      │
│ - Deserialize       │
│ - Store file        │
│ - Save to DB        │
│ - Return JSON       │
│                     │
│ Response JSON:      │
│ {                   │
│  main_image:        │
│  "/media/products.."│
│ }                   │
└─────────────────────┘
```

---

## 📊 State Management Flow

```
Initial State:
formData.image = null
imagePreview = ""

User selects file:
│
├─ handleImageChange(event)
│  ├─ Get file from input
│  ├─ Validate (type, size)
│  ├─ Create preview (FileReader)
│  ├─ setFormData({ image: File })
│  └─ setImagePreview(dataUrl)
│
└─ Render with preview

Updated State:
formData.image = File { name: "photo.jpg" }
imagePreview = "data:image/jpeg;base64,..."

User clicks X to remove:
│
├─ removeImage()
│  ├─ setImagePreview("")
│  └─ setFormData({ image: null })
│
└─ Render without preview

Reset State:
formData.image = null
imagePreview = ""
(Ready for next image)
```

---

## 🌐 Network Request Flow

```
Browser (Frontend)
     │
     │ FormData {
     │   name: "Product"
     │   main_image: <File>
     │ }
     │
     ▼
┌────────────────────────────────┐
│ Fetch API                      │
│ POST /api/vendors/products/    │
│ Headers: {                     │
│   Authorization: Token...      │
│   (Content-Type automatic)     │
│ }                              │
│ Body: FormData                 │
└────────────────────────────────┘
     │
     ▼
┌────────────────────────────────┐
│ Network (HTTP)                 │
│ multipart/form-data            │
│ Streaming upload               │
└────────────────────────────────┘
     │
     ▼
Django Server
     │
     ├─ URL Router
     │  └─ Match: /api/vendors/products/
     │     └─ ProductViewSet
     │
     ├─ Authentication
     │  └─ Token validation
     │     └─ Get user
     │
     ├─ Deserializer
     │  └─ ProductSerializer
     │     └─ Parse multipart
     │        └─ Extract fields
     │           └─ main_image (File)
     │
     ├─ File Storage
     │  └─ ImageField handler
     │     └─ Save to disk
     │        └─ backend/media/products/
     │           └─ image_12345.jpg
     │
     ├─ Database
     │  └─ Create Product record
     │     └─ main_image = "media/products/..."
     │
     └─ Response
        └─ JSON {
             product_id: "...",
             main_image: "/media/products/...",
             ...
           }
           │
           ▼
     Browser
        │
        └─ Parse JSON
           └─ Extract main_image URL
              └─ Display in table
                 └─ <img src="/media/products/...">
```

---

## 📈 State Diagram

```
            ┌─────────────┐
            │   INITIAL   │
            │  No image   │
            └──────┬──────┘
                   │
                   │ User selects file
                   ▼
            ┌──────────────────┐
            │ IMAGE SELECTED   │
            │ Preview visible  │
            │ Filename shown   │
            └──────┬───────┬──┘
                   │       │
        Click X    │       │ Submit form
                   │       │
                   ▼       ▼
            ┌─────────┐ ┌─────────────────┐
            │CLEARED  │ │   UPLOADING     │
            │ State   │ │ Sending to API  │
            └─────────┘ └────────┬────────┘
                                 │
                         ┌───────┴────────┐
                         │                │
                    Success         Error
                         │                │
                         ▼                ▼
                  ┌──────────────┐  ┌───────────┐
                  │ IMAGE SAVED  │  │   ERROR   │
                  │ In database  │  │   Shown   │
                  │ In table     │  │ to user   │
                  └──────┬───────┘  └───────────┘
                         │
              Click edit or add new
                         │
                         ▼
                  Back to INITIAL or
                  IMAGE SELECTED state
```

---

## ✨ Summary

The image upload feature creates a complete flow from:
1. User file selection
2. Frontend validation & preview
3. FormData creation with proper field mapping
4. HTTP multipart request
5. Django file storage
6. Database record update
7. Image display in UI

All connected through state management, API integration, and proper authentication.

**The entire system works together seamlessly to provide image upload functionality.** 🚀
