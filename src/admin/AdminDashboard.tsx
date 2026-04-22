import React, { useState, useEffect } from 'react';
import { Navigate, Routes, Route } from 'react-router-dom';
import { auth, onAuthStateChanged } from '../lib/firebase';
import AdminSidebar from './AdminSidebar';
import DashboardOverview from './pages/DashboardOverview';
import AddProduct from './pages/AddProduct';
import ManageProducts from './pages/ManageProducts';
import ManageCategories from './pages/ManageCategories';

interface AdminUser {
  email: string;
  uid: string;
}

const ADMIN_EMAIL = 'sri352006@gmail.com';

const AdminDashboard: React.FC = () => {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [isAuthChecked, setIsAuthChecked] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser?.email === ADMIN_EMAIL) {
        setUser({ email: currentUser.email, uid: currentUser.uid });
        setIsAdmin(true);
      } else {
        setUser(null);
        setIsAdmin(false);
      }
      setIsAuthChecked(true);
    });

    return () => unsubscribe();
  }, []);

  if (!isAuthChecked) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400"></div>
      </div>
    );
  }

  if (!isAdmin || !user) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <AdminSidebar userEmail={user.email} />
      <main className="flex-1 flex flex-col overflow-hidden md:ml-0">
        <div className="flex-1 overflow-auto">
          <Routes>
            <Route path="/" element={<DashboardOverview />} />
            <Route path="/add-product" element={<AddProduct />} />
            <Route path="/manage-products" element={<ManageProducts />} />
            <Route path="/categories" element={<ManageCategories />} />
          </Routes>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
