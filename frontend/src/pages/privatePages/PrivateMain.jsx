import React from "react";
import { useSelector } from "react-redux";
import { Outlet, useNavigate } from "react-router";
import {
  Home,
  Archive,
  User,
  Settings,
  LogOut,
  TestTube2,
  PlusCircle,
  Briefcase,
  LayoutDashboard,
  FileText,
  Star,
} from "lucide-react"; // ✅ Add more if needed

import Dock from "@/components/ReactBits/Dock";
import useLogout from "@/hooks/useLogout";

function PrivateMain() {
  const { isAuthenticated, authdata } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const logout = useLogout();

  const recruiter = [
    {
      icon: <Home size={18} />,
      label: "Dashboard",
      onClick: () => navigate("your-jobs"), // Rename route to match label if needed
    },
    {
      icon: <PlusCircle size={18} />,
      label: "Add Job",
      onClick: () => navigate("add-job"),
    },
    {
      icon: <User size={18} />,
      label: "Profile",
      onClick: () => navigate("profile"),
    },
    {
      icon: <Settings size={18} />,
      label: "Settings",
      onClick: () => navigate("setting"),
    },
    {
      icon: <LogOut size={18} />,
      label: "Logout",
      onClick: logout,
    },
  ];

  const applicant = [
    {
      icon: <Briefcase size={18} />,
      label: "Find Jobs",
      onClick: () => navigate("jobs"),
    },
    {
      icon: <Star size={18} />,
      label: "Saved",
      onClick: () => navigate("saved-jobs"),
    },
    {
      icon: <FileText size={18} />,
      label: "Applications",
      onClick: () => navigate("applications"),
    },
    {
      icon: <User size={18} />,
      label: "Profile",
      onClick: () => navigate("profile"),
    },
    {
      icon: <Settings size={18} />,
      label: "Settings",
      onClick: () => navigate("setting"),
    },
    {
      icon: <LogOut size={18} />,
      label: "Logout",
      onClick: logout,
    },
  ];

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col justify-center items-center h-screen text-center">
        <span className="text-6xl mb-4">🚫</span>
        <p className="text-2xl font-semibold text-gray-800">Access Denied</p>
        <p className="text-gray-600">
          You are not authorized to view this page.
        </p>
      </div>
    );
  }

  return (
    <div>
      <Outlet />
      <div className="fixed bottom-0 left-0 w-full z-50">
        <Dock
          items={authdata.role === "recruiter" ? recruiter : applicant}
          panelHeight={68}
          baseItemSize={50}
          magnification={80}
        />
      </div>
    </div>
  );
}

export default PrivateMain;
