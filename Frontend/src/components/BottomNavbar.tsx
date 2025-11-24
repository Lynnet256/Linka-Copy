import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Home, User, MessageCircle, HelpCircle } from 'lucide-react';

const BottomNavbar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const navItems = [
    {
      path: '/app/home',
      label: 'Home',
      icon: Home,
      requiresAuth: false
    },
    {
      path: '/app/profile',
      label: 'Profile',
      icon: User,
      requiresAuth: true
    },
    {
      path: '/app/chatbot',
      label: 'AI Chat',
      icon: MessageCircle,
      requiresAuth: false
    },
    {
      path: '/app/help',
      label: 'Help',
      icon: HelpCircle,
      requiresAuth: false
    }
  ];

  const handleItemClick = (item: any) => {
    if (item.requiresAuth && !isAuthenticated) {
      navigate('/app/login');
      return;
    }
    navigate(item.path);
  };

  return (
    <>
      {/* Mobile Bottom Navbar */}
      <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden">
        <div 
          className="flex justify-around items-center py-2 backdrop-blur-md border-t border-white/20"
          style={{
            background: 'linear-gradient(135deg, rgba(75, 14, 30, 0.95), rgba(108, 31, 47, 0.95))'
          }}
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path || 
              (item.path === '/app/home' && location.pathname === '/');
            const isDisabled = item.requiresAuth && !isAuthenticated;

            return (
              <button
                key={item.path}
                onClick={() => handleItemClick(item)}
                disabled={isDisabled}
                className={`
                  flex flex-col items-center justify-center py-2 px-3 rounded-lg transition-all duration-200
                  ${isActive && !isDisabled 
                    ? 'bg-white/20 text-white shadow-lg' 
                    : isDisabled
                    ? 'text-gray-400 cursor-not-allowed'
                    : 'text-white/80 hover:text-white hover:bg-white/10'
                  }
                `}
              >
                <Icon 
                  size={20} 
                  className={`mb-1 ${isActive ? 'drop-shadow-sm' : ''}`}
                />
                <span className="text-xs font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
};

export default BottomNavbar;