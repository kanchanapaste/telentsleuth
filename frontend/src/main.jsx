import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { Provider } from "react-redux";
import { store } from "./redux/store.js";
import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
  RouterProvider,
} from "react-router-dom";
import { ThemeProvider } from "./components/ui/theme-provider";
import { Toaster } from "react-hot-toast";
import Home from "./pages/publicpages/Home";
import Register from "./pages/publicpages/Authentication/Register";
import Otppage from "./pages/publicpages/Authentication/Otppage";
import Login from "./pages/publicpages/Authentication/Login";
import PrivateMain from "./pages/privatePages/PrivateMain";
import Profilepage from "./pages/privatePages/Profilepage";
import { SocketProvider } from "./contexts/SocketContex";
import { Toaster as ShadcnToaster } from "@/components/ui/sonner";
import SettingPage from "./pages/privatePages/SettingPage";
import Test from "./pages/privatePages/test";
import PaymentValidatePage from "./pages/publicpages/PaymentValidatePage";
import { GoogleOAuthProvider } from "@react-oauth/google";
import CreateJobOpenings from "./pages/privatePages/CreateJobOpenings";
import YourJobOpenings from "./pages/privatePages/YourJobOpenings";
import AllJobOpenings from "./pages/privatePages/AllJobOpenings";
import ApplicationViewApplicant from "./pages/privatePages/ApplicationViewApplicant";
import ApplicationViewPageRecruiter from "./pages/privatePages/ApplicationViewPageRecruiter";
import RecruiterChat from "./pages/privatePages/RecruiterChat";
const router = createBrowserRouter(
  createRoutesFromElements(
    <>
      <Route path="/" element={<App />}>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<PrivateMain />}>
          <Route path="profile" element={<Profilepage />} />
          <Route path="setting" element={<SettingPage />} />
          <Route path="add-job" element={<CreateJobOpenings />} />
          <Route path="your-jobs" element={<YourJobOpenings />} />
          <Route path="jobs" element={<AllJobOpenings />} />
          <Route path="jobsview/:id" element={<ApplicationViewApplicant />} />
          <Route
            path="application-view-rec/:id"
            element={<ApplicationViewPageRecruiter />}
          />
          <Route path="chat" element={<RecruiterChat />} />

          <Route path="test" element={<Test />} />
        </Route>
        <Route path="/register" element={<Register />} />
        <Route path="/otp" element={<Otppage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/payment/validate/:id" element={<PaymentValidatePage />} />
      </Route>
    </>
  )
);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Provider store={store}>
      <ThemeProvider storageKey="vite-ui-theme" defaultTheme="dark">
        <SocketProvider>
          <Toaster />
          <ShadcnToaster />
          <GoogleOAuthProvider clientId="312878589922-g27go7d6r46cfht1ctst7tl66q88dl9m.apps.googleusercontent.com">
            <RouterProvider router={router} />
          </GoogleOAuthProvider>
        </SocketProvider>
      </ThemeProvider>
    </Provider>
  </StrictMode>
);
