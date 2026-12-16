import "./App.css";
import Auth from "./pages/MainAuthPage/Auth";
import HomePage from "./pages/HomePage/HomePage";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "./components/Routes/ProtectedRoute";
import { PublicRoute } from "./components/Routes/PublicRoute";
import VerifyEmail from "./pages/VerifyEmailPage/VerifyEmail";
import ForgotPage from "./pages/ForgotPage/ForgotPage";
import ResetPasswordPage from "./pages/ResetPasswordPage/ResetPasswordPage";
import CreateUrlPage from "./pages/CreateUrlPage/CreateUrlPage";
import EditUrlPage from "./pages/EditUrlPage/EditUrlPage";
import DashboardLayout from "./pages/DashboardPage/DashboardLayout";
import VerifyLink from "./pages/VerifyLinkPage/VerifyLink";
import AnalyticsPage from "./components/Dashboard/Analytics/AnalyticsPage";
import PasswordPage from "./pages/PasswordPage/PasswordPage";

const App = () => {
  return (
    <div>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        theme="dark"
        toastClassName="custom-toast"
        style={{ zIndex: 999999 }}
      />

      <Routes>
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<Auth />} />
        </Route>

        <Route path="/" element={<HomePage />} />

        <Route path="/register" element={<Auth />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/auth/verify-email" element={<VerifyLink />} />
        <Route path="/forgot-password" element={<ForgotPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/create-url" element={<CreateUrlPage />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route path="/edit/:id" element={<EditUrlPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardLayout />} />
        </Route>
        <Route element ={<ProtectedRoute/>}>
          <Route path="/analytics/:shortcode" element={<AnalyticsPage />} />
        </Route>
        <Route path="/protected/:shortcode" element={<PasswordPage />} />

      </Routes>
    </div>
  );
};

export default App;
