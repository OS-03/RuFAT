import { motion } from 'motion/react';
import { User as UserIcon, Activity, LogOut } from 'lucide-react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import type { User } from '../utils/auth';
import { logout } from '../utils/auth';

interface DashboardPageProps {
  user: User;
  onNavigate: (page: string) => void;
  onLogout: () => void;
}

export function DashboardPage({ user, onNavigate, onLogout }: DashboardPageProps) {
  const handleLogout = () => {
    logout();
    onLogout();
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-[var(--teal-50)] via-white to-[var(--accent)]">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4"
        >
          <div>
            <h1 className="text-4xl sm:text-5xl mb-2 bg-gradient-to-r from-[var(--teal-700)] to-[var(--cyan-600)] bg-clip-text text-transparent">
              Welcome, {user.name}
            </h1>
            <p className="text-xl text-gray-600">Track your health journey and progress</p>
          </div>
          <div className="flex gap-3">
            <Button
              onClick={() => onNavigate('predict')}
              className="bg-gradient-to-r from-[var(--teal-600)] to-[var(--cyan-600)] hover:from-[var(--teal-700)] hover:to-[var(--cyan-700)] text-white"
            >
              <Activity className="w-5 h-5 mr-2" />
              New Assessment
            </Button>
            <Button
              onClick={handleLogout}
              variant="outline"
              className="border-2 border-gray-300 hover:bg-gray-50"
            >
              <LogOut className="w-5 h-5 mr-2" />
              Logout
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
