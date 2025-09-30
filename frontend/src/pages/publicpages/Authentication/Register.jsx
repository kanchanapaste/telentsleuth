import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import axiosInstance from "@/utils/axiosInstance";
import { useNavigate } from "react-router";
import { useDispatch } from "react-redux";
import { addUserAuth } from "@/redux/authSlice";
import { encryptData } from "@/utils/crypto";
import GoogleAuth from "./GoogleAuth";

function Register() {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const password = watch("password");

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      console.log(data);
      const response = await axiosInstance.post("/auth/register", { ...data });
      toast.success(response.data?.msg || "Success");
      dispatch(addUserAuth(response.data?.data || "undefined"));

      await axiosInstance.get("/auth/send-otp");
      setLoading(false);

      const encryptedParam = encryptData({ otpsent: true });
      navigate(`/otp?data=${encodeURIComponent(encryptedParam)}`);
    } catch (error) {
      console.error(error);
      setLoading(false);

      if (error?.response?.data?.msg === "Error in sending OTP") {
        const encryptedParam = encryptData({ otpsent: false });
        navigate(`/otp?data=${encodeURIComponent(encryptedParam)}`);
      }
      toast.error(error?.response?.data?.msg || "Something went wrong");
    }
  };

  return (
    <div className="flex justify-center items-center h-screen">
      <Card className="w-[350px] shadow-lg">
        <CardHeader>
          <CardTitle>Register</CardTitle>
          <CardDescription>Sign up to get started.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="grid w-full gap-4">
              {/* Email Input */}
              <div className="flex flex-col space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  placeholder="Enter your email"
                  {...register("email", {
                    required: "Email is required",
                    maxLength: 50,
                  })}
                />
                {errors.email && (
                  <p className="text-red-500 text-sm">{errors.email.message}</p>
                )}
              </div>

              {/* Name Input */}
              <div className="flex flex-col space-y-1.5">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  name="name"
                  placeholder="Enter your name"
                  {...register("name", {
                    required: "Name is required",
                    maxLength: 20,
                  })}
                />
                {errors.name && (
                  <p className="text-red-500 text-sm">{errors.name.message}</p>
                )}
              </div>

              {/* Password Input */}
              <div className="flex flex-col space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  placeholder="Enter password"
                  {...register("password", {
                    required: "Password is required",
                    minLength: 6,
                  })}
                />
                {errors.password && (
                  <p className="text-red-500 text-sm">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* Confirm Password Input */}
              <div className="flex flex-col space-y-1.5">
                <Label htmlFor="confirm-password">Confirm Password</Label>
                <Input
                  id="confirm-password"
                  name="confirmPassword"
                  type="password"
                  placeholder="Re-enter password"
                  {...register("confirmPassword", {
                    required: "Confirm Password is required",
                    validate: (value) =>
                      !value
                        ? "Confirm Password is required"
                        : value === password || "Passwords do not match",
                  })}
                />
                {errors.confirmPassword && (
                  <p className="text-red-500 text-sm">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label htmlFor="role">Role</Label>
                <select
                  id="role"
                  {...register("role", { required: "Role is required" })}
                  className="w-full border border-gray-400 rounded-md p-2 bg-accent"
                >
                  <option value="recruiter">Recruiter</option>
                  <option value="applicant">Applicant</option>
                </select>
                {errors.role && (
                  <p className="text-red-500 text-sm">{errors.role.message}</p>
                )}
              </div>
            </div>
            <CardFooter className="flex justify-center flex-col gap-4 mt-4">
              <Button type="submit" disabled={loading}>
                {loading ? "Submitting..." : "Register"}
              </Button>
              {/* <GoogleAuth /> */}
            </CardFooter>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export default Register;
