import React from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from '../Navbar';
import HomeNavbar from '../HomeNavbar';
import BottomNavbar from '@/components/BottomNavbar';
import Footer from '../Footer';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const isHomePage = location.pathname === '/app/home' || location.pathname === '/';

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Top Navbar - Use HomeNavbar for home page, regular Navbar for others */}
      {isHomePage ? <HomeNavbar /> : <Navbar />}
      
      {/* Main Content */}
      <main className="flex-grow pb-16 md:pb-0">
        {children}
      </main>

      {/* Bottom Navbar - Mobile only */}
      <BottomNavbar />
      
      {/* Footer */}
      <Footer />
    </div>
  );
};

export default Layout;