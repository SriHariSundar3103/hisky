# Admin Dashboard - Quick Start Guide

## 🚀 Accessing the Admin Dashboard

### Step 1: Start the Development Server
```bash
npm run dev
```
The app will run on `http://localhost:3000`

### Step 2: Sign In
1. Navigate to the homepage
2. Click the "Login" button
3. Sign in with your Google account using: **sri352006@gmail.com**

### Step 3: Access Admin Dashboard
1. After signing in, navigate to `http://localhost:3000/admin`
2. You'll be automatically granted admin access
3. If you sign in with a different email, you'll be redirected to the home page

---

## 📊 Dashboard Sections

### 1. **Dashboard Overview** (Home)
- View statistics:
  - Total Products
  - Men Products
  - Women Products
  - Kids Products
  - Trending Items
- See real-time product counts
- Quick access to other sections

### 2. **Add Product**
**Form Fields:**
- **Product Name** (required)
  - Enter the product name/title
  
- **Category** (required)
  - Select from: Men, Women, Kids
  
- **Subcategory** (required, auto-filtered based on category)
  - **Men:** Watches, Shirts, Pants
  - **Women:** Watches only
  - **Kids:** Watches only
  
- **Price** (required, INR)
  - Enter numeric value
  - Will be displayed as ₹ symbol
  
- **Description** (required)
  - Detailed product description
  
- **Image** (required)
  - Drag-and-drop upload
  - Or click to select file
  - Shows live preview
  - Remove with X button
  
- **Stock Quantity** (required)
  - Number of units available
  
- **Mark as Trending** (optional)
  - Toggle to feature product

**Submit:** Click "Add Product" to save

### 3. **Manage Products**
**Features:**
- **Search:** Find products by name/description
- **Filter:** Filter by category (All/Men/Women/Kids)
- **Sort:** Sort by Date (newest first), Name (A-Z), Price (low-high)
- **Pagination:** Navigate through pages of 10 products

**Actions per product:**
- 🖊️ **Edit:** Open product in edit mode
- ⭐ **Trending:** Toggle trending status (filled = trending)
- 📦 **Stock:** Quick toggle stock availability
- 🗑️ **Delete:** Remove product (requires confirmation)

**Table Columns:**
- Image thumbnail
- Product Name
- Category
- Price (₹)
- Stock Status
- Action Buttons

### 4. **Categories**
**Information:**
- View all available categories
- See subcategories for each category
- Learn category rules and restrictions
- Understand usage guidelines

**Categories:**
- **Men**: Watches, Shirts, Pants
- **Women**: Watches
- **Kids**: Watches

---

## 🎯 Common Tasks

### Adding a New Product
1. Click "Add Product" in sidebar
2. Fill in product details:
   - Name: "Luxury Titanium Watch"
   - Category: "Men"
   - Subcategory: "Watches"
   - Price: "15999"
   - Description: "High-end titanium watch..."
   - Stock: "25"
3. Upload an image
4. Check "Mark as Trending" if needed
5. Click "Add Product"
6. See success message and redirect to products list

### Editing a Product
1. Go to "Manage Products"
2. Find the product in the table
3. Click the edit (pencil) icon
4. Form opens with product details
5. Make changes
6. Click "Update Product"
7. See success message

### Deleting a Product
1. Go to "Manage Products"
2. Click the trash icon on a product
3. Confirmation modal appears
4. Click "Delete" to confirm
5. Product removed from database

### Marking as Trending
1. Go to "Manage Products"
2. Click the star icon for a product
3. Star fills with yellow = trending
4. Click again to remove

### Checking Stock Status
1. Go to "Manage Products"
2. Look at the "Stock" column
3. Shows unit count and availability
4. Click package icon to toggle availability

---

## 🎨 Design Notes

**Colors Used:**
- **Background:** Light gray (#F7F8FA)
- **Cards:** White (#FFFFFF)
- **Accents:** Yellow (#FFD814)
- **Text:** Dark gray (#111111)
- **Borders:** Light gray (#E6E6E6)

**Responsive Design:**
- **Desktop:** Full sidebar + main content
- **Mobile:** Hamburger menu + full-width content
- **Tablet:** Responsive grid layouts

---

## 📱 Mobile Usage

### Navigation on Mobile
1. Tap hamburger menu (☰) at top left
2. Menu slides in from left
3. Tap a menu item to navigate
4. Menu auto-closes after selection
5. Tap anywhere on content to close menu

### Forms on Mobile
- Single column layout
- Full-width inputs
- Touch-friendly buttons
- Drag-and-drop image upload works
- Pinch-to-zoom on images

---

## ✅ Validation Rules

### Form Validation
- ✓ All required fields must be filled
- ✓ Price must be a positive number
- ✓ Stock must be non-negative number
- ✓ Image must be uploaded and valid
- ✓ Category and subcategory must match rules
- ✓ Product name cannot be empty

### Category Rules
- ✓ Cannot add Shirts to Women or Kids
- ✓ Cannot add Pants to Women or Kids
- ✓ Cannot use invalid subcategory combos
- ✓ Subcategory auto-resets when category changes

---

## 🔒 Security Features

- **Admin Only:** Only sri352006@gmail.com can access
- **Logout:** Clears session and redirects to home
- **Confirmation:** Delete requires confirmation
- **Real-time:** Updates reflect immediately
- **Error Handling:** Shows errors gracefully

---

## 🐛 Troubleshooting

### Issue: Can't access admin dashboard
**Solution:** 
- Ensure you're signed in with sri352006@gmail.com
- Check browser console for errors
- Clear cache and reload

### Issue: Image upload not working
**Solution:**
- Ensure file is image format (JPG, PNG, etc.)
- File size should be reasonable (<5MB)
- Drag-and-drop or click to select
- Check browser file upload permissions

### Issue: Product not saving
**Solution:**
- Verify all required fields are filled
- Check that category/subcategory match
- Ensure image is uploaded
- Price must be numeric and positive
- Stock must be numeric and non-negative

### Issue: Changes not appearing
**Solution:**
- Refresh the page (F5)
- Check Firebase connection
- Look for error messages
- Try again in a few seconds

---

## 📞 Need Help?

For issues or questions:
1. Check the implementation doc: ADMIN_DASHBOARD_IMPLEMENTATION.md
2. Review form validation messages
3. Check browser console for errors
4. Verify Firebase configuration

---

## 🎓 Feature Overview

| Feature | Implemented | Mobile | Responsive |
|---------|-------------|--------|-----------|
| Admin Auth | ✓ | ✓ | ✓ |
| Dashboard Stats | ✓ | ✓ | ✓ |
| Add Product | ✓ | ✓ | ✓ |
| Edit Product | ✓ | ✓ | ✓ |
| Delete Product | ✓ | ✓ | ✓ |
| Manage Products | ✓ | ✓ | ✓ |
| Search | ✓ | ✓ | ✓ |
| Filter | ✓ | ✓ | ✓ |
| Sort | ✓ | ✓ | ✓ |
| Pagination | ✓ | ✓ | ✓ |
| Image Upload | ✓ | ✓ | ✓ |
| Trending Toggle | ✓ | ✓ | ✓ |
| Stock Toggle | ✓ | ✓ | ✓ |
| Categories View | ✓ | ✓ | ✓ |

---

Last Updated: April 2026
