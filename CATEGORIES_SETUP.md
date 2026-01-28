# Hierarchical Categories Setup Guide

## Quick Start

### Step 1: Verify Backend Setup

The backend has been fully configured. Verify with:

```bash
# Check migration status
cd backend
python manage.py showmigrations products

# Should show: [X] 0002_alter_category_options_category_category_type_and_more
```

### Step 2: Verify API Endpoints

All API endpoints are ready:

```bash
# Test root categories endpoint
curl -X GET http://localhost:8000/api/categories/root_categories/

# Test smart search
curl -X GET "http://localhost:8000/api/categories/search_smart/?search=men"

# Test category filtering
curl -X GET "http://localhost:8000/api/categories/?category_type=men"
```

### Step 3: Update Frontend

The AdminCategories component is fully updated. Access it via:

```
http://localhost:3000/admin/categories
```

---

## Category Hierarchy Structure

### Recommended Setup

```
FOR MEN (category_type: men, icon: 👨)
├── Shirts (category_type: men)
├── Trousers (category_type: men)
├── Boxers (category_type: men)
├── Hoodies (category_type: men)
├── Vests (category_type: men)
└── Accessories (category_type: men)

FOR WOMEN (category_type: women, icon: 👩)
├── Shirts (category_type: women)
├── Skirts (category_type: women)
├── Blouses (category_type: women)
├── Underwears (category_type: women)
├── Dresses (category_type: women)
└── Accessories (category_type: women)

FOR KIDS (category_type: kids, icon: 👧👦)
├── BOYS (category_type: boys, icon: 👦)
│   ├── Shirts (category_type: boys)
│   ├── Trousers (category_type: boys)
│   ├── Shorts (category_type: boys)
│   └── Hoodies (category_type: boys)
└── GIRLS (category_type: girls, icon: 👧)
    ├── Shirts (category_type: girls)
    ├── Skirts (category_type: girls)
    ├── Dresses (category_type: girls)
    └── Blouses (category_type: girls)
```

### Recommended Search Aliases

```
FOR MEN:
  search_aliases: "men,guys,gentlemen,male,masculine"

FOR WOMEN:
  search_aliases: "women,ladies,female,feminine"

BOYS:
  search_aliases: "boys,lads,young men"

GIRLS:
  search_aliases: "girls,lasses,young women"

FOR KIDS:
  search_aliases: "children,youth,kids,young"
```

---

## Setup Instructions

### Step 1: Create Main Categories in Admin

1. Go to `/admin/categories`
2. Click "Add Category"
3. Fill in the following for **FOR MEN**:
   - **Name**: `For Men`
   - **Category Type**: `For Men`
   - **Slug**: `for-men` (auto-generated)
   - **Description**: `Men's clothing and accessories`
   - **Search Aliases**: `men,guys,gentlemen,male`
   - **Icon**: Upload a male icon image (64x64px)
   - **Image**: Upload a men's banner image
   - Click "Create Category"

4. Repeat for **FOR WOMEN**:
   - **Name**: `For Women`
   - **Category Type**: `For Women`
   - **Slug**: `for-women`
   - **Search Aliases**: `women,ladies,female`
   - **Icon**: Upload a female icon
   - **Image**: Upload a women's banner

5. Repeat for **FOR KIDS**:
   - **Name**: `For Kids`
   - **Category Type**: `For Kids`
   - **Slug**: `for-kids`
   - **Search Aliases**: `children,youth,kids`
   - **Icon**: Upload a kids icon

### Step 2: Create Boys/Girls Subcategories

1. Click "Add Category"
2. For **BOYS**:
   - **Name**: `Boys`
   - **Category Type**: `Boys`
   - **Parent Category**: `For Kids` (select from dropdown)
   - **Slug**: `boys`
   - **Search Aliases**: `boys,lads,young men`
   - **Icon**: Upload boy icon
   - Click "Create Category"

3. For **GIRLS**:
   - **Name**: `Girls`
   - **Category Type**: `Girls`
   - **Parent Category**: `For Kids`
   - **Slug**: `girls`
   - **Search Aliases**: `girls,lasses,young women`
   - **Icon**: Upload girl icon

### Step 3: Create Clothing Subcategories

For each main category, create subcategories:

**Under FOR MEN:**
- Shirts
- Trousers
- Boxers
- Hoodies
- Vests
- Accessories

**Under FOR WOMEN:**
- Shirts
- Skirts
- Blouses
- Underwears
- Dresses
- Accessories

**Under BOYS:**
- Shirts
- Trousers
- Shorts
- Hoodies

**Under GIRLS:**
- Shirts
- Skirts
- Dresses
- Blouses

Example for "Shirts" under "For Men":
1. Click "Add Category"
2. **Name**: `Shirts`
3. **Category Type**: `For Men` (or `men`)
4. **Parent Category**: `For Men` (select from dropdown)
5. **Slug**: `shirts`
6. **Description**: `Men's shirts and tops`
7. Click "Create Category"

---

## Features Overview

### Icon Display
Icons are shown:
- In the category list (expand/collapse tree)
- Next to category names
- Can be boy/girl icons for gender differentiation

