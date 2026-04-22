import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db, collection, getDocs, deleteDoc, doc, updateDoc } from '../../lib/firebase';
import { Product } from '../../lib/firebase';
import { Plus, Edit2, Trash2, Search, Filter, ChevronLeft, ChevronRight, Star, AlertCircle, Check } from 'lucide-react';

interface PaginationState {
  page: number;
  pageSize: number;
}

interface FilterState {
  category: string;
  search: string;
}

const ManageProducts: React.FC = () => {
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState<PaginationState>({ page: 1, pageSize: 10 });
  const [filter, setFilter] = useState<FilterState>({ category: '', search: '' });
  const [sortBy, setSortBy] = useState<'name' | 'price' | 'date'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; name: string } | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const productsRef = collection(db, 'products');
      const snapshot = await getDocs(productsRef);
      const productsData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Product[];

      setProducts(productsData);
      applyFiltersAndSort(productsData);
    } catch (error) {
      console.error('Error fetching products:', error);
      setFeedback({ type: 'error', message: 'Error loading products' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    applyFiltersAndSort(products);
  }, [filter, sortBy, sortOrder]);

  const applyFiltersAndSort = (productsToFilter: Product[]) => {
    let filtered = productsToFilter;

    // Apply category filter
    if (filter.category) {
      filtered = filtered.filter((p) => p.category === filter.category);
    }

    // Apply search filter
    if (filter.search) {
      const searchLower = filter.search.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(searchLower) ||
          p.description.toLowerCase().includes(searchLower)
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let compareValue = 0;

      if (sortBy === 'name') {
        compareValue = a.name.localeCompare(b.name);
      } else if (sortBy === 'price') {
        compareValue = a.price - b.price;
      } else {
        compareValue = new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }

      return sortOrder === 'asc' ? compareValue : -compareValue;
    });

    setFilteredProducts(filtered);
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;

    try {
      await deleteDoc(doc(db, 'products', deleteConfirm.id));
      setProducts(products.filter((p) => p.id !== deleteConfirm.id));
      setDeleteConfirm(null);
      setFeedback({ type: 'success', message: 'Product deleted successfully' });
      setTimeout(() => setFeedback(null), 3000);
    } catch (error) {
      console.error('Error deleting product:', error);
      setFeedback({ type: 'error', message: 'Error deleting product' });
    }
  };

  const handleToggleTrending = async (product: Product) => {
    try {
      await updateDoc(doc(db, 'products', product.id), {
        isTrending: !product.isTrending,
      });

      const updatedProducts = products.map((p) =>
        p.id === product.id ? { ...p, isTrending: !p.isTrending } : p
      );
      setProducts(updatedProducts);
      applyFiltersAndSort(updatedProducts);
      setFeedback({
        type: 'success',
        message: `Product ${!product.isTrending ? 'marked' : 'unmarked'} as trending`,
      });
      setTimeout(() => setFeedback(null), 3000);
    } catch (error) {
      console.error('Error updating trending status:', error);
      setFeedback({ type: 'error', message: 'Error updating product' });
    }
  };

  const handleToggleStock = async (product: Product) => {
    try {
      const newStock = product.stock === 0 ? 1 : 0;
      await updateDoc(doc(db, 'products', product.id), {
        stock: newStock,
      });

      const updatedProducts = products.map((p) =>
        p.id === product.id ? { ...p, stock: newStock } : p
      );
      setProducts(updatedProducts);
      applyFiltersAndSort(updatedProducts);
      setFeedback({
        type: 'success',
        message: `Stock status updated to ${newStock > 0 ? 'Available' : 'Out of Stock'}`,
      });
      setTimeout(() => setFeedback(null), 3000);
    } catch (error) {
      console.error('Error updating stock:', error);
      setFeedback({ type: 'error', message: 'Error updating stock' });
    }
  };

  const paginatedProducts = filteredProducts.slice(
    (pagination.page - 1) * pagination.pageSize,
    pagination.page * pagination.pageSize
  );

  const totalPages = Math.ceil(filteredProducts.length / pagination.pageSize);

  return (
    <div className="p-6 md:p-8 bg-gray-50 min-h-screen md:ml-0">
      <div className="max-w-7xl">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Manage Products</h1>
            <p className="text-gray-600 mt-2">{filteredProducts.length} products found</p>
          </div>
          <button
            onClick={() => navigate('/admin/add-product')}
            className="mt-4 md:mt-0 flex items-center gap-2 bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold py-3 px-6 rounded-lg transition-colors"
          >
            <Plus size={20} />
            Add Product
          </button>
        </div>

        {/* Feedback Messages */}
        {feedback && (
          <div
            className={`mb-6 p-4 rounded-lg flex items-start gap-3 ${
              feedback.type === 'success'
                ? 'bg-green-50 border border-green-200'
                : 'bg-red-50 border border-red-200'
            }`}
          >
            {feedback.type === 'success' ? (
              <Check className="text-green-600 flex-shrink-0 mt-0.5" size={20} />
            ) : (
              <AlertCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
            )}
            <p className={feedback.type === 'success' ? 'text-green-700' : 'text-red-700'} >
              {feedback.message}
            </p>
          </div>
        )}

        {/* Filters and Search */}
        <div className="bg-white rounded-xl border border-gray-200 p-4 md:p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-3 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Search products..."
                value={filter.search}
                onChange={(e) => setFilter({ ...filter, search: e.target.value })}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"
              />
            </div>

            {/* Category Filter */}
            <div className="flex items-center gap-2">
              <Filter size={20} className="text-gray-400" />
              <select
                value={filter.category}
                onChange={(e) => setFilter({ ...filter, category: e.target.value })}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"
              >
                <option value="">All Categories</option>
                <option value="Men">Men</option>
                <option value="Women">Women</option>
                <option value="Kids">Kids</option>
              </select>
            </div>

            {/* Sort */}
            <div className="flex gap-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'name' | 'price' | 'date')}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"
              >
                <option value="date">Sort by Date</option>
                <option value="name">Sort by Name</option>
                <option value="price">Sort by Price</option>
              </select>
              <button
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm font-medium"
              >
                {sortOrder === 'asc' ? '↑' : '↓'}
              </button>
            </div>
          </div>
        </div>

        {/* Products Table */}
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400"></div>
          </div>
        ) : paginatedProducts.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
            <p className="text-gray-500 text-lg">No products found</p>
          </div>
        ) : (
          <>
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">Image</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">Name</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">Category</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">Price</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">Stock</th>
                      <th className="px-6 py-3 text-left text-xs font-semibold text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {paginatedProducts.map((product) => (
                      <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-12 h-12 rounded object-cover"
                          />
                        </td>
                        <td className="px-6 py-4">
                          <div>
                            <p className="font-semibold text-gray-900">{product.name}</p>
                            <p className="text-sm text-gray-500">{product.subcategory}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-block px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-700">
                            {product.category}
                          </span>
                        </td>
                        <td className="px-6 py-4 font-semibold text-gray-900">
                          ₹{product.price.toLocaleString('en-IN')}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${
                              product.stock > 0
                                ? 'bg-green-100 text-green-700'
                                : 'bg-red-100 text-red-700'
                            }`}
                          >
                            {product.stock > 0 ? `${product.stock} units` : 'Out of Stock'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => navigate(`/admin/edit-product/${product.id}`, { state: { product } })}
                              className="p-2 hover:bg-blue-100 rounded-lg text-blue-600 transition-colors"
                              title="Edit"
                            >
                              <Edit2 size={18} />
                            </button>
                            <button
                              onClick={() => handleToggleTrending(product)}
                              className={`p-2 rounded-lg transition-colors ${
                                product.isTrending
                                  ? 'bg-yellow-100 text-yellow-600 hover:bg-yellow-200'
                                  : 'hover:bg-gray-100 text-gray-400 hover:text-yellow-600'
                              }`}
                              title={product.isTrending ? 'Remove from trending' : 'Mark as trending'}
                            >
                              <Star size={18} fill={product.isTrending ? 'currentColor' : 'none'} />
                            </button>
                            <button
                              onClick={() => handleToggleStock(product)}
                              className="p-2 hover:bg-purple-100 rounded-lg text-purple-600 transition-colors"
                              title="Toggle stock status"
                            >
                              📦
                            </button>
                            <button
                              onClick={() => setDeleteConfirm({ id: product.id, name: product.name })}
                              className="p-2 hover:bg-red-100 rounded-lg text-red-600 transition-colors"
                              title="Delete"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-6 flex items-center justify-between">
                <p className="text-sm text-gray-600">
                  Page {pagination.page} of {totalPages} ({filteredProducts.length} products)
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPagination((prev) => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
                    disabled={pagination.page === 1}
                    className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  {Array.from({ length: Math.min(5, totalPages) }).map((_, i) => {
                    const pageNum = i + 1;
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setPagination((prev) => ({ ...prev, page: pageNum }))}
                        className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                          pagination.page === pageNum
                            ? 'bg-yellow-400 text-gray-900'
                            : 'border border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => setPagination((prev) => ({ ...prev, page: Math.min(totalPages, prev.page + 1) }))}
                    disabled={pagination.page === totalPages}
                    className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full">
            <h2 className="text-xl font-bold text-gray-900 mb-2">Delete Product?</h2>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete <strong>{deleteConfirm.name}</strong>? This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleDelete}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-lg"
              >
                Delete
              </button>
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-900 font-bold py-2 px-4 rounded-lg"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageProducts;
