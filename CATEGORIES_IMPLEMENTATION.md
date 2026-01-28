# Hierarchical Categories Implementation Guide

## Overview

The Furaha Shopping platform now supports a complete hierarchical category system with the following features:

1. **Parent-Child Relationships** - Categories can have subcategories
2. **Category Types** - Men, Women, Kids, Boys, Girls, Other
3. **Icon Support** - Upload unique icons for gender/type differentiation
4. **Search Aliases** - Support for synonyms (e.g., "guys" = "men")
5. **Tree-like UI** - Visual hierarchy with expand/collapse functionality

---

## Database Schema

### Category Model Structure

```python
class Category(models.Model):
    CATEGORY_TYPES = [
        ('men', 'For Men'),
        ('women', 'For Women'),
        ('kids', 'For Kids'),
        ('boys', 'Boys'),
        ('girls', 'Girls'),
        ('other', 'Other'),
    ]
    
    id = UUID                                    # Primary key
    name = CharField(max_length=255)            # Category name
    slug = SlugField(unique=True)               # URL-friendly identifier
    description = TextField(blank=True)         # Optional description
    parent = ForeignKey('self', null=True)      # Parent category (hierarchical)
    category_type = CharField(choices=CATEGORY_TYPES)  # Type classification
    icon = ImageField(upload_to='categories/')  # Type icon (boy/girl images)
    image = ImageField(upload_to='categories/') # Category image
    search_aliases = TextField(blank=True)      # Comma-separated synonyms
    is_active = BooleanField(default=True)      # Active/Inactive status
    created_at = DateTimeField(auto_now_add=True)
    updated_at = DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['name']
        unique_together = ('parent', 'name')  # Unique within parent
```

### Migration Applied
- **Migration File**: `0002_alter_category_options_category_category_type_and_more`
- **Status**: ✅ Successfully applied to database
- **Changes**: Added 4 new fields and index constraints

---

## API Endpoints

### Basic Endpoints

#### 1. Get All Categories
```
GET /api/categories/
Response: List of all categories with hierarchy
```

#### 2. Get Root Categories Only
```
GET /api/categories/root_categories/
Description: Get top-level categories (no parent)
Response: Categories where parent is null
```

#### 3. Get Category Children
```
GET /api/categories/{slug}/children/
Description: Get direct children of a specific category
Response: List of immediate child categories
```

#### 4. Get Category with Products
```
GET /api/categories/{id}/
Response: Category details including all products in this category and subcategories
```

### Advanced Search

#### 5. Smart Search with Aliases
```
GET /api/categories/search_smart/?search={query}
Description: Search categories by name or search aliases (synonyms)
Examples:
  - Search "men" finds category with alias "guys"
  - Search "ladies" finds category with alias "women"
  - Search "boys" finds boys category and its products
Response: Matching categories with relevance
```

#### 6. Filter by Category Type
```
GET /api/categories/?category_type=men
GET /api/categories/?category_type=women
GET /api/categories/?category_type=kids
Description: Filter categories by type
Response: All categories of specified type (including children of that type)
```

#### 7. Filter by Parent
```
GET /api/categories/?parent={parent_id}
Description: Get all direct children of a parent
Response: List of child categories
```

### Admin Operations

#### 8. Create Category with Files
```
POST /api/categories/
Content-Type: multipart/form-data

Fields:
  - name: string (required)
  - slug: string (required)
  - description: string
  - category_type: string (men, women, kids, boys, girls, other)
  - parent: integer (optional, category ID)
  - search_aliases: string (comma-separated)
  - icon: file (image)
  - image: file (image)

Response: Created category with all fields
```

#### 9. Update Category with Files
```
PUT /api/categories/{id}/
Content-Type: multipart/form-data

Fields: Same as create (all optional)
Response: Updated category
```

#### 10. Delete Category
```
DELETE /api/categories/{id}/
Response: 204 No Content
Note: Deletes category and all its children
```

---

## Frontend Components

### AdminCategories Component

**Location**: `frontend/src/pages/AdminCategories.jsx`

#### Features

1. **Add/Edit Form**
   - Name input with auto-generated slug
   - Category type selector (6 options)
   - Parent category dropdown
   - Description textarea
   - Search aliases input
   - Icon file upload with preview
   - Image file upload with preview

2. **Hierarchical Display**
   - Tree-like structure with expand/collapse
   - Shows parent-child relationships
   - Icon preview for each category
   - Type badge
   - Search aliases display

3. **Actions**
   - Edit: Opens form with existing data
   - Delete: Removes category and children
   - Expand/Collapse: Shows/hides child categories

#### State Management

