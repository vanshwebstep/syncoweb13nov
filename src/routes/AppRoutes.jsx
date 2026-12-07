import React, { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import HomePage from '../pages/Home';
import VenuesPage from '../pages/Venues';
import FindAClassPage from '../pages/FindAClass';
import BookingFlowPage from '../pages/BookingFlow';
import BookMembershipPage from '../pages/FindAClass/components/Book a Membership';
import ProgramsNewPage from '../pages/ProgramsNew';
import WhySamba from '../pages/WhySamba';
import Blog from '../pages/Blog';
import SingleBlog from '../pages/SingleBlog';
import BirthdayPartyPage from '../pages/BirthdayPartyPage';
import HolidayCampsPage from '../pages/HolidayCampsPage';
import ContactPage from '../pages/ContactPage';
import OnetoOne from '../pages/OnetoOne';
import CoachPage from '../pages/Coaches';
import VenueManagersPage from '../pages/VenueManagers';
import Franchise  from "../pages/Franchise"
import Waitinglist from '../pages/Waitinglist';
import OfferPage from '../pages/Waitinglist/components/OfferPage';
import OfferExpired from '../pages/Waitinglist/components/OfferExpired';
import Terms from '../pages/Terms';
import  PrivacyPolicy from '../pages/PrivacyPolicy';
import SafeguardingPolicy from '../pages/Safeguarding';
import AccessibilityStatement from '../pages/Accessibility';
import ResetPasswordPage from '../pages/ResetPassword';
import FindACampListing from '../pages/find-a-camp/FindACamp/FindACampListing';
import BookCamp from '../pages/find-a-camp/booking/book-camp/BookCamp';
import AddToWaitingList from '../pages/find-a-camp/booking/add-to-waiting-list/AddToWaitingList';
import CreateAccountOfferPage from '../pages/Offer/CreateAccountOfferPage';

const PARENT_PORTAL_URL = (
  import.meta.env?.VITE_PARENT_PORTAL_URL ||
  'https://parent-dash.netlify.app'
).replace(/\/+$/, '');

function WaitingListOfferRedirect() {
  const location = useLocation();

  useEffect(() => {
    const target = `${PARENT_PORTAL_URL}/waiting-list-offer${location.search || ''}`;
    window.location.replace(target);
  }, [location.search]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-8 text-center">
      <p className="text-[#042C89] font-semibold text-base">
        Redirecting to Samba Connect...
      </p>
    </div>
  );
}

function OfferRouteGate() {
  const location = useLocation();
  const hasToken = new URLSearchParams(location.search).has('token');
  return hasToken ? <WaitingListOfferRedirect /> : <OfferPage />;
}
export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/find-a-class" element={<FindAClassPage />} />
      <Route path="/book-trial" element={<BookingFlowPage />} />
      <Route path="/book-free-trial" element={<BookingFlowPage />} />
      <Route path="/book-membership" element={<BookMembershipPage />} />
      <Route path="/book-a-membership" element={<BookMembershipPage />} />
      <Route path="/waiting-list" element={<Waitinglist />} />
      <Route path="/waitinglist" element={<Waitinglist />} />
      <Route path="/waiting-list-offer" element={<WaitingListOfferRedirect />} />
      <Route path="/waiting-list/offer" element={<OfferRouteGate />} />
      <Route path="/waitinglist/offer" element={<OfferRouteGate />} />
      <Route path="/waiting-list/offer-expired" element={<OfferExpired />} />
      <Route path="/waitinglist/offer-expired" element={<OfferExpired />} />
      <Route path="/venues" element={<VenuesPage />} />
      <Route path="/road-to-rio" element={<ProgramsNewPage />} />
      <Route path="/programs" element={<ProgramsNewPage />} />
      <Route path="/why-samba" element={<WhySamba />} />
      <Route path="/about" element={<WhySamba />} />
      <Route path="/blog" element={<Blog />} />
      <Route path="/blog/:slug" element={<SingleBlog />} />
      <Route path="/birthday-party" element={<BirthdayPartyPage />} />
      <Route path="/birthday-parties" element={<Navigate to="/birthday-party" replace />} />
      <Route path="/holiday-camps" element={<HolidayCampsPage />} />
      <Route path="/find-a-camp" element={<FindACampListing />} />
      <Route path="/find-a-camp/book-camp" element={<BookCamp />} />
      <Route path="/find-a-camp/booking" element={<BookCamp />} />
      <Route path="/find-a-camp/booked" element={<BookCamp />} />
      <Route path="/book-camp" element={<BookCamp />} />
      <Route path="/holiday-camps/booking" element={<BookCamp />} />
      <Route path="/holiday-camps/booked" element={<BookCamp />} />
      <Route path="/find-a-camp/waiting-list" element={<AddToWaitingList />} />
      <Route path="/find-a-camp/add-to-waiting-list" element={<AddToWaitingList />} />
      <Route path="/holiday-waiting-list" element={<AddToWaitingList />} />
      <Route path="/add-to-waiting-list" element={<AddToWaitingList />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/contact-us" element={<Navigate to="/contact" replace />} />
      <Route path="/one-to-one" element={<OnetoOne />} />
      <Route path="/coaches" element={<CoachPage />} />
      <Route path="/venue-managers" element={<VenueManagersPage />} />
      <Route path="/franchise" element={<Franchise />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/terms-and-conditions" element={<Navigate to="/terms" replace />} />
      <Route path="/privacy" element={<PrivacyPolicy />} />
      <Route path="/privacy-policy" element={<Navigate to="/privacy" replace />} />
      <Route path="/safeguarding" element={<SafeguardingPolicy />} />
      <Route path="/safeguarding-policy" element={<Navigate to="/safeguarding" replace />} />
      <Route path="/accessibility" element={<AccessibilityStatement />} />
      <Route path="/accessibility-statement" element={<Navigate to="/accessibility" replace />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/password/reset" element={<ResetPasswordPage />} />
      <Route path="/offer/:offerToken" element={<CreateAccountOfferPage />} />
      <Route path="/offer" element={<CreateAccountOfferPage />} />
      <Route path="/create-account/:offerToken" element={<CreateAccountOfferPage />} />
      <Route path="/create-account" element={<CreateAccountOfferPage />} />
      <Route path="/auth/create-account" element={<CreateAccountOfferPage />} />

      <Route
        path="*"
        element={<div className="p-10">404 - Page Not Found</div>}
      />
    </Routes>
  );
}

export default AppRoutes;
