import React from "react";
import { useGoogleLogin } from "@react-oauth/google";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import axiosInstance from "@/utils/axiosInstance";
import { useDispatch } from "react-redux";
import { encryptData } from "@/utils/crypto";
import { useNavigate } from "react-router";
import { addUserAuth } from "@/redux/authSlice";
import { FcGoogle } from "react-icons/fc";
function GoogleAuth() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleGoogleSuccess = async (authResult) => {
    try {
      const code = authResult?.code;
      if (!code) throw new Error("Google login failed, no auth code received.");

      const response = await axiosInstance.get(
        `/auth/handle-google-auth?code=${code}`
      );

      toast.success(response.data?.msg || "Success");
      dispatch(addUserAuth(response.data?.data || {}));

      if (!response.data.data.isVerified) {
        await axiosInstance.get("/auth/send-otp");
        const encryptedParam = encryptData({ otpsent: true });
        navigate(`/otp?data=${encodeURIComponent(encryptedParam)}`);
      } else {
        navigate("/dashboard");
      }
    } catch (error) {
      console.error("Error in Google login:", error);
      toast.error(error?.response?.data?.msg || "Something went wrong");
      if (error?.response?.data?.msg === "Error in sending OTP") {
        const encryptedParam = encryptData({ otpsent: false });
        navigate(`/otp?data=${encodeURIComponent(encryptedParam)}`);
      }
    }
  };

  const handleGoogleError = (error) => {
    console.error("Google login failed:", error);
    toast.error("Google login failed. Please try again.");
  };

  const googleLogin = useGoogleLogin({
    onSuccess: handleGoogleSuccess,
    onError: handleGoogleError,
    flow: "auth-code",
  });

  return (
    <Button
      onClick={googleLogin}
      className="flex items-center gap-2 border  transition-all"
    >
      <FcGoogle className="text-xl" />
      Continue with Google
    </Button>
  );
}

export default GoogleAuth;
