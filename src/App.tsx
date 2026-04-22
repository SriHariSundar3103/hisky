import React, { useState, useEffect, FormEvent, MouseEvent } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingCart, User, Search, Menu, X, Instagram, Facebook, Twitter, ArrowRight, Star, Trash2, Plus, Minus, ArrowLeft, ChevronRight, Check, Eye } from 'lucide-react';
import { auth, googleProvider, signInWithPopup, signOut, onAuthStateChanged, db, doc, getDoc, setDoc, collection, getDocs, query, where, limit } from './lib/firebase';
import { Product, Order } from './lib/firebase';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart, Bar, PieChart, Pie, Cell, Legend 
} from 'recharts';
import { CartProvider, useCart } from './lib/CartContext';
import AdminDashboardNew from './admin/AdminDashboard';

// Components
const QuickViewModal = ({ product, isOpen, onClose }: { product: Product, isOpen: boolean, onClose: () => void }) => {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative bg-white w-full max-w-4xl max-h-[90vh] overflow-hidden rounded-2xl shadow-2xl flex flex-col md:flex-row"
          >
            <button 
              onClick={onClose}
              className="absolute top-4 right-4 z-10 bg-white/80 backdrop-blur p-2 rounded-full shadow-lg hover:bg-brand-accent transition-colors"
            >
              <X size={20} />
            </button>

            <div className="w-full md:w-1/2 aspect-square md:aspect-auto h-64 md:h-[600px] bg-brand-section">
              <img 
                src={product.image} 
                className="w-full h-full object-cover" 
                alt={product.name}
              />
            </div>

            <div className="w-full md:w-1/2 p-8 md:p-12 overflow-y-auto flex flex-col">
              <div className="mb-6">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{product.category} / {product.subcategory}</span>
                <h2 className="text-3xl font-display italic font-bold uppercase tracking-tighter text-brand-primary mt-2">{product.name}</h2>
              </div>

              <div className="mb-8">
                <p className="text-3xl font-mono font-bold text-brand-price mb-2">₹{product.price.toLocaleString('en-IN')}</p>
                <div className="h-px w-12 bg-brand-accent mb-6" />
                <p className="text-gray-500 text-sm leading-relaxed font-medium">
                  {product.description}
                </p>
              </div>

              <div className="mt-auto pt-8">
                <div className="flex items-center gap-4 mb-6">
                  <span className={`text-[10px] font-bold uppercase tracking-widest ${product.stock > 0 ? 'text-green-600' : 'text-red-500'}`}>
                    {product.stock > 0 ? `In Stock (${product.stock} units)` : 'Out of Stock'}
                  </span>
                </div>

                <div className="flex flex-col gap-3">
                  <button 
                    onClick={handleAdd}
                    disabled={product.stock === 0}
                    className={`w-full py-5 rounded-xl font-bold uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2 ${added ? 'bg-green-600 text-white' : 'btn-primary'}`}
                  >
                    {added ? <><Check size={18} /> Added to Bag</> : 'Add to Shopping Bag'}
                  </button>
                  <Link 
                    to={`/product/${product.id}`}
                    onClick={onClose}
                    className="w-full py-4 text-center text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 hover:text-brand-primary transition-colors"
                  >
                    View Full Details
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

const ProductCard = ({ product }: { product: Product, key?: string }) => {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);

  const handleAdd = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <>
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="group"
      >
        <Link to={`/product/${product.id}`} className="block">
          <div className="relative aspect-[3/4] bg-brand-section rounded-lg overflow-hidden mb-4 shadow-sm hover:shadow-md transition-all">
            <img 
              src={product.image} 
              alt={product.name} 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
              referrerPolicy="no-referrer" 
            />
            <div className="absolute top-4 left-4 flex flex-col gap-2">
              {product.stock < 10 && (
                <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-tighter shadow-sm w-fit">Limited</span>
              )}
            </div>
            
            <button 
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setIsQuickViewOpen(true);
              }}
              className="absolute top-4 right-4 bg-white/80 backdrop-blur p-2.5 rounded-full shadow-lg opacity-0 group-hover:opacity-100 translate-x-4 group-hover:translate-x-0 transition-all duration-300 hover:bg-brand-accent hover:text-brand-primary"
              title="Quick View"
            >
              <Eye size={18} />
            </button>

            <button 
              onClick={handleAdd}
              className={`absolute bottom-4 left-4 right-4 py-3 rounded font-bold transition-all duration-300 shadow-xl flex items-center justify-center gap-2 ${added ? 'bg-green-500 text-white translate-y-0 opacity-100' : 'bg-brand-primary text-white opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0'}`}
            >
              {added ? <><Check size={16} /> ADDED</> : 'ADD TO BAG'}
            </button>
          </div>
        </Link>
        <div className="px-1">
          <div className="flex justify-between items-center mb-1">
            <p className="text-gray-400 text-[10px] uppercase tracking-[0.2em] font-bold italic">{product.category} / {product.subcategory}</p>
          </div>
          <div className="flex justify-between items-start">
            <Link to={`/product/${product.id}`} className="hover:text-brand-hover transition-colors max-w-[70%]">
              <h3 className="font-bold text-sm md:text-md mb-1 leading-tight">{product.name}</h3>
            </Link>
            <p className="price-tag font-mono text-sm">₹{product.price.toLocaleString('en-IN')}</p>
          </div>
        </div>
      </motion.div>

      <QuickViewModal 
        product={product} 
        isOpen={isQuickViewOpen} 
        onClose={() => setIsQuickViewOpen(false)} 
      />
    </>
  );
};