```javascript
{
  categories: [],              // Hierarchical category list
  loading: false,             // API loading state
  error: '',                  // Error messages
  success: '',                // Success messages
  isAddingCategory: false,    // Form visibility
  editingId: null,            // Currently editing category ID
  expandedCategories: Set(),  // Expanded node IDs for tree view
  iconPreview: '',            // Icon preview URL
  imagePreview: '',           // Image preview URL
  
  formData: {
    name: '',
    description: '',
    slug: '',
    category_type: 'other',
    parent: null,
    search_aliases: '',
    icon: null,               // File object
    image: null,              // File object
  }
}
```

#### Key Methods

```javascript
// Fetch all root categories
fetchCategories()

// Handle form submission (create or update)
handleAddCategory(e)

// Handle icon file selection
handleIconChange(e)

// Handle image file selection
handleImageChange(e)

// Delete a category
handleDeleteCategory(id)

// Toggle category expansion in tree view
toggleExpanded(categoryId)

// Reset form to initial state
resetForm()
```

---

## Usage Examples

### Example 1: Creating a Main Category (FOR MEN)

```javascript
// In AdminCategories form:
{
  name: 'For Men',
  slug: 'for-men',
  description: 'Men\'s clothing and accessories',
  category_type: 'men',
  parent: null,  // Root category
  search_aliases: 'men,guys,gentlemen',
  icon: <File: men_icon.png>,
  image: <File: men_banner.jpg>
}

// API Call:
const formData = new FormData();
formData.append('name', 'For Men');
formData.append('slug', 'for-men');
formData.append('category_type', 'men');
formData.append('search_aliases', 'men,guys,gentlemen');
formData.append('icon', iconFile);
formData.append('image', imageFile);

await API.createCategoryWithFile(formData);
```

### Example 2: Creating a Subcategory (Shirts under FOR MEN)

```javascript
// First fetch root categories to get parent ID
const rootCategories = await API.getRootCategories();
const menCategory = rootCategories.find(c => c.slug === 'for-men');

// Then create subcategory:
{
  name: 'Shirts',
  slug: 'shirts',
  description: 'Men\'s shirts',
  category_type: 'men',
  parent: menCategory.id,  // Link to parent
  search_aliases: 'tops,tees',
  icon: <File: shirts_icon.png>,
  image: <File: shirts_banner.jpg>
}
```

### Example 3: Kids Category with Boys and Girls

```javascript
// Create main "For Kids" category:
{
  name: 'For Kids',
  slug: 'for-kids',
  category_type: 'kids',
  parent: null,
  search_aliases: 'children,youth'
}

// Create "Boys" subcategory:
{
  name: 'Boys',
  slug: 'boys',
  category_type: 'boys',
  parent: kidsCategory.id,
  search_aliases: 'boys,lads',
  icon: <File: boy_icon.png>
}

// Create "Girls" subcategory:
{
  name: 'Girls',
  slug: 'girls',
  category_type: 'girls',
  parent: kidsCategory.id,
  search_aliases: 'girls,lasses',
  icon: <File: girl_icon.png>
}

// Then create specific clothing under boys/girls:
{
  name: 'Shirts',
  slug: 'boys-shirts',
  parent: boysCategory.id,  // Boys category
  category_type: 'boys'
}
```

### Example 4: Smart Search with Aliases

```javascript
// User searches for "guys"
const results = await API.searchCategoriesSmartly('guys');
// Returns "For Men" category because it has search_aliases: "men,guys,gentlemen"

// User searches for "ladies"
const results = await API.searchCategoriesSmartly('ladies');
// Returns "For Women" category because it has search_aliases: "women,ladies"
```

### Example 5: Getting Products from Category and Subcategories

```javascript
// Get all products from "For Men" including all subcategories
const response = await fetch('/api/categories/{forMenCategoryId}/');
const category = await response.json();
// Returns category with all products from:
//   - For Men (direct)
//   - Shirts, Trousers, Boxers, etc. (subcategories)
```

---

## File Upload Details

### Icon Upload
- **Purpose**: Differentiate category types (boy/girl icons)
- **Expected Size**: 64x64px to 256x256px
- **Max File Size**: 2MB
- **Format**: PNG, JPG, JPEG, GIF
- **Storage**: `media/categories/`
- **Usage**: Displayed in category grid, tree view

### Image Upload
- **Purpose**: Category banner/display image
- **Expected Size**: 800x400px or wider
- **Max File Size**: 5MB
- **Format**: PNG, JPG, JPEG, GIF, WebP
- **Storage**: `media/categories/`
- **Usage**: Displayed on category pages, featured sections

---

## Configuration

### Icon Settings (Optional)

If using icon library (e.g., react-icons), update CATEGORY_TYPES:

```javascript
const CATEGORY_ICONS = {
  men: <MaleIcon />,
  women: <FemaleIcon />,
  kids: <KidsIcon />,
  boys: <BoyIcon />,
  girls: <GirlIcon />,
  other: <ShoppingIcon />,
};

// In component:
<CategoryIcon icon={CATEGORY_ICONS[category.category_type]} />
```

