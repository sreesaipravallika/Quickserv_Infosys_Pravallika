import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LoginNew from "./pages/LoginNew";
import LoginTest from "./pages/LoginTest";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import ProviderDashboard from "./pages/ProviderDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import ProviderBooking from "./pages/ProviderBooking";
import SimpleProviderView from "./pages/SimpleProviderView";
import ServiceBrands from "./pages/ServiceBrands";
import ServiceSearch from "./pages/ServiceSearch";
import DatabaseConsole from "./pages/DatabaseConsole";
import MyReviews from "./pages/MyReviews";
import Wallet from "./pages/Wallet";
import Profile from "./pages/Profile";
import CategoryManagement from "./pages/CategoryManagement";
import BookingWithCoupon from "./pages/BookingWithCoupon";
import BookingTest from "./pages/BookingTest";
import SimpleBooking from "./pages/SimpleBooking";
import TimeSlotBooking from "./pages/TimeSlotBooking";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./components/ProtectedRoute";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          {/* Redirect root to login */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<LoginNew />} />
          <Route path="/login-test" element={<LoginTest />} />
          <Route path="/register" element={<Register />} />
          
          {/* Customer Routes */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute allowedRoles={["customer"]}>
                <Dashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/service-brands" 
            element={
              <ProtectedRoute allowedRoles={["customer"]}>
                <ServiceBrands />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/provider-booking" 
            element={
              <ProtectedRoute allowedRoles={["customer"]}>
                <ProviderBooking />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/simple-provider-view" 
            element={
              <ProtectedRoute allowedRoles={["customer"]}>
                <SimpleProviderView />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/service-search" 
            element={
              <ProtectedRoute allowedRoles={["customer"]}>
                <ServiceSearch />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/my-reviews" 
            element={
              <ProtectedRoute allowedRoles={["customer"]}>
                <MyReviews />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/wallet" 
            element={
              <ProtectedRoute allowedRoles={["customer"]}>
                <Wallet />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/booking-with-coupon" 
            element={
              <ProtectedRoute allowedRoles={["customer"]}>
                <BookingWithCoupon />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/booking-test" 
            element={
              <ProtectedRoute allowedRoles={["customer"]}>
                <BookingTest />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/simple-booking" 
            element={
              <ProtectedRoute allowedRoles={["customer"]}>
                <SimpleBooking />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/time-slot-booking" 
            element={
              <ProtectedRoute allowedRoles={["customer"]}>
                <TimeSlotBooking />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/database-console" 
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <DatabaseConsole />
              </ProtectedRoute>
            } 
          />
          
          {/* Provider Routes */}
          <Route 
            path="/provider-dashboard" 
            element={
              <ProtectedRoute allowedRoles={["provider"]}>
                <ProviderDashboard />
              </ProtectedRoute>
            } 
          />
          
          {/* Admin Routes */}
          <Route 
            path="/admin-dashboard" 
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminDashboard />
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/category-management" 
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <CategoryManagement />
              </ProtectedRoute>
            } 
          />
          
          {/* Shared Routes */}
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute allowedRoles={["customer", "provider", "admin"]}>
                <Profile />
              </ProtectedRoute>
            } 
          />
          
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

