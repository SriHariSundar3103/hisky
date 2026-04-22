import React from 'react';
import { Grid3x3, CheckCircle } from 'lucide-react';

const ManageCategories: React.FC = () => {
  const categories = [
    {
      name: 'Men',
      subcategories: ['Watches', 'Shirts', 'Pants'],
      description: 'Products for men',
      color: 'purple',
    },
    {
      name: 'Women',
      subcategories: ['Watches'],
      description: 'Products for women',
      color: 'pink',
    },
    {
      name: 'Kids',
      subcategories: ['Watches'],
      description: 'Products for kids',
      color: 'yellow',
    },
  ];

  const getColorClasses = (color: string) => {
    const colors: { [key: string]: { bg: string; border: string; text: string; icon: string } } = {
      purple: {
        bg: 'bg-purple-50',
        border: 'border-purple-200',
        text: 'text-purple-700',
        icon: 'text-purple-500',
      },
      pink: {
        bg: 'bg-pink-50',
        border: 'border-pink-200',
        text: 'text-pink-700',
        icon: 'text-pink-500',
      },
      yellow: {
        bg: 'bg-amber-50',
        border: 'border-amber-200',
        text: 'text-amber-700',
        icon: 'text-amber-500',
      },
    };
    return colors[color] || colors.purple;
  };

  return (
    <div className="p-6 md:p-8 bg-gray-50 min-h-screen md:ml-0">
      <div className="max-w-6xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Categories Management</h1>
          <p className="text-gray-600 mt-2">View and manage product categories and subcategories</p>
        </div>

        {/* Info Card */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-8">
          <p className="text-blue-700 text-sm">
            <strong>Note:</strong> Categories and subcategories are predefined in your system. To modify them, please contact your administrator.
          </p>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((category) => {
            const colors = getColorClasses(category.color);
            return (
              <div
                key={category.name}
                className={`${colors.bg} border ${colors.border} rounded-xl p-6 transition-transform hover:shadow-lg`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h2 className={`text-2xl font-bold ${colors.text}`}>{category.name}</h2>
                    <p className="text-gray-600 text-sm mt-1">{category.description}</p>
                  </div>
                  <Grid3x3 className={colors.icon} size={32} />
                </div>

                <div className="mt-6">
                  <h3 className="text-sm font-semibold text-gray-900 mb-3">Subcategories</h3>
                  <div className="space-y-2">
                    {category.subcategories.map((subcategory) => (
                      <div key={subcategory} className="flex items-center gap-3">
                        <CheckCircle size={18} className={colors.icon} />
                        <span className="text-gray-700 font-medium">{subcategory}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-current border-opacity-10">
                  <p className={`text-xs font-semibold ${colors.text} uppercase tracking-wider`}>
                    {category.subcategories.length} subcategory/ies
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Category Rules */}
        <div className="mt-8 bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Category Rules</h2>
          <div className="space-y-3">
            <div className="flex gap-3 items-start">
              <div className="w-6 h-6 rounded-full bg-yellow-400 flex items-center justify-center text-xs font-bold mt-0.5">
                1
              </div>
              <div>
                <p className="font-semibold text-gray-900">Men Category</p>
                <p className="text-sm text-gray-600">Supports Watches, Shirts, and Pants subcategories</p>
              </div>
            </div>
            <div className="flex gap-3 items-start">
              <div className="w-6 h-6 rounded-full bg-yellow-400 flex items-center justify-center text-xs font-bold mt-0.5">
                2
              </div>
              <div>
                <p className="font-semibold text-gray-900">Women Category</p>
                <p className="text-sm text-gray-600">Supports only Watches subcategory</p>
              </div>
            </div>
            <div className="flex gap-3 items-start">
              <div className="w-6 h-6 rounded-full bg-yellow-400 flex items-center justify-center text-xs font-bold mt-0.5">
                3
              </div>
              <div>
                <p className="font-semibold text-gray-900">Kids Category</p>
                <p className="text-sm text-gray-600">Supports only Watches subcategory</p>
              </div>
            </div>
            <div className="flex gap-3 items-start">
              <div className="w-6 h-6 rounded-full bg-yellow-400 flex items-center justify-center text-xs font-bold mt-0.5">
                4
              </div>
              <div>
                <p className="font-semibold text-gray-900">Invalid Combinations</p>
                <p className="text-sm text-gray-600">System prevents adding products with invalid category-subcategory combinations</p>
              </div>
            </div>
          </div>
        </div>

        {/* Usage Tips */}
        <div className="mt-8 bg-green-50 border border-green-200 rounded-xl p-6">
          <h3 className="font-semibold text-green-900 mb-3">💡 Usage Tips</h3>
          <ul className="space-y-2 text-sm text-green-800">
            <li>• Always select a category before choosing a subcategory</li>
            <li>• Subcategories will automatically filter based on the selected category</li>
            <li>• Products with invalid category-subcategory pairs cannot be saved</li>
            <li>• All prices are displayed in Indian Rupees (₹)</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ManageCategories;