### Tree View
The admin interface shows:
- Parent categories at root level
- Expand/collapse arrows for categories with children
- All subcategories indented under parents
- Edit and delete buttons on hover

### Smart Search
Examples of smart search working:

| User Searches | Finds |
|---|---|
| "men" | For Men category + all men's subcategories |
| "guys" | For Men (matches alias "guys") |
| "ladies" | For Women (matches alias "ladies") |
| "boys" | Boys category + boys-specific products |
| "shirts" | All Shirts categories under Men, Women, Boys, Girls |

### Category Type Filtering
Filter view by type:
```
/api/categories/?category_type=men
/api/categories/?category_type=women
/api/categories/?category_type=kids
/api/categories/?category_type=boys
/api/categories/?category_type=girls
```

---

## Adding Products to Categories

Once categories are set up, add products:

1. Go to `/admin/products`
2. Create or edit a product
3. Select category from dropdown (now shows hierarchy)
4. Save product

Products are automatically associated with the selected category.

---

## Frontend Display Integration

### Product Store View (Needs Implementation)

The store should:
1. Show main categories at top
2. Allow clicking category to see subcategories
3. Display products filtered by selected category
4. Show category icon if available

### Search Integration (Needs Implementation)

The search should:
1. Support smart search with aliases
2. Show matching categories
3. Allow filtering by category type
4. Show category hierarchy in results

---

## API Usage Examples

### Create Category with Upload

```javascript
const formData = new FormData();
formData.append('name', 'For Men');
formData.append('slug', 'for-men');
formData.append('category_type', 'men');
formData.append('search_aliases', 'men,guys');

// Add icon file
const iconInput = document.querySelector('input[name="icon"]');
if (iconInput.files[0]) {
  formData.append('icon', iconInput.files[0]);
}

// Add image file
const imageInput = document.querySelector('input[name="image"]');
if (imageInput.files[0]) {
  formData.append('image', imageInput.files[0]);
}

// Create category
const response = await API.createCategoryWithFile(formData);
console.log('Category created:', response);
```

### Get Root Categories

```javascript
const rootCategories = await API.getRootCategories();
console.log(rootCategories);
// Output: [{id: 1, name: 'For Men', children: [...]}, ...]
```

### Search Categories

```javascript
const results = await API.searchCategoriesSmartly('guys');
console.log(results);
// Output: [{id: 1, name: 'For Men', search_aliases: 'men,guys,...'}, ...]
```

### Get Category Children

```javascript
const children = await API.getCategoryChildren('for-men');
console.log(children);
// Output: [{id: 5, name: 'Shirts', parent: 1}, ...]
```

---

## Troubleshooting

### Icon Not Showing
- Ensure icon file is in correct format (PNG, JPG)
- Check file size is < 2MB
- Verify `/media/categories/` directory exists
- Check browser console for 404 errors

### Categories Not Hierarchical
- Verify migration was applied: `python manage.py showmigrations`
- Check parent field is populated correctly
- Reload page to refresh tree view

### Search Not Finding Categories
- Verify search_aliases field is filled
- Use exact aliases in search
- Check search endpoint returns results

### File Upload Fails
- Verify Django media settings in settings.py
- Check `/media` directory permissions
- Ensure FormData is used (not JSON)
- Check network tab for actual error

---

## Configuration Files

### Backend Settings
File: `backend/config/settings.py`

Verify these settings:
```python
MEDIA_URL = '/media/'
MEDIA_ROOT = os.path.join(BASE_DIR, 'media')

INSTALLED_APPS = [
    ...
    'rest_framework',
    'products',
    ...
]
```

### Frontend API Base
File: `frontend/src/utils/api.js`

Verify:
```javascript
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
```

---

## Testing

### Manual Testing

1. **Create Categories**
   - Create 3 root categories (Men, Women, Kids)
   - Create 3 subcategories under each
   - Verify tree view shows hierarchy

2. **Edit Categories**
   - Edit category name
   - Change parent category
   - Update search aliases
   - Verify changes save

3. **Delete Categories**
   - Delete leaf category (no children)
   - Delete parent category (with children)
   - Verify deletion works

4. **File Uploads**
   - Upload icon (64x64)
   - Upload image (800x400)
   - Verify files save and display

5. **Search**
   - Search by name: "shirts"
   - Search by alias: "guys" (should find "For Men")
   - Search by alias: "ladies" (should find "For Women")

---

## Checklist

- [ ] Backend migration applied
- [ ] API endpoints tested
- [ ] AdminCategories component updated
- [ ] Root categories created (Men, Women, Kids)
- [ ] Subcategories created
- [ ] Icons uploaded
- [ ] Search aliases added
- [ ] Smart search tested
- [ ] Products assigned to categories
- [ ] Frontend display updated (if needed)
- [ ] Search integration tested

---

## Support

For issues or questions:
1. Check backend logs: `python manage.py tail`
2. Check browser console for frontend errors
3. Verify API endpoints responding
4. Check migration status: `python manage.py showmigrations`
5. Review CATEGORIES_IMPLEMENTATION.md for details

