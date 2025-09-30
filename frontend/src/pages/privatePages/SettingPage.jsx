import React, { useState } from "react";
import { AwardIcon, BellRing, Check, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useSelector } from "react-redux";
import axiosInstance from "@/utils/axiosInstance";
import firebaseService from "../../../firebase";
import { toast } from "sonner";

function SettingPage() {
  const { authdata } = useSelector((state) => state.auth);
  const fixedPreferences = {
    email: authdata?.notificationPreference?.includes("email") || false,
    inApp: authdata?.notificationPreference?.includes("inapp") || false,
  };
  console.log(authdata);
  const [isPushEnabled, setIsPushEnabled] = useState(
    authdata?.notificationPreference?.includes("push") || false
  );

  const handlePushChange = async () => {
    setIsPushEnabled((prev) => !prev);
    if (!isPushEnabled) {
      try {
        Notification.requestPermission().then(async (permission) => {
          if (permission === "granted") {
            console.log("Push notifications enabled");
            const reponse = await axiosInstance.post(
              "/profile/update-notification-preference",
              { notificationPreference: ["email", "push", "inapp"] }
            );
            if (reponse.status === 200) {
              const token = await firebaseService.requestToken();
              console.log("FCM token updated:", token);
              await axiosInstance.post("/profile/update-fcm-token", {
                fcmtoken: token,
              });
            }
            if (permission === "denied") {
              console.log("Push notifications denied");
              setIsPushEnabled((prev) => !prev);
              toast.error(
                "you can not allow with out accseing the notification allow"
              );
            }
          }
        });
      } catch (error) {
        console.log(error);
      }
    } else {
      try {
        const response = await axiosInstance.post(
          "/profile/update-notification-preference",
          { notificationPreference: ["email", "inapp"] }
        );
        if (response.status === 200) {
          console.log("Push notifications disabled");
        }
      } catch (error) {
        console.error("Error disabling push notifications:", error);
      }
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen ">
      <Card className="max-w-lg mx-auto flex  ">
        <CardHeader>
          <CardTitle>Notification Settings</CardTitle>
          <CardDescription>
            Customize how you receive notifications.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          {/* Push Notifications - Can be toggled */}
          <div className="flex items-center space-x-4 rounded-md border p-4">
            <BellRing className="text-blue-500" />
            <div className="flex-1 space-y-1">
              <p className="text-sm font-medium leading-none">
                Push Notifications
              </p>
              <p className="text-sm text-muted-foreground">
                Get alerts on your device.
              </p>
            </div>
            <Switch
              checked={isPushEnabled}
              onCheckedChange={handlePushChange}
            />
          </div>

          {/* Email Notifications - Fixed */}
          <div className="flex items-center space-x-4 rounded-md border p-4">
            <Mail className="text-red-500" />
            <div className="flex-1 space-y-1">
              <p className="text-sm font-medium leading-none">
                Email Notifications
              </p>
              <p className="text-sm text-muted-foreground">
                Receive notifications via email.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={fixedPreferences.email} disabled />
              <span className="text-xs text-gray-500">(Mandatory)</span>
            </div>
          </div>

          {/* In-App Notifications - Fixed */}
          <div className="flex items-center space-x-4 rounded-md border p-4">
            <Check className="text-green-500" />
            <div className="flex-1 space-y-1">
              <p className="text-sm font-medium leading-none">
                In-App Notifications
              </p>
              <p className="text-sm text-muted-foreground">
                View notifications within the app.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={fixedPreferences.inApp} disabled />
              <span className="text-xs text-gray-500">(Mandatory)</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default SettingPage;
