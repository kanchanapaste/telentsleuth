import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { useNavigate, useSearchParams } from "react-router-dom"; // Fixed import
import { decryptData } from "@/utils/crypto";
import axiosInstance from "@/utils/axiosInstance";
import toast from "react-hot-toast";
// import { useDispatch, useSelector } from "react-redux";
// import { addUserAuth } from "@/redux/authSlice";

function Otppage() {
  const [loading, setLoading] = useState(true);
  const [verify, setVerify] = useState(false);
  const [timer, setTimer] = useState(60);
  const [isResend, setIsResend] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams(); // Fixed usage
  // const { authdata } = useSelector((state) => state.auth);
  // const dispatch = useDispatch();
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm();

  const otp = watch("otp") || "";

  const onSubmit = async (data) => {
    if (!data.otp || data.otp.length !== 6) {
      toast.error("Enter a valid 6-digit OTP.");
      return;
    }

    try {
      setVerify(true);
      await axiosInstance.post("/auth/verify-otp", { resivedOtp: data.otp });
      // authdata.verifed = true;
      // dispatch(addUserAuth(authdata));
      toast.success("OTP verified successfully!");
      navigate("/dashboard"); // Redirect on success
    } catch (error) {
      console.log(error);
      toast.error(error?.response?.data?.msg || "Something went wrong");
    } finally {
      setVerify(false);
    }
  };

  const sendOtp = async () => {
    try {
      await axiosInstance.get("/auth/send-otp");
      toast.success("OTP sent successfully!");
      setIsResend(false);
      setTimer(60); // Reset timer
    } catch (error) {
      toast.error(error?.response?.data?.msg || "Error sending OTP");
      setIsResend(true);
    }
  };

  useEffect(() => {
    if (timer > 0) {
      const interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);

      return () => clearInterval(interval);
    } else {
      setIsResend(true);
    }
  }, [timer]);

  useEffect(() => {
    const encryptedData = searchParams.get("data");
    const decryptedParams = encryptedData ? decryptData(encryptedData) : null;
    setLoading(false);
    if (!decryptedParams || decryptedParams.otpsent === "false") {
      sendOtp();
    } else {
      toast.success("OTP sent successfully!");
    }
  }, []);

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <Card className="w-[400px]">
        <CardHeader>
          <CardTitle>Enter OTP</CardTitle>
          <CardDescription>
            Please enter the 6-digit OTP sent to your phone.
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent className="space-y-4">
            {/* OTP Input */}
            <InputOTP
              maxLength={6}
              value={otp}
              onChange={(value) => setValue("otp", value)}
            >
              <InputOTPGroup>
                <InputOTPSlot index={0} />
                <InputOTPSlot index={1} />
                <InputOTPSlot index={2} />
              </InputOTPGroup>
              <InputOTPSeparator />
              <InputOTPGroup>
                <InputOTPSlot index={3} />
                <InputOTPSlot index={4} />
                <InputOTPSlot index={5} />
              </InputOTPGroup>
            </InputOTP>
            {errors.otp && (
              <p className="text-red-500 text-sm">{errors.otp.message}</p>
            )}
          </CardContent>

          <CardFooter className="flex justify-between mt-6">
            <Button
              variant="outline"
              type="button"
              onClick={sendOtp}
              disabled={!isResend}
            >
              {isResend ? "Resend OTP" : `Wait (${timer}s)`}
            </Button>
            <Button type="submit" disabled={verify}>
              {verify ? "Verifying..." : "Verify"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}

export default Otppage;