const Navbar = ({ user }: { user: any }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { totalItems } = useCart();
  const navigate = useNavigate();
  
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
      setIsSearchOpen(false);
      setIsMenuOpen(false);
    }
  };

  const categories = [
    { name: 'MEN', sub: ['Watches', 'Shirts', 'Pants'] },
    { name: 'WOMEN', sub: ['Watches'] },
    { name: 'KIDS', sub: ['Watches'] }
  ];

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-brand-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link to="/" className="text-2xl font-display font-bold tracking-tighter hover:opacity-80 transition-opacity">Hi/sky</Link>
          <div className="hidden lg:flex gap-8">
            {categories.map((cat) => (
              <div key={cat.name} className="group relative py-4">
                <Link to={`/category/${cat.name}`} className="nav-link tracking-widest text-[11px] font-bold">{cat.name}</Link>
                {cat.sub.length > 0 && (
                  <div className="absolute top-full left-0 bg-white border border-brand-border shadow-xl py-4 flex flex-col gap-2 min-w-[160px] opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all">
                    {cat.sub.map(sub => (
                      <Link 
                        key={sub} 
                        to={`/category/${cat.name}?sub=${sub}`}
                        className="px-6 py-2 text-[10px] font-bold hover:bg-brand-section hover:text-brand-accent transition-colors"
                      >
                        {sub.toUpperCase()}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Desktop Search */}
          <form onSubmit={handleSearch} className="hidden md:flex items-center bg-brand-section px-3 py-1.5 rounded-full border border-brand-border focus-within:border-brand-accent transition-colors">
            <Search size={16} className="text-gray-400" />
            <input 
              type="text" 
              placeholder="Search Luxury..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-none outline-none px-2 text-sm w-32 xl:w-48 transition-all" 
            />
          </form>

          {/* Mobile Search Trigger */}
          <button onClick={() => setIsSearchOpen(!isSearchOpen)} className="md:hidden p-2 hover:bg-gray-50 rounded-full">
            <Search size={20} strokeWidth={1.5} />
          </button>
          
          <Link to="/cart" className="relative p-2 hover:bg-gray-50 rounded-full transition-colors group">
            <ShoppingCart size={20} strokeWidth={1.5} className="group-hover:scale-110 transition-transform" />
            {totalItems > 0 && (
              <span className="absolute top-1 right-1 bg-brand-accent text-[9px] font-bold h-4 w-4 flex items-center justify-center rounded-full border-2 border-white animate-in zoom-in">
                {totalItems}
              </span>
            )}
          </Link>

          {user ? (
            <div className="flex items-center gap-3 border-l border-brand-border pl-4">
              <Link to="/account" className="flex items-center gap-2 group">
                <img src={user.photoURL} alt="Profile" className="w-8 h-8 rounded-full border border-brand-border group-hover:border-brand-accent transition-colors" referrerPolicy="no-referrer" />
                <span className="hidden xl:inline text-xs font-bold uppercase tracking-wider">{user.displayName.split(' ')[0]}</span>
              </Link>
            </div>
          ) : (
            <button 
              onClick={() => signInWithPopup(auth, googleProvider)}
              className="bg-brand-primary text-white hover:bg-gray-800 px-4 py-2 rounded text-[10px] font-bold uppercase tracking-widest transition-all flex items-center gap-2"
            >
              <User size={14} /> Login
            </button>
          )}

          <button className="lg:hidden p-2" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Search Bar Expansion */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="md:hidden p-4 bg-white border-t border-brand-border shadow-lg"
          >
            <form onSubmit={handleSearch} className="flex items-center bg-brand-section px-4 py-2 rounded-lg border border-brand-border">
              <Search size={18} className="text-gray-400 mr-2" />
              <input 
                type="text" 
                placeholder="Search watches, shirts..." 
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent border-none outline-none flex-1 text-sm" 
              />
              <button type="submit" className="text-[10px] font-bold uppercase tracking-widest text-brand-accent ml-2">Search</button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="lg:hidden bg-white border-t border-brand-border absolute top-16 left-0 right-0 h-screen z-50 overflow-y-auto"
          >
            <div className="px-4 py-8 flex flex-col gap-2">
              {categories.map(cat => (
                <div key={cat.name} className="mb-6">
                  <Link 
                    to={`/category/${cat.name}`} 
                    onClick={() => setIsMenuOpen(false)} 
                    className="text-2xl font-display italic tracking-widest border-b-2 border-brand-accent block mb-4"
                  >
                    {cat.name}
                  </Link>
                  <div className="flex flex-wrap gap-4">
                    {cat.sub.map(sub => (
                      <Link 
                        key={sub} 
                        to={`/category/${cat.name}?sub=${sub}`}
                        onClick={() => setIsMenuOpen(false)}
                        className="text-xs font-bold uppercase tracking-widest bg-brand-section px-4 py-2 rounded"
                      >
                        {sub}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const Footer = () => (
  <footer className="bg-brand-primary text-white pt-20 pb-8 mt-24">
    <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-16">
      <div className="flex flex-col gap-6">
        <h3 className="text-3xl font-display font-bold tracking-tighter">Hi/sky</h3>
        <p className="text-gray-400 text-sm leading-relaxed font-medium">
          Global curator of exceptional luxury products. Bringing you the intersection of high fashion and technical horology.
        </p>
        <div className="flex gap-6">
          <Instagram size={18} className="text-gray-400 hover:text-brand-accent cursor-pointer transition-colors" />
          <Facebook size={18} className="text-gray-400 hover:text-brand-accent cursor-pointer transition-colors" />
          <Twitter size={18} className="text-gray-400 hover:text-brand-accent cursor-pointer transition-colors" />
        </div>
      </div>
      <div>
        <h4 className="text-[10px] font-bold mb-6 uppercase tracking-[0.3em] text-brand-accent">Menu</h4>
        <ul className="flex flex-col gap-3 text-gray-300 text-sm font-medium">
          <li><Link to="/category/watches" className="hover:text-white transition-colors">Watches</Link></li>
          <li><Link to="/category/men" className="hover:text-white transition-colors">Men's Editorial</Link></li>
          <li><Link to="/category/women" className="hover:text-white transition-colors">Women's Lookbook</Link></li>
          <li><Link to="/all" className="hover:text-white transition-colors">All Products</Link></li>
        </ul>
      </div>
      <div>
        <h4 className="text-[10px] font-bold mb-6 uppercase tracking-[0.3em] text-brand-accent">Company</h4>
        <ul className="flex flex-col gap-3 text-gray-300 text-sm font-medium">
          <li className="hover:text-white cursor-pointer transition-colors">About Us</li>
          <li className="hover:text-white cursor-pointer transition-colors">Sustainability</li>
          <li className="hover:text-white cursor-pointer transition-colors">Store Locator</li>
          <li className="hover:text-white cursor-pointer transition-colors">Careers</li>
        </ul>
      </div>
      <div>
        <h4 className="text-[10px] font-bold mb-6 uppercase tracking-[0.3em] text-brand-accent">Newsletter</h4>
        <p className="text-gray-400 text-sm mb-6 leading-relaxed">Join our private list to receive early access to new collections and exclusive events.</p>
        <div className="flex gap-2">
          <input type="email" placeholder="ENTER EMAIL" className="bg-white/5 border border-white/10 px-4 py-3 rounded flex-1 text-xs outline-none focus:border-brand-accent transition-colors" />
          <button className="bg-brand-accent text-brand-primary px-6 py-3 rounded text-[10px] font-bold tracking-widest hover:bg-brand-hover transition-all">JOIN</button>
        </div>
      </div>
    </div>
    <div className="max-w-7xl mx-auto px-4 mt-24 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6 text-[10px] text-gray-500 font-bold tracking-[0.2em]">
      <p>&copy; {new Date().getFullYear()} HI/SKY GLOBAL RETAIL</p>
      <div className="flex gap-8">
        <span className="hover:text-white cursor-pointer">PRIVACY</span>
        <span className="hover:text-white cursor-pointer">TERMS</span>
        <span className="hover:text-white cursor-pointer">COOKIES</span>
      </div>
    </div>
  </footer>
);

const AdminDashboard = ({ user }: { user: any }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'manage' | 'add' | 'categories'>('overview');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  // Manage Products State
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [productSnap, orderSnap] = await Promise.all([
        getDocs(collection(db, 'products')),
        getDocs(collection(db, 'orders'))
      ]);
      
      setProducts(productSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));
      setOrders(orderSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Order)));
    } catch (err) {
      console.error("Error fetching admin data:", err);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (user?.isAdmin) fetchData();
  }, [user]);

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        setProducts(prev => prev.filter(p => p.id !== id));
        alert('Product deletion request processed.');
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleToggleTrending = async (product: Product) => {
    try {
      const ref = doc(db, 'products', product.id);
      await setDoc(ref, { isTrending: !product.isTrending }, { merge: true });
      fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  if (!user) return <div className="p-32 text-center font-display text-4xl italic">Please login to access admin.</div>;
  if (!user.isAdmin) return (
    <div className="p-32 text-center max-w-2xl mx-auto">
      <h2 className="text-4xl font-display italic mb-6 uppercase tracking-tighter text-brand-primary">Access Restricted</h2>
      <p className="text-gray-500 mb-12 leading-relaxed text-sm font-medium">
        Administrative privileges required. Redirecting to home...
      </p>
      <Link to="/" className="btn-primary py-3 px-8 text-[11px] font-bold tracking-widest uppercase">Return to Store</Link>
    </div>
  );

  // Sales Data Processing
  const processSalesData = () => {
    const daily: Record<string, number> = {};
    const categoryRevenue: Record<string, number> = { 'Men': 0, 'Women': 0, 'Kids': 0 };
    const productSales: Record<string, { name: string, quantity: number, revenue: number }> = {};

    orders.forEach(order => {
      const date = new Date(order.createdAt).toLocaleDateString();
      daily[date] = (daily[date] || 0) + order.totalAmount;

      order.items.forEach(item => {
        const product = products.find(p => p.id === item.productId);
        if (product) {
          categoryRevenue[product.category] += item.price * item.quantity;
        }
        
        if (!productSales[item.productId]) {
          productSales[item.productId] = { name: item.name, quantity: 0, revenue: 0 };
        }
        productSales[item.productId].quantity += item.quantity;
        productSales[item.productId].revenue += item.price * item.quantity;
      });
    });

    const chartDataDaily = Object.entries(daily).map(([date, amount]) => ({ date, amount })).sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const chartDataCategory = Object.entries(categoryRevenue).map(([name, value]) => ({ name, value }));
    const topProducts = Object.values(productSales).sort((a, b) => b.revenue - a.revenue).slice(0, 5);

    return { chartDataDaily, chartDataCategory, topProducts };
  };

  const { chartDataDaily, chartDataCategory, topProducts } = processSalesData();

  const totalRevenue = orders.reduce((acc, curr) => acc + curr.totalAmount, 0);

  const stats = {
    total: products.length,
    revenue: totalRevenue,
    orders: orders.length,
    trending: products.filter(p => p.isTrending).length,
    lowStock: products.filter(p => p.stock < 10).length
  };

  const COLORS = ['#FFD814', '#232F3E', '#111111', '#B12704'];

  return (
    <div className="flex min-h-screen bg-[#F7F8FA] font-sans">
      {/* Sidebar */}
      <aside className="w-[240px] bg-white border-r border-[#E6E6E6] flex flex-col fixed h-full z-20">
        <div className="p-8 border-b border-[#E6E6E6]">
          <Link to="/" className="text-2xl font-display font-bold tracking-tighter text-brand-primary">Hi/sky Admin</Link>
        </div>
        
        <nav className="flex-grow py-6 px-4 space-y-2">
          {[
            { id: 'overview', label: 'Dashboard Overview', icon: <Menu size={18} /> },
            { id: 'add', label: 'Add Product', icon: <Plus size={18} /> },
            { id: 'manage', label: 'Manage Products', icon: <Search size={18} /> },
            { id: 'categories', label: 'Categories', icon: <Star size={18} /> },
          ].map(item => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id as any);
                setEditingProduct(null);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-bold uppercase tracking-widest transition-all ${
                activeTab === item.id 
                  ? 'bg-brand-accent text-brand-primary shadow-sm' 
                  : 'text-gray-500 hover:bg-gray-50 hover:text-brand-primary'
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>
        
        <div className="p-6 border-t border-[#E6E6E6]">
          <button 
            onClick={() => signOut(auth)}
            className="w-full flex items-center gap-3 px-4 py-3 text-red-500 font-bold uppercase tracking-widest text-[11px] hover:bg-red-50 rounded-lg transition-all"
          >
            <X size={18} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-[240px] flex-grow p-12 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          {activeTab === 'overview' && (
            <div className="space-y-12">
              <header className="flex justify-between items-end">
                <div>
                  <h1 className="text-4xl font-display font-bold italic uppercase tracking-tighter text-brand-primary">Overview</h1>
                  <p className="text-gray-400 font-medium tracking-widest text-[10px] uppercase mt-2">Store Performance & Metrics</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1">Lifetime Revenue</p>
                  <p className="text-3xl font-mono font-bold text-brand-price">₹{stats.revenue.toLocaleString('en-IN')}</p>
                </div>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  { label: 'Total Products', value: stats.total, color: 'text-brand-primary' },
                  { label: 'Total Orders', value: stats.orders, color: 'text-indigo-600' },
                  { label: 'Low Stock', value: stats.lowStock, color: 'text-red-600' },
                  { label: 'Trending', value: stats.trending, color: 'text-brand-accent' },
                ].map((stat, i) => (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    key={stat.label} 
                    className="bg-white p-6 rounded-2xl shadow-sm border border-[#E6E6E6]"
                  >
                    <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-2">{stat.label}</p>
                    <p className={`text-4xl font-display font-bold italic ${stat.color}`}>{stat.value}</p>
                  </motion.div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 bg-white p-10 rounded-3xl shadow-sm border border-[#E6E6E6]">
                  <h3 className="text-xl font-display font-bold uppercase italic tracking-widest mb-10">Sales Performance</h3>
                  <div className="h-[300px] w-full">
                    {chartDataDaily.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chartDataDaily}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E6E6E6" />
                          <XAxis 
                            dataKey="date" 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{ fontSize: 10, fontWeight: 700, fill: '#9CA3AF' }} 
                            dy={10}
                          />
                          <YAxis 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{ fontSize: 10, fontWeight: 700, fill: '#9CA3AF' }} 
                            tickFormatter={(val) => `₹${val}`}
                          />
                          <Tooltip 
                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                            labelStyle={{ textTransform: 'uppercase', fontSize: '10px', fontWeight: 800, letterSpacing: '0.1em', marginBottom: '4px' }}
                          />
                          <Line 
                            type="monotone" 
                            dataKey="amount" 
                            stroke="#FFD814" 
                            strokeWidth={4} 
                            dot={{ fill: '#FFD814', strokeWidth: 2, r: 4, stroke: '#fff' }} 
                            activeDot={{ r: 6, stroke: '#FFD814', strokeWidth: 4 }} 
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex items-center justify-center bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                        <p className="text-gray-400 text-xs font-bold uppercase tracking-widest italic">Awaiting First Sales Record...</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-white p-10 rounded-3xl shadow-sm border border-[#E6E6E6]">
                  <h3 className="text-xl font-display font-bold uppercase italic tracking-widest mb-10">Category Revenue</h3>
                  <div className="h-[300px] w-full">
                    {chartDataCategory.some(d => d.value > 0) ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={chartDataCategory}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                            stroke="none"
                          >
                            {chartDataCategory.map((_entry: any, index: number) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip 
                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                            formatter={(val: number) => [`₹${val.toLocaleString()}`, 'Revenue']}
                          />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      <div className="h-full flex items-center justify-center bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                        <p className="text-gray-400 text-xs font-bold uppercase tracking-widest italic text-center px-6">Initializing Market Analytics...</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="bg-white p-10 rounded-3xl shadow-sm border border-[#E6E6E6]">
                  <h3 className="text-xl font-display font-bold uppercase italic tracking-widest mb-8">Top Selling Artifacts</h3>
                  <div className="space-y-6">
                    {topProducts.length > 0 ? topProducts.map((p, i) => (
                      <div key={p.name} className="flex items-center justify-between pb-6 border-b border-gray-100 last:border-0 last:pb-0">
                        <div className="flex items-center gap-4">
                          <div className="w-8 h-8 flex items-center justify-center bg-brand-section rounded-full text-[10px] font-bold">#{i+1}</div>
                          <div>
                            <p className="font-bold text-sm tracking-tight">{p.name}</p>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">{p.quantity} Units Sold</p>
                          </div>
                        </div>
                        <p className="font-mono font-bold text-brand-primary text-sm">₹{p.revenue.toLocaleString('en-IN')}</p>
                      </div>
                    )) : (
                      <div className="py-12 text-center">
                        <p className="text-gray-400 text-xs font-bold uppercase tracking-widest italic">No sales volume detected yet.</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="bg-white p-10 rounded-3xl shadow-sm border border-[#E6E6E6]">
                  <h3 className="text-xl font-display font-bold uppercase italic tracking-widest mb-8">Recently Catalogued</h3>
                  <div className="space-y-6">
                    {products.slice(0, 5).map(p => (
                      <div key={p.id} className="flex items-center justify-between pb-6 border-b border-gray-100 last:border-0 last:pb-0">
                        <div className="flex items-center gap-4">
                          <img src={p.image} className="w-12 h-12 rounded object-cover shadow-sm" />
                          <div>
                            <p className="font-bold text-sm leading-tight">{p.name}</p>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">{p.category} / {p.subcategory}</p>
                          </div>
                        </div>
                        <p className="font-mono font-bold text-brand-price text-sm">₹{p.price.toLocaleString('en-IN')}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {(activeTab === 'add' || editingProduct) && (
            <div className="space-y-12">
              <header className="flex justify-between items-center">
                <div>
                  <h1 className="text-4xl font-display font-bold italic uppercase tracking-tighter text-brand-primary">
                    {editingProduct ? 'Edit Product' : 'Add Product'}
                  </h1>
                  <p className="text-gray-400 font-medium tracking-widest text-[10px] uppercase mt-2">Inventory Management</p>
                </div>
                {editingProduct && (
                  <button 
                    onClick={() => { setEditingProduct(null); setActiveTab('manage'); }}
                    className="text-[10px] font-bold uppercase tracking-widest text-gray-400 hover:text-brand-primary flex items-center gap-2"
                  >
                    <ArrowLeft size={14} /> Cancel Editing
                  </button>
                )}
              </header>

              <motion.div 
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white rounded-3xl shadow-sm border border-[#E6E6E6] p-10"
              >
                <AddEditProductForm 
                  initialData={editingProduct || undefined} 
                  onSuccess={() => {
                    fetchData();
                    setEditingProduct(null);
                    setActiveTab('manage');
                  }} 
                />
              </motion.div>
            </div>
          )}

          {activeTab === 'manage' && !editingProduct && (
            <div className="space-y-12">
              <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                  <h1 className="text-4xl font-display font-bold italic uppercase tracking-tighter text-brand-primary">Inventory</h1>
                  <p className="text-gray-400 font-medium tracking-widest text-[10px] uppercase mt-2">Manage & Curate Storefront</p>
                </div>
                
                <div className="flex flex-wrap gap-4">
                  <div className="bg-white px-4 py-2 rounded-full border border-[#E6E6E6] flex items-center gap-3">
                    <Search size={14} className="text-gray-400" />
                    <input 
                      type="text" 
                      placeholder="Search items..." 
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="bg-transparent border-none outline-none text-xs font-medium w-40"
                    />
                  </div>
                  <select 
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="bg-white px-4 py-2 rounded-full border border-[#E6E6E6] text-xs font-bold uppercase tracking-widest outline-none appearance-none cursor-pointer"
                  >
                    <option value="All">All Categories</option>
                    <option value="Men">Men</option>
                    <option value="Women">Women</option>
                    <option value="Kids">Kids</option>
                  </select>
                </div>
              </header>

              <div className="bg-white rounded-3xl border border-[#E6E6E6] overflow-hidden shadow-sm">
                <table className="w-full text-left">
                  <thead className="bg-[#F7F8FA] border-b border-[#E6E6E6]">
                    <tr>
                      <th className="px-8 py-5 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">Artifact</th>
                      <th className="px-8 py-5 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">Class</th>
                      <th className="px-8 py-5 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">Valuation</th>
                      <th className="px-8 py-5 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400">Inventory</th>
                      <th className="px-8 py-5 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-400 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {products
                      .filter(p => {
                        const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
                        const matchesFilter = filterCategory === 'All' || p.category === filterCategory;
                        return matchesSearch && matchesFilter;
                      })
                      .map(p => (
                      <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-4">
                            <div className="relative">
                              <img src={p.image} className="w-12 h-12 rounded-lg object-cover border border-gray-100 shadow-sm" />
                              {p.isTrending && (
                                <div className="absolute -top-1 -right-1 bg-brand-accent text-brand-primary p-0.5 rounded-full ring-2 ring-white">
                                  <Star size={8} fill="currentColor" />
                                </div>
                              )}
                            </div>
                            <div>
                              <p className="font-bold text-sm tracking-tight">{p.name}</p>
                              <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">{p.subcategory}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-6 text-[10px] font-bold uppercase tracking-widest text-gray-500 italic">{p.category}</td>
                        <td className="px-8 py-6 font-mono font-bold text-sm text-brand-price">₹{p.price.toLocaleString('en-IN')}</td>
                        <td className="px-8 py-6">
                          <div className="flex flex-col gap-1">
                            <span className={`text-[10px] font-bold uppercase tracking-tighter ${p.stock > 10 ? 'text-green-600' : 'text-red-500'}`}>
                              {p.stock} Units
                            </span>
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <div className="flex justify-end gap-2">
                            <button 
                              onClick={() => { setEditingProduct(p); setActiveTab('add'); }}
                              className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                            >
                              <Search size={16} />
                            </button>
                            <button 
                              onClick={() => handleToggleTrending(p)}
                              className={`p-2 rounded-lg transition-all ${p.isTrending ? 'text-brand-accent bg-brand-accent/10' : 'text-gray-400 hover:text-brand-accent hover:bg-brand-section'}`}
                            >
                              <Star size={16} fill={p.isTrending ? 'currentColor' : 'none'} />
                            </button>
                            <button 
                              onClick={() => handleDelete(p.id)}
                              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'categories' && (
            <div className="space-y-12">
              <header>
                <h1 className="text-4xl font-display font-bold italic uppercase tracking-tighter text-brand-primary">Category Logic</h1>
                <p className="text-gray-400 font-medium tracking-widest text-[10px] uppercase mt-2">Operational Guidelines</p>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {[
                  { name: 'Men', sub: 'Watches / Shirts / Pants', description: 'Primary high-performance fashion section.' },
                  { name: 'Women', sub: 'Watches (Strict)', description: 'Elegant horology exclusives.' },
                  { name: 'Kids', sub: 'Watches (Strict)', description: 'Next-generation precision tools.' },
                ].map(cat => (
                  <div key={cat.name} className="bg-white p-8 rounded-3xl border border-[#E6E6E6] shadow-sm">
                    <h3 className="text-2xl font-display italic font-bold uppercase tracking-widest mb-4">{cat.name}</h3>
                    <p className="text-xs font-bold text-brand-accent uppercase tracking-[0.2em] mb-4">{cat.sub}</p>
                    <p className="text-gray-500 text-sm leading-relaxed">{cat.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

const AddEditProductForm = ({ initialData, onSuccess }: { initialData?: Product, onSuccess: () => void }) => {
  const [formData, setFormData] = useState<Partial<Product>>(initialData || {
    name: '', price: 0, category: 'Men', subcategory: 'Watches', description: '', image: '', stock: 10, isTrending: false
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const subcategoryOptions: Record<string, string[]> = {
    'Men': ['Watches', 'Shirts', 'Pants'],
    'Women': ['Watches'],
    'Kids': ['Watches']
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.price || !formData.image) {
      alert('Please fill all required fields including image URL.');
      return;
    }
    
    setIsSubmitting(true);
    try {
      const id = initialData?.id || formData.name.toLowerCase().replace(/\s+/g, '-');
      const ref = doc(db, 'products', id);
      
      const payload = {
        ...formData,
        id,
        updatedAt: new Date().toISOString(),
        ...(initialData ? {} : { createdAt: new Date().toISOString() })
      };

      await setDoc(ref, payload, { merge: true });
      alert(initialData ? 'Product updated!' : 'Product catalogued!');
      onSuccess();
    } catch (err) {
      console.error(err);
      alert('Action failed. Security protocols active.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
      <div className="flex flex-col gap-2">
        <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Identification (Name)</label>
        <input 
          type="text" 
          value={formData.name} 
          onChange={e => setFormData({...formData, name: e.target.value})} 
          className="bg-white border border-[#E6E6E6] p-4 rounded-xl outline-none focus:border-brand-accent text-sm font-medium" 
          required 
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Valuation (INR)</label>
        <div className="relative">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-mono">₹</span>
          <input 
            type="number" 
            value={formData.price} 
            onChange={e => setFormData({...formData, price: parseFloat(e.target.value)})} 
            className="w-full bg-white border border-[#E6E6E6] p-4 pl-10 rounded-xl outline-none focus:border-brand-accent text-sm font-mono font-bold" 
            required 
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Class (Category)</label>
        <select 
          value={formData.category} 
          onChange={e => {
            const cat = e.target.value;
            setFormData({
              ...formData, 
              category: cat as any, 
              subcategory: subcategoryOptions[cat][0] as any 
            });
          }} 
          className="bg-white border border-[#E6E6E6] p-4 rounded-xl outline-none focus:border-brand-accent text-xs font-bold uppercase tracking-widest cursor-pointer"
        >
          <option value="Men">Men</option>
          <option value="Women">Women</option>
          <option value="Kids">Kids</option>
        </select>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Sub-Classification</label>
        <select 
          value={formData.subcategory} 
          onChange={e => setFormData({...formData, subcategory: e.target.value as any})} 
          className="bg-white border border-[#E6E6E6] p-4 rounded-xl outline-none focus:border-brand-accent text-xs font-bold uppercase tracking-widest cursor-pointer"
        >
          {subcategoryOptions[formData.category || 'Men'].map(opt => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Inventory Units</label>
        <input 
          type="number" 
          value={formData.stock} 
          onChange={e => setFormData({...formData, stock: parseInt(e.target.value)})} 
          className="bg-white border border-[#E6E6E6] p-4 rounded-xl outline-none focus:border-brand-accent text-sm font-mono font-bold" 
        />
      </div>

      <div className="flex flex-col justify-end">
        <label className="flex items-center gap-4 cursor-pointer group bg-gray-50 p-4 rounded-xl border border-[#E6E6E6] hover:border-brand-accent transition-all">
          <input 
            type="checkbox" 
            checked={formData.isTrending} 
            onChange={e => setFormData({...formData, isTrending: e.target.checked})} 
            className="w-5 h-5 accent-brand-accent"
          />
          <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400 group-hover:text-brand-primary">Mark as Trending Artifact</span>
        </label>
      </div>

      <div className="flex flex-col gap-2 md:col-span-2">
        <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Visual Artifact (Image URL)</label>
        <div className="flex gap-4">
          <input 
            type="text" 
            value={formData.image} 
            onChange={e => setFormData({...formData, image: e.target.value})} 
            className="flex-grow bg-white border border-[#E6E6E6] p-4 rounded-xl outline-none focus:border-brand-accent text-xs" 
            placeholder="https://images.unsplash.com/..." 
            required 
          />
          {formData.image && (
            <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0 border border-brand-accent bg-white shadow-md">
              <img src={formData.image} className="w-full h-full object-cover" />
            </div>
          )}
        </div>
      </div>

      <div className="md:col-span-2 flex flex-col gap-2">
        <label className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Narrative (Description)</label>
        <textarea 
          value={formData.description} 
          onChange={e => setFormData({...formData, description: e.target.value})} 
          className="bg-white border border-[#E6E6E6] p-4 rounded-2xl h-40 outline-none focus:border-brand-accent text-sm leading-relaxed" 
          required 
        />
      </div>

      <div className="md:col-span-2 pt-8">
        <button 
          type="submit" 
          disabled={isSubmitting}
          className="w-full bg-brand-accent text-brand-primary py-5 rounded-2xl font-bold uppercase tracking-[0.3em] hover:bg-brand-hover transition-all shadow-xl active:scale-[0.99] disabled:opacity-50"
        >
          {isSubmitting ? 'SECURELY SAVING...' : (initialData ? 'Update Artifact' : 'Add to Collection')}
        </button>
      </div>
    </form>
  );
};

const SearchPage = () => {
  const [searchParams] = useSearchParams();
  const queryParam = searchParams.get('q') || '';
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResults = async () => {
      setLoading(true);
      const snapshot = await getDocs(collection(db, 'products'));
      const allProducts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
      
      const filtered = allProducts.filter(p => 
        p.name.toLowerCase().includes(queryParam.toLowerCase()) ||
        p.category.toLowerCase().includes(queryParam.toLowerCase()) ||
        p.subcategory?.toLowerCase().includes(queryParam.toLowerCase())
      );
      
      setProducts(filtered);
      setLoading(false);
    };
    fetchResults();
  }, [queryParam]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-24">
      <div className="mb-16">
        <h1 className="text-4xl font-display font-bold uppercase italic tracking-tighter mb-4">Results for: "{queryParam}"</h1>
        <p className="text-gray-500 font-medium tracking-widest text-[10px] uppercase">{products.length} Items Found</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {[1,2,3,4].map(i => <div key={i} className="aspect-[3/4] bg-brand-section animate-pulse rounded-lg" />)}
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-16">
          {products.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-24 bg-brand-section rounded-3xl">
          <h2 className="text-4xl font-display italic text-gray-300 uppercase mb-8">No matching artifacts found.</h2>
          <Link to="/" className="btn-primary py-3 px-10 tracking-widest text-xs">Explore All</Link>
        </div>
      )}
    </div>
  );
};

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const { addToCart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProduct = async () => {
      const docRef = doc(db, 'products', id || '');
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setProduct({ id: docSnap.id, ...docSnap.data() } as Product);
      }
      setLoading(false);
    };
    fetchProduct();
    window.scrollTo(0, 0);
  }, [id]);

  if (loading) return <div className="h-screen flex items-center justify-center animate-pulse font-display italic text-2xl">Loading luxury...</div>;
  if (!product) return <div className="h-screen flex flex-col items-center justify-center gap-4">
    <h2 className="text-4xl font-display italic">Product not found.</h2>
    <Link to="/" className="btn-primary py-2 px-6">Back to Home</Link>
  </div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-24">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-[10px] font-bold tracking-widest uppercase mb-12 hover:text-brand-accent transition-colors">
        <ArrowLeft size={14} /> Back
      </button>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-20">
        <motion.div 
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          className="aspect-[4/5] bg-brand-section rounded-2xl overflow-hidden"
        >
          <img src={product.image} alt={product.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex flex-col gap-8"
        >
          <div>
            <span className="text-brand-accent text-xs font-bold uppercase tracking-[0.4em] mb-4 block italic">{product.category} / {product.subcategory}</span>
            <h1 className="text-5xl md:text-6xl font-display uppercase italic font-bold leading-none tracking-tighter mb-4">{product.name}</h1>
            <p className="price-tag text-3xl font-mono text-brand-price">₹{product.price.toLocaleString('en-IN')}</p>
          </div>
          
          <div className="flex items-center gap-3 py-4 border-y border-brand-border">
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map(i => <Star key={i} size={14} className="fill-yellow-400 text-yellow-400" />)}
            </div>
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">(4.8 / 120 Reviews)</span>
          </div>
          
          <p className="text-gray-600 leading-relaxed font-medium text-lg">
            {product.description}
          </p>
          
          <div className="mt-8 flex flex-col gap-4">
            <button 
              onClick={() => addToCart(product)}
              className="bg-brand-primary text-white hover:bg-gray-800 py-5 px-8 rounded-lg font-bold text-sm uppercase tracking-[0.2em] transition-all shadow-2xl active:scale-[0.98] flex items-center justify-center gap-4"
            >
              Add to Shopping Bag <ChevronRight size={16} />
            </button>
            <div className="flex gap-4">
              <div className="flex-1 border border-brand-border rounded-lg p-4 flex flex-col gap-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Availability</span>
                <span className="text-xs font-bold">{product.stock > 0 ? `In Stock (${product.stock} units)` : 'Out of Stock'}</span>
              </div>
              <div className="flex-1 border border-brand-border rounded-lg p-4 flex flex-col gap-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Shipping</span>
                <span className="text-xs font-bold">Complimentary Express</span>
              </div>
            </div>
          </div>

          <div className="mt-12 text-[10px] text-gray-400 font-bold tracking-widest uppercase flex flex-col gap-4">
            <div className="flex justify-between items-center group cursor-pointer hover:text-brand-primary transition-colors">
              <span>Authenticity Guaranteed</span>
              <Plus size={12} />
            </div>
            <div className="flex justify-between items-center group cursor-pointer hover:text-brand-primary transition-colors">
              <span>Technical Specifications</span>
              <Plus size={12} />
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

const CartPage = () => {
  const { cart, removeFromCart, updateQuantity, totalPrice, totalItems } = useCart();
  const navigate = useNavigate();

  if (cart.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-8 px-4">
        <h2 className="text-6xl font-display italic uppercase tracking-tighter text-gray-200">Your bag is empty.</h2>
        <Link to="/" className="btn-primary py-4 px-12 tracking-[0.2em] font-bold text-sm">Continue Exploration</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-16">
      <h1 className="text-5xl font-display uppercase italic font-bold mb-16 tracking-tighter">Shopping Bag <span className="text-2xl text-gray-300 not-italic ml-4">({totalItems})</span></h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
        <div className="lg:col-span-2 flex flex-col gap-8">
          {cart.map(item => (
            <motion.div 
              layout
              key={item.id} 
              className="flex gap-6 border-b border-brand-border pb-8 items-center"
            >
              <div className="w-32 h-40 bg-brand-section rounded-lg overflow-hidden shrink-0">
                <img src={item.image} alt={item.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
              <div className="flex-grow flex flex-col gap-2">
                <div className="flex justify-between">
                  <h3 className="font-bold text-xl uppercase tracking-tight">{item.name}</h3>
                  <button onClick={() => removeFromCart(item.id)} className="text-gray-400 hover:text-red-500 transition-colors">
                    <Trash2 size={18} />
                  </button>
                </div>
                <p className="price-tag font-mono text-lg font-bold text-brand-price">₹{item.price.toLocaleString('en-IN')}</p>
                <div className="flex items-center gap-4 mt-4">
                  <div className="flex items-center gap-3 border border-brand-border rounded-full px-3 py-1">
                    <button onClick={() => updateQuantity(item.id, -1)} className="hover:text-brand-accent transition-colors"><Minus size={14} /></button>
                    <span className="font-mono font-bold text-sm min-w-[20px] text-center">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, 1)} className="hover:text-brand-accent transition-colors"><Plus size={14} /></button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
        
        <div className="lg:col-span-1">
          <div className="bg-brand-section rounded-2xl p-8 sticky top-24">
            <h3 className="text-xl font-bold uppercase tracking-widest mb-8 border-b border-brand-border pb-4">Order Summary</h3>
            <div className="flex flex-col gap-4 text-sm font-medium">
              <div className="flex justify-between">
                <span className="text-gray-500 uppercase tracking-widest">Subtotal</span>
                <span className="font-mono font-bold">₹{totalPrice.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 uppercase tracking-widest">Shipping</span>
                <span className="text-green-600 uppercase tracking-widest font-bold">Complimentary</span>
              </div>
              <div className="flex justify-between mt-4 pt-4 border-t border-brand-border text-xl font-bold">
                <span className="uppercase tracking-widest">Total</span>
                <span className="font-mono">₹{totalPrice.toLocaleString('en-IN')}</span>
              </div>
            </div>
            <button className="w-full bg-brand-primary text-white hover:bg-gray-800 py-5 rounded-xl font-bold text-sm uppercase tracking-[0.2em] mt-12 transition-all shadow-xl active:scale-[0.98]">
              Proceed to checkout
            </button>
            <p className="text-[10px] text-gray-400 text-center mt-6 uppercase tracking-widest font-bold">Secure payment processing guaranteed</p>
          </div>
        </div>
      </div>
    </div>
  );
};

const Home = () => {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      const q = query(collection(db, 'products'), limit(4));
      const snapshot = await getDocs(q);
      setFeaturedProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));
      setLoading(false);
    };
    fetchFeatured();
  }, []);

  return (
    <main>
      {/* Hero Section */}
      <section className="relative h-[90vh] flex items-center overflow-hidden bg-brand-primary">
        <motion.div 
          initial={{ scale: 1.1 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.5 }}
          className="absolute inset-0"
        >
          <img 
            src="https://images.unsplash.com/photo-1547996160-81dfa63595aa?q=80&w=1974&auto=format&fit=crop" 
            alt="Luxury Watch Hero" 
            className="w-full h-full object-cover opacity-50" 
            referrerPolicy="no-referrer"
          />
        </motion.div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 w-full">
          <div className="max-w-2xl text-white">
            <motion.span 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-brand-accent text-brand-primary px-4 py-1.5 font-bold text-[10px] uppercase tracking-[0.3em] rounded-sm mb-8 inline-block shadow-lg"
            >
              Curated Luxury
            </motion.span>
            <motion.h1 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-7xl md:text-9xl font-display leading-[0.85] mb-8 uppercase italic"
            >
              Precision &<br/>Style.
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-lg text-gray-300 mb-10 max-w-md font-medium leading-relaxed"
            >
              Exquisite timepieces and high-performance fashion for the uncompromising individual. 
            </motion.p>
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex flex-wrap gap-5"
            >
              <Link to="/category/Men?sub=Watches" className="bg-brand-accent text-brand-primary hover:bg-brand-hover py-4 px-10 text-[11px] font-bold uppercase tracking-widest rounded transition-all shadow-xl active:scale-95 flex items-center gap-3">
                Shop Watches <ArrowRight size={14} />
              </Link>
              <Link to="/category/Men" className="border border-white/20 hover:bg-white hover:text-brand-primary py-4 px-10 text-[11px] font-bold uppercase tracking-widest rounded transition-all backdrop-blur-sm">
                Explore Edits
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-32 bg-white">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex justify-between items-end mb-16">
            <div>
              <span className="text-brand-accent text-xs font-bold uppercase tracking-[0.3em] mb-4 block">Selection</span>
              <h2 className="text-5xl font-display italic font-bold uppercase tracking-tighter">Season Essentials</h2>
            </div>
            <Link to="/category/Men" className="text-[10px] font-bold border-b border-brand-accent pb-1 tracking-[0.2em] hover:text-brand-accent transition-colors">BROWSE ALL</Link>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-16">
            {loading ? (
              [1, 2, 3, 4].map(i => <div key={i} className="aspect-[3/4] bg-brand-section animate-pulse rounded-lg" />)
            ) : (
              featuredProducts.map(product => (
                <ProductCard key={product.id} product={product} />
              ))
            )}
          </div>
        </div>
      </section>

      {/* Brand Ethos */}
      <section className="py-32 bg-brand-section overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-20 items-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="absolute -top-10 -left-10 w-40 h-40 border-l border-t border-brand-accent opacity-30" />
            <img 
              src="https://images.unsplash.com/photo-1614164185128-e4ec99c436d7?q=80&w=2070&auto=format&fit=crop" 
              alt="Elegance" 
              className="rounded-2xl shadow-2xl relative z-10" 
              referrerPolicy="no-referrer"
            />
          </motion.div>
          <div className="flex flex-col gap-6">
            <span className="text-brand-accent text-xs font-bold uppercase tracking-[0.3em]">Our Philosophy</span>
            <h2 className="text-6xl font-display uppercase italic font-bold leading-none tracking-tighter mb-4">THE ART OF<br/>MAKING.</h2>
            <p className="text-gray-600 font-medium leading-relaxed text-lg italic">
              "We believe that true luxury is defined by the unseen details—the silent movement of a tourbillon, the hand-stitched reinforcement of a lapel, the weight of fine calfskin."
            </p>
            <p className="text-gray-500 leading-relaxed font-medium">
              At Hi/sky, we bridge the gap between traditional craftsmanship and contemporary aesthetics. Every piece in our collection is a testament to the pursuit of perfection.
            </p>
            <div className="mt-8">
              <Link to="/about" className="group flex items-center gap-4 text-[11px] font-bold tracking-[0.3em] uppercase">
                Discover More <span className="w-12 h-[1px] bg-brand-accent group-hover:w-20 transition-all" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};

const CategoryPage = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const sub = searchParams.get('sub');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      // Construct query based on category (id) and optional subcategory (sub)
      let q = query(collection(db, 'products'), where('category', '==', id || 'Men'));
      if (sub) {
        q = query(collection(db, 'products'), where('category', '==', id || 'Men'), where('subcategory', '==', sub));
      }
      
      const snapshot = await getDocs(q);
      setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));
      setLoading(false);
    };
    fetchProducts();
    window.scrollTo(0, 0);
  }, [id, sub]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-24 min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-baseline mb-16 border-b border-brand-border pb-8 gap-4">
        <div>
          <span className="text-brand-accent text-[10px] font-bold uppercase tracking-[0.4em] mb-4 block italic">Curated Selection</span>
          <h1 className="text-6xl md:text-7xl font-display uppercase italic font-bold tracking-tighter shrink-0">{sub ? `${id} ${sub}` : id}</h1>
        </div>
        <p className="text-gray-400 font-bold tracking-widest text-[10px] uppercase italic">{products.length} Masterpieces</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {[1,2,3,4,5,6,7,8].map(i => <div key={i} className="aspect-[3/4] bg-brand-section animate-pulse rounded-lg" />)}
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-16">
          {products.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="py-32 text-center bg-brand-section rounded-3xl">
          <h2 className="text-3xl font-display italic text-gray-400 uppercase tracking-widest font-bold">The collection is expanding.</h2>
          <Link to="/" className="btn-primary py-3 px-10 mt-8 tracking-widest text-[10px] font-bold inline-block uppercase">Return Home</Link>
        </div>
      )}
    </div>
  );
};

export default function App() {
  const [user, setUser] = useState<any>(null);
  
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // Handle User Profile Sync
        const userRef = doc(db, 'users', user.uid);
        const userDoc = await getDoc(userRef);
        
        if (!userDoc.exists()) {
          const newUser = {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName,
            photoURL: user.photoURL,
            isAdmin: user.email === 'sri352006@gmail.com',
            createdAt: new Date().toISOString()
          };
          await setDoc(userRef, newUser);
          setUser(newUser);
        } else {
          const data = userDoc.data();
          // Force admin status for the specified email even if the doc exists
          if (user.email === 'sri352006@gmail.com' && !data.isAdmin) {
            await setDoc(userRef, { ...data, isAdmin: true }, { merge: true });
            setUser({ ...user, ...data, isAdmin: true });
          } else {
            setUser({ ...user, ...data });
          }
        }
      } else {
        setUser(null);
      }
    });

    return () => unsubscribe();
  }, []);

  return (
    <CartProvider>
      <Router>
        <div className="flex flex-col min-h-screen">
          <Navbar user={user} />
          
          <div className="flex-grow">
            <AnimatePresence mode="wait">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/category/:id" element={<CategoryPage />} />
                <Route path="/search" element={<SearchPage />} />
                <Route path="/product/:id" element={<ProductDetail />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/account" element={<div className="py-24 text-center font-display text-4xl uppercase italic font-bold">Profile Hub</div>} />
                <Route path="/admin/*" element={<AdminDashboardNew />} />
                <Route path="*" element={<div className="py-24 text-center font-display text-4xl uppercase italic font-bold">404 - Artifact Missing</div>} />
              </Routes>
            </AnimatePresence>
          </div>

          <Footer />
        </div>
      </Router>
    </CartProvider>
  );
}
