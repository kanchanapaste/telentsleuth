import React from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import toast from "react-hot-toast";
import axiosInstance from "@/utils/axiosInstance";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router";
import { addUserAuth } from "@/redux/authSlice";
import { encryptData } from "@/utils/crypto";
import GoogleAuth from "./GoogleAuth";

function Login() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();
  const [loading, setLoading] = React.useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const onSubmit = async (data) => {
    try {
      setLoading(true);
      const response = await axiosInstance.post("/auth/login", { ...data });
      console.log(response.data);

      dispatch(addUserAuth(response.data?.data || "undefined"));

      toast.success("Login successful!");
      if (response.data?.data?.isVerified) {
        navigate("/dashboard");
      } else {
        const encryptedParam = encryptData({ otpsent: false });
        navigate(`/otp?data=${encodeURIComponent(encryptedParam)}`);
      }
      setLoading(false);
    } catch (error) {
      console.log(error);
      toast.error(error?.response?.data?.msg || "Something went wrong");
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen">
      <Card className="w-[350px]">
        <CardHeader>
          <CardTitle>Login</CardTitle>
          <CardDescription>Access your account securely.</CardDescription>
        </CardHeader>

        {/* ✅ FORM with onSubmit */}
        <form onSubmit={handleSubmit(onSubmit)}>
          <CardContent className="space-y-4">
            {/* Email Input */}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                {...register("email", { required: "Email is required" })}
              />
              {errors.email && (
                <p className="text-red-500 text-sm">{errors.email.message}</p>
              )}
            </div>

            {/* Password Input */}
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                {...register("password", { required: "Password is required" })}
              />
              {errors.password && (
                <p className="text-red-500 text-sm">
                  {errors.password.message}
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
          </CardContent>

          {/* ✅ Buttons inside the form */}
          <CardFooter className="flex justify-center flex-col gap-4 mt-9">
            {/* <Button variant="outline" type="button">
              Forgot Password?
            </Button> */}
            <Button type="submit" disabled={loading}>
              {!loading ? "Login" : "loading..."}
            </Button>

            {/* <GoogleAuth /> */}
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}

export default Login;
