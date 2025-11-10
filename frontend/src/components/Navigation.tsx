import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Activity,
  Menu,
  X,
  User as UserIcon,
  LogOut,
} from "lucide-react";
import { Button } from "./ui/button";
import { logout } from "../utils/auth";
import type { User } from "../utils/auth";

interface NavigationProps {
  currentPage: string;
  onNavigate: (page: string) => void;
  user?: User;
}

export function Navigation({
  currentPage,
  onNavigate,
  user,
}: NavigationProps) {
  const handleLogout = () => {
    logout();
    onNavigate("home");
  };
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { id: "home", label: "Home" },
    ...(user ? [{ id: "dashboard", label: "Dashboard" }] : []),
    { id: "predict", label: "Predict" },
    { id: "insights", label: "Insights" },
    { id: "about", label: "About" },
    { id: "contact", label: "Contact" },
  ];

  const handleNavigate = (page: string) => {
    onNavigate(page);
    setMobileMenuOpen(false);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-[var(--border)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <button
            onClick={() => handleNavigate("home")}
            className="flex items-center space-x-2 group"
          >
            <div className="bg-gradient-to-br from-[var(--teal-600)] to-[var(--cyan-600)] p-2 rounded-lg group-hover:scale-105 transition-transform">
              <Activity className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-semibold bg-gradient-to-r from-[var(--teal-700)] to-[var(--cyan-600)] bg-clip-text text-transparent">
              RuFAT?
            </span>
          </button>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavigate(item.id)}
                className={`px-4 py-2 rounded-lg transition-colors relative ${
                  currentPage === item.id
                    ? "text-[var(--teal-700)]"
                    : "text-gray-600 hover:text-[var(--teal-600)]"
                }`}
              >
                {item.label}
                {currentPage === item.id && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-0 bg-[var(--teal-50)] rounded-lg -z-10"
                    transition={{
                      type: "spring",
                      bounce: 0.2,
                      duration: 0.6,
                    }}
                  />
                )}
              </button>
            ))}
          </div>

          {/* CTA Button */}
          <div className="hidden md:block">
            {user ? (
              <Button
                onClick={() => handleNavigate("dashboard")}
                className="bg-gradient-to-r from-[var(--teal-600)] to-[var(--cyan-600)] hover:from-[var(--teal-700)] hover:to-[var(--cyan-700)] text-white"
              >
                <UserIcon className="w-5 h-5 mr-2" />
                {user.name}
              </Button>
            ) : (
              <Button
                onClick={() => handleNavigate("auth")}
                className="bg-gradient-to-r from-[var(--teal-600)] to-[var(--cyan-600)] hover:from-[var(--teal-700)] hover:to-[var(--cyan-700)] text-white"
              >
                Sign In
              </Button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6 text-gray-600" />
            ) : (
              <Menu className="w-6 h-6 text-gray-600" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden border-t border-[var(--border)] bg-white"
          >
            <div className="px-4 py-4 space-y-2">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleNavigate(item.id)}
                  className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                    currentPage === item.id
                      ? "bg-[var(--teal-50)] text-[var(--teal-700)]"
                      : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {item.label}
                </button>
              ))}
              {user ? (
                <div className="flex flex-col gap-2">
                  <Button
                    onClick={() => handleNavigate("dashboard")}
                    className="w-full bg-gradient-to-r from-[var(--teal-600)] to-[var(--cyan-600)] hover:from-[var(--teal-700)] hover:to-[var(--cyan-700)] text-white"
                  >
                    <UserIcon className="w-5 h-5 mr-2" />
                    {user.name}
                  </Button>
                  <Button
                    onClick={handleLogout}
                    variant="outline"
                    className="w-full border-2 border-gray-300 hover:bg-gray-50 text-[var(--teal-700)]"
                  >
                    <LogOut className="w-5 h-5 mr-2" />
                    Logout
                  </Button>
                </div>
              ) : (
                <Button
                  onClick={() => handleNavigate("auth")}
                  className="w-full bg-gradient-to-r from-[var(--teal-600)] to-[var(--cyan-600)] hover:from-[var(--teal-700)] hover:to-[var(--cyan-700)] text-white"
                >
                  Sign In
                </Button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}