import React, { useState, useEffect } from 'react';
import { db, collection, getDocs, query, where } from '../../lib/firebase';
import { TrendingUp, Shirt, Users, Zap } from 'lucide-react';
import { Product } from '../../lib/firebase';

interface Stats {
  totalProducts: number;
  menProducts: number;
  womenProducts: number;
  kidsProducts: number;
  trendingProducts: number;
}

const DashboardOverview: React.FC = () => {
  const [stats, setStats] = useState<Stats>({
    totalProducts: 0,
    menProducts: 0,
    womenProducts: 0,
    kidsProducts: 0,
    trendingProducts: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const productsRef = collection(db, 'products');
        const allProducts = await getDocs(productsRef);
        const products = allProducts.docs.map((doc) => doc.data() as Product);

        setStats({
          totalProducts: products.length,
          menProducts: products.filter((p) => p.category === 'Men').length,
          womenProducts: products.filter((p) => p.category === 'Women').length,
          kidsProducts: products.filter((p) => p.category === 'Kids').length,
          trendingProducts: products.filter((p) => p.isTrending).length,
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const cards = [
    {
      title: 'Total Products',
      value: stats.totalProducts,
      icon: Package,
      color: 'bg-blue-50',
      textColor: 'text-blue-600',
      borderColor: 'border-blue-200',
    },
    {
      title: 'Men Products',
      value: stats.menProducts,
      icon: Users,
      color: 'bg-purple-50',
      textColor: 'text-purple-600',
      borderColor: 'border-purple-200',
    },
    {
      title: 'Women Products',
      value: stats.womenProducts,
      icon: Shirt,
      color: 'bg-pink-50',
      textColor: 'text-pink-600',
      borderColor: 'border-pink-200',
    },
    {
      title: 'Kids Products',
      value: stats.kidsProducts,
      icon: Zap,
      color: 'bg-yellow-50',
      textColor: 'text-yellow-600',
      borderColor: 'border-yellow-200',
    },
    {
      title: 'Trending Items',
      value: stats.trendingProducts,
      icon: TrendingUp,
      color: 'bg-green-50',
      textColor: 'text-green-600',
      borderColor: 'border-green-200',
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400"></div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 bg-gray-50 min-h-screen">
      <div className="max-w-7xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard Overview</h1>
          <p className="text-gray-600 mt-2">Welcome to your admin panel</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          {cards.map((card, index) => {
            const IconComponent = card.icon;
            return (
              <div
                key={index}
                className={`${card.color} border ${card.borderColor} rounded-xl p-6 transition-transform hover:shadow-lg`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-sm text-gray-600 font-medium">{card.title}</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{card.value}</p>
                  </div>
                  <div className={`${card.textColor} p-3 rounded-lg bg-white`}>
                    <IconComponent size={24} />
                  </div>
                </div>
                <div className="w-full h-1 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${card.textColor.replace('text-', 'bg-')}`}
                    style={{
                      width: `${Math.min((card.value / 100) * 100, 100)}%`,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Recent Activity or Additional Info */}
        <div className="mt-8 bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
          <p className="text-gray-600 text-sm">
            Use the sidebar to manage your products, add new items, and organize categories. All changes are saved in real-time to your database.
          </p>
        </div>
      </div>
    </div>
  );
};

// Icon component that wasn't imported
const Package = ({ size }: { size: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="16.5" y1="9.4" x2="7.5" y2="4.21"></line>
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
    <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
    <line x1="12" y1="22.08" x2="12" y2="12"></line>
  </svg>
);

export default DashboardOverview;
