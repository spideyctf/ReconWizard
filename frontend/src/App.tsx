import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import NewHeader from './components/NewHeader';
import NewHero from './components/NewHero';
import Footer from './components/Footer';
import DashboardView from './components/DashboardView';
import WebAppRecon from './components/WebAppRecon';
import ReportsView from './components/ReportsView';
import Features from './components/Features';
import Docs from './components/Docs';
import OSINTDashboard from './components/OSINTDashboard';

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <div className="dark">
        <div className="relative flex min-h-screen w-full flex-col bg-black text-white font-display">
          <div className="absolute inset-0 h-full w-full bg-black bg-[linear-gradient(to_right,rgba(0,255,65,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(0,255,65,0.05)_1px,transparent_1px)] bg-[size:50px_50px]"></div>
          <div className="relative flex h-full min-h-screen flex-col">
            <NewHeader />
            <main className="flex-1">
              <Routes>
                <Route path="/" element={<NewHero />} />
                <Route path="/dashboard" element={<DashboardView />} />
                <Route path="/features" element={<Features />} />
                <Route path="/docs" element={<Docs />} />
                <Route path="/web" element={<WebAppRecon />} />
                <Route path="/osint" element={<OSINTDashboard />} />
                <Route path="/reports" element={<ReportsView />} />
              </Routes>
            </main>
            <Footer />
          </div>
        </div>
      </div>
    </BrowserRouter>
  );
};

export default App;