---

## Search Implementation

### Backend (Already Implemented)

The backend automatically:
1. Tokenizes search aliases by commas
2. Searches category names
3. Searches against all aliases
4. Returns matching categories with children

### Frontend Integration

```javascript
// In search component:
const handleSearch = async (query) => {
  try {
    const results = await API.searchCategoriesSmartly(query);
    setSearchResults(results);
  } catch (err) {
    console.error('Search failed:', err);
  }
};
```

### Search Query Examples

| Query | Result |
|-------|--------|
| "men" | For Men category + all subcategories |
| "guys" | For Men category (via alias) |
| "ladies" | For Women category (via alias) |
| "children" | For Kids category (via alias) |
| "shirts" | Shirts subcategory under multiple parents |
| "boys" | Boys category + boys-specific products |

---

## Validation Rules

### Category Name
- ✅ Required
- ✅ 1-255 characters
- ✅ Can contain spaces, letters, numbers
- ✅ Unique within same parent

### Slug
- ✅ Required
- ✅ Auto-generated from name
- ✅ Lowercase, hyphens only
- ✅ Must be unique globally

### Category Type
- ✅ One of: men, women, kids, boys, girls, other
- ✅ Default: other
- ✅ Can be changed when editing

### Parent Category
- ✅ Optional
- ✅ Can be null (root category)
- ✅ Cannot be a descendant (prevents circular references)

### Search Aliases
- ✅ Comma-separated strings
- ✅ Each alias 1-100 characters
- ✅ Case-insensitive matching
- ✅ Multiple aliases per category

### Icons/Images
- ✅ Optional
- ✅ Image format only
- ✅ Icon max 2MB
- ✅ Image max 5MB

---

## Error Handling

### Common Errors and Solutions

| Error | Cause | Solution |
|-------|-------|----------|
| "Name and slug are required" | Missing form input | Fill in category name |
| "Failed to save category" | API error | Check server logs |
| "Please select a valid image file" | Non-image file selected | Select PNG/JPG/GIF |
| "Icon size must be less than 2MB" | File too large | Compress icon image |
| "Category updated successfully!" | Successful edit | Form resets, list refreshes |
| "Category deleted successfully!" | Successful delete | Category removed from tree |

---

## Performance Considerations

1. **Tree Rendering**: O(n) where n = total categories
2. **Expand/Collapse**: O(1) - uses Set lookup
3. **Search**: O(n) - linear scan of all categories
4. **File Upload**: Asynchronous, shows progress
5. **Pagination**: Not implemented (assume < 1000 categories)

---

## Future Enhancements

1. **Category Ordering**: Drag-and-drop reordering
2. **Bulk Operations**: Import/export categories
3. **Analytics**: Track category popularity
4. **SEO**: Meta tags per category
5. **Images**: Multiple images per category
6. **Filters**: Advanced filtering UI
7. **Pagination**: Handle large category lists
8. **Caching**: Category hierarchy caching

---

## Testing Checklist

- [ ] Create root category (FOR MEN)
- [ ] Create subcategory under root (Shirts under FOR MEN)
- [ ] Create nested subcategory (L3 - Formal Shirts under Shirts)
- [ ] Edit category name and slug
- [ ] Upload icon and image files
- [ ] Add search aliases and test smart search
- [ ] Delete leaf category (no children)
- [ ] Delete parent category (with children)
- [ ] Filter categories by type
- [ ] Expand/collapse tree nodes
- [ ] Change category type
- [ ] Change parent category
- [ ] Test circular reference prevention
- [ ] Test unique slug validation
- [ ] Verify API responses include hierarchy

---

## API Response Examples

### GET /api/categories/root_categories/

```json
[
  {
    "id": 1,
    "name": "For Men",
    "slug": "for-men",
    "category_type": "men",
    "icon": "/media/categories/men_icon.png",
    "parent": null,
    "search_aliases": "men,guys,gentlemen",
    "children": [
      {
        "id": 5,
        "name": "Shirts",
        "slug": "shirts",
        "category_type": "men",
        "parent": 1,
        "children": []
      }
    ]
  }
]
```

### GET /api/categories/search_smart/?search=guys

```json
[
  {
    "id": 1,
    "name": "For Men",
    "slug": "for-men",
    "category_type": "men",
    "search_aliases": "men,guys,gentlemen",
    "children": [...]
  }
]
```

---

## Conclusion

The hierarchical category system provides a flexible, scalable solution for organizing products with:
- Unlimited nesting levels
- Type-based organization (men/women/kids)
- Smart search with synonyms
- Visual icons for differentiation
- Intuitive admin interface

For questions or issues, refer to backend documentation or API logs.
