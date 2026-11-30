import React from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { ToastProvider } from './components/common/Toaster';
import { ModalProvider } from './context/ModalContext';
import { LanguageProvider } from './context/LanguageContext';
import { ProfileProvider } from './context/ProfileContext';
import { CommonProvider } from './context/CommonContext';
import { ModalContainer } from './components/modals';
import { Header } from './components/layout/Header/Header';
import { Footer } from './components/layout/Footer';
import { AppRoutes } from './routes/AppRoutes';
import { RouteMetaTracker } from './components/common/RouteMetaTracker';
import { ScrollToTop } from './components/common/ScrollToTop';

function AppContent() {
  const location = useLocation();
  const isBookingFlow = 
    location.pathname.startsWith('/book-trial') || 
    location.pathname.startsWith('/book-free-trial') ||
    location.pathname.startsWith('/book-membership') ||
    location.pathname.startsWith('/book-a-membership') ||
    location.pathname.startsWith('/find-a-camp/book-camp') ||
    location.pathname.startsWith('/find-a-camp/booking') ||
    location.pathname.startsWith('/find-a-camp/booked') ||
    location.pathname.startsWith('/find-a-camp/waiting-list') ||
    location.pathname.startsWith('/find-a-camp/add-to-waiting-list') ||
    location.pathname.startsWith('/book-camp') ||
    location.pathname.startsWith('/holiday-camps/booking') ||
    location.pathname.startsWith('/holiday-camps/booked') ||
    location.pathname.startsWith('/holiday-waiting-list') ||
    location.pathname.startsWith('/add-to-waiting-list');

  return (
    <div className="min-h-screen flex flex-col">
      {/* Route change scroll-to-top handler */}
      <ScrollToTop />

      {/* Dynamic Route-level Meta Titles & SEO */}
      <RouteMetaTracker />

      {/* Sticky Header (suppressed on dedicated booking flow) */}
      {!isBookingFlow && <Header />}

      {/* Dynamic Route Pages */}
      <main className="flex-grow print:w-full print:m-0 print:p-0">
        <AppRoutes />
      </main>

      {/* Global Modal Overlay Container */}
      <div className="print:hidden">
        <ModalContainer />
      </div>

      {/* Universal Footer (suppressed on dedicated booking flow) */}
      {!isBookingFlow && (
        <div className="print:hidden">
          <Footer />
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <ToastProvider>
        <LanguageProvider>
          <ProfileProvider>
            <CommonProvider>
              <ModalProvider>
                <AppContent />
              </ModalProvider>
            </CommonProvider>
          </ProfileProvider>
        </LanguageProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
