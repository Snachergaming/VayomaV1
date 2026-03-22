import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ShakeEmergencyProvider } from "@/components/ShakeEmergencyProvider";
import SplashScreen from "./pages/SplashScreen";
import LoginScreen from "./pages/LoginScreen";
import ForgotPasswordScreen from "./pages/ForgotPasswordScreen";
import ResetPasswordScreen from "./pages/ResetPasswordScreen";
import HomeScreen from "./pages/HomeScreen";
import TrackingScreen from "./pages/TrackingScreen";
import SharedTrackingScreen from "./pages/SharedTrackingScreen";
import ZonesScreen from "./pages/ZonesScreen";
import ContactsScreen from "./pages/ContactsScreen";
import ProfileScreen from "./pages/ProfileScreen";
import SettingsScreen from "./pages/SettingsScreen";
import HelplinesScreen from "./pages/HelplinesScreen";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <ShakeEmergencyProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
          <Route path="/" element={<SplashScreen />} />
          <Route path="/login" element={<LoginScreen />} />
          <Route path="/forgot-password" element={<ForgotPasswordScreen />} />
          <Route path="/reset-password" element={<ResetPasswordScreen />} />
          <Route path="/home" element={<HomeScreen />} />
          <Route path="/tracking" element={<TrackingScreen />} />
          <Route path="/track" element={<SharedTrackingScreen />} />
          <Route path="/zones" element={<ZonesScreen />} />
          <Route path="/contacts" element={<ContactsScreen />} />
          <Route path="/profile" element={<ProfileScreen />} />
          <Route path="/settings" element={<SettingsScreen />} />
          <Route path="/helplines" element={<HelplinesScreen />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
        </BrowserRouter>
      </ShakeEmergencyProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
