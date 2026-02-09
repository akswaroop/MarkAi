
import React, { useState } from 'react';
import { LandingView } from './views/LandingView';
import { AboutView } from './views/AboutView';
import { DashboardView } from './views/DashboardView';

type ViewState = 'landing' | 'about' | 'dashboard';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>('landing');

  const navigateTo = (view: ViewState) => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setCurrentView(view);
  };

  return (
    <div className="min-h-screen bg-[#030712] text-gray-100 selection:bg-blue-500/30">
      {currentView === 'landing' && (
        <LandingView onStart={() => navigateTo('about')} />
      )}
      {currentView === 'about' && (
        <AboutView 
          onContinue={() => navigateTo('dashboard')} 
          onBack={() => navigateTo('landing')} 
        />
      )}
      {currentView === 'dashboard' && (
        <DashboardView onBack={() => navigateTo('about')} />
      )}
    </div>
  );
};

export default App;
