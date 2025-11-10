import { useState, useEffect } from 'react';
import { Navigation } from './components/Navigation';
import { LandingPage } from './components/LandingPage';
import { PredictionPage } from './components/PredictionPage';
import { InsightsPage } from './components/InsightsPage';
import { AboutPage } from './components/AboutPage';
import { ContactPage } from './components/ContactPage';
import { AuthPage } from './components/AuthPage';
import { DashboardPage } from './components/DashboardPage';
import { Toaster } from './components/ui/sonner';
import { getCurrentUser } from './utils/auth';

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const currentUser = getCurrentUser();
    setUser(currentUser);
  }, []);

  const handleAuthSuccess = () => {
    const currentUser = getCurrentUser();
    setUser(currentUser);
    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentPage('home');
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'home':
        return <LandingPage onNavigate={setCurrentPage} />;
      case 'auth':
        return <AuthPage onAuthSuccess={handleAuthSuccess} />;
      case 'dashboard':
        return user ? <DashboardPage user={user} onNavigate={setCurrentPage} onLogout={handleLogout} /> : <LandingPage onNavigate={setCurrentPage} />;
      case 'predict':
        return <PredictionPage user={user || undefined} />;
      case 'insights':
        return <InsightsPage user={user || undefined} />;
      case 'about':
        return <AboutPage />;
      case 'contact':
        return <ContactPage />;
      default:
        return <LandingPage onNavigate={setCurrentPage} />;
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <Navigation currentPage={currentPage} onNavigate={setCurrentPage} user={user || undefined} />
      <main>{renderPage()}</main>
      <Toaster />
      
      {/* Footer */}
      <footer className="bg-gradient-to-br from-gray-900 to-gray-800 text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="text-xl mb-4">Obesity Predictor</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                AI-powered health assessment tool helping individuals understand and prevent obesity risk.
              </p>
            </div>
            
            <div>
              <h4 className="mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <button onClick={() => setCurrentPage('home')} className="text-gray-400 hover:text-white transition-colors">
                    Home
                  </button>
                </li>
                <li>
                  <button onClick={() => setCurrentPage('predict')} className="text-gray-400 hover:text-white transition-colors">
                    Predict
                  </button>
                </li>
                <li>
                  <button onClick={() => setCurrentPage('insights')} className="text-gray-400 hover:text-white transition-colors">
                    Insights
                  </button>
                </li>
                <li>
                  <button onClick={() => setCurrentPage('about')} className="text-gray-400 hover:text-white transition-colors">
                    About
                  </button>
                </li>
              </ul>
            </div>
            
            <div>
              <h4 className="mb-4">Resources</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <a href="#" className="text-gray-400 hover:text-white transition-colors">
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a href="#" className="text-gray-400 hover:text-white transition-colors">
                    Terms of Service
                  </a>
                </li>
                <li>
                  <a href="#" className="text-gray-400 hover:text-white transition-colors">
                    Medical Disclaimer
                  </a>
                </li>
                <li>
                  <button onClick={() => setCurrentPage('contact')} className="text-gray-400 hover:text-white transition-colors">
                    Contact Us
                  </button>
                </li>
              </ul>
            </div>
            
            <div>
              <h4 className="mb-4">Legal</h4>
              <p className="text-gray-400 text-sm leading-relaxed mb-3">
                This tool is for educational purposes only and is not a substitute for professional medical advice.
              </p>
              <p className="text-gray-400 text-sm">
                © 2025 Obesity Predictor. All rights reserved.
              </p>
            </div>
          </div>
          
          <div className="pt-8 border-t border-gray-700 text-center text-sm text-gray-400">
            <p>
              Made with ❤️ for better health awareness. Data stored locally. No PII collected without consent.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
