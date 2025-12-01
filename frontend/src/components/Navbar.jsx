
import { Link, useLocation } from "react-router-dom";

export default function Navbar() {
  const location = useLocation();
  const isLoginPage = location.pathname === "/";
  
  // Don't show navbar on login page
  if (isLoginPage) return null;

  return (
    <nav className="bg-gradient-to-r from-blue-600 via-blue-700 to-emerald-600 shadow-xl border-b border-blue-500/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo & Brand */}
          <div className="flex items-center space-x-4">
            <div className="flex-shrink-0 flex items-center space-x-3">
              {/* Logo */}
              <div className="w-7 h-7 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm border border-white/30">
                <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              
              {/* Brand Text */}
              <div className="hidden md:block">
                <h1 className="text-white font-bold text-xl tracking-tight">No More Tumor</h1>
                <p className="text-blue-100 text-xs">AI Brain Scan Analysis</p>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="flex items-center space-x-1">
            <NavLink 
              to="/dashboard" 
              icon={DashboardIcon}
              text="Dashboard"
              isActive={location.pathname === "/dashboard"}
            />
            
            <NavLink 
              to="/upload" 
              icon={UploadIcon}
              text="Upload"
              isActive={location.pathname === "/upload"}
            />
            
            <NavLink 
              to="/history" 
              icon={HistoryIcon}
              text="History"
              isActive={location.pathname === "/history"}
            />
            
            {/* Divider */}
            <div className="h-6 w-px bg-white/20 mx-2"></div>
            
            <NavLink 
              to="/" 
              icon={LogoutIcon}
              text="Logout"
              isLogout={true}
            />
          </div>
        </div>
      </div>

      {/* Mobile Menu Button (for future mobile support) */}
      <div className="md:hidden px-4 pb-2">
        <div className="flex space-x-1">
          <MobileNavLink to="/dashboard" text="Dashboard" icon={DashboardIcon} />
          <MobileNavLink to="/upload" text="Upload" icon={UploadIcon} />
          <MobileNavLink to="/history" text="History" icon={HistoryIcon} />
          <MobileNavLink to="/" text="Logout" icon={LogoutIcon} isLogout={true} />
        </div>
      </div>
    </nav>
  );
}

// Navigation Link Component
function NavLink({ to, icon: Icon, text, isActive, isLogout }) {
  const baseClasses = "flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 transform hover:scale-105";
  
  const activeClasses = isActive 
    ? "bg-white/20 text-white shadow-lg border border-white/30 backdrop-blur-sm" 
    : "text-blue-100 hover:text-white hover:bg-white/10";
    
  const logoutClasses = isLogout 
    ? "text-red-100 hover:text-white hover:bg-red-500/20 border border-red-300/30" 
    : "";

  return (
    <Link 
      to={to} 
      className={`${baseClasses} ${activeClasses} ${logoutClasses}`}
    >
      <Icon />
      <span className="hidden sm:block">{text}</span>
    </Link>
  );
}

// Mobile Navigation Link Component  
function MobileNavLink({ to, text, icon: Icon, isLogout }) {
  return (
    <Link 
      to={to} 
      className={`flex-1 flex flex-col items-center space-y-1 px-2 py-2 rounded-lg text-xs font-medium transition-all duration-200 ${
        isLogout 
          ? "text-red-100 hover:bg-red-500/20" 
          : "text-blue-100 hover:bg-white/10 hover:text-white"
      }`}
    >
      <Icon />
      <span>{text}</span>
    </Link>
  );
}

// Icon Components
function DashboardIcon() {
  return (
    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
    </svg>
  );
}

function UploadIcon() {
  return (
    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
    </svg>
  );
}

function HistoryIcon() {
  return (
    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
    </svg>
  );
}
