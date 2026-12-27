import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { SiteSettingsProvider } from "./context/SiteSettingsContext";
import Layout from "./components/Layout";
import ScrollToTop from "./components/ScrollToTop";
import Home from "./pages/Home";
import Results from "./pages/Results";
import HowToPlay from "./pages/HowToPlay";
import About from "./pages/About";
import Contact from "./pages/Contact";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import CookiePolicy from "./pages/CookiePolicy";
import Terms from "./pages/Terms";
import FixedNumbers from "./pages/FixedNumbers";
import Testimonials from "./pages/Testimonials";
import Login from "./pages/Login";
import Admin from "./pages/Admin";
import AdminSiteSettings from "./pages/AdminSiteSettings";
import AdminFixedNumbers from "./pages/AdminFixedNumbers";
import AdminWinningProofs from "./pages/AdminWinningProofs";
import AdminTestimonials from "./pages/AdminTestimonials";
import AdminChat from "./pages/AdminChat";
import { getToken } from "./api";
import "./App.css";

function RequireAuth({ children }) {
  return getToken() ? children : <Navigate to="/admin/login" replace />;
}

function withLayout(element) {
  return <Layout>{element}</Layout>;
}

export default function App() {
  return (
    <SiteSettingsProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={withLayout(<Home />)} />
          <Route path="/results" element={withLayout(<Results />)} />
          <Route path="/how-to-play" element={withLayout(<HowToPlay />)} />
          <Route path="/about" element={withLayout(<About />)} />
          <Route path="/contact" element={withLayout(<Contact />)} />
          <Route path="/privacy-policy" element={withLayout(<PrivacyPolicy />)} />
          <Route path="/cookie-policy" element={withLayout(<CookiePolicy />)} />
          <Route path="/terms" element={withLayout(<Terms />)} />
          <Route path="/fixed-numbers" element={withLayout(<FixedNumbers />)} />
          <Route path="/testimonials" element={withLayout(<Testimonials />)} />

          <Route path="/admin/login" element={<Login />} />
          <Route
            path="/admin"
            element={
              <RequireAuth>
                <Admin />
              </RequireAuth>
            }
          />
          <Route path="/admin/chat" element={<RequireAuth><AdminChat /></RequireAuth>} />
          <Route
            path="/admin/site"
            element={
              <RequireAuth>
                <AdminSiteSettings />
              </RequireAuth>
            }
          />
          <Route
            path="/admin/fixed-numbers"
            element={
              <RequireAuth>
                <AdminFixedNumbers />
              </RequireAuth>
            }
          />
          <Route
            path="/admin/winning-proofs"
            element={
              <RequireAuth>
                <AdminWinningProofs />
              </RequireAuth>
            }
          />
          <Route
            path="/admin/testimonials"
            element={
              <RequireAuth>
                <AdminTestimonials />
              </RequireAuth>
            }
          />
        </Routes>
      </BrowserRouter>
    </SiteSettingsProvider>
  );
}
