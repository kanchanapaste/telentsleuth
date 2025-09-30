import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import axiosInstance from "@/utils/axiosInstance";
import axios from "axios";
import React from "react";

function Test() {
  const [userId, setUserId] = React.useState("");
  const handlesubmit = async () => {
    if (!userId) {
      alert("enter the userId");
      return;
    }
    axiosInstance
      .post("/test/send-notification", { userId })
      .then((res) => {
        if (res.status === 200) {
          alert("notification sent successfully");
        }
      })
      .catch((error) => {
        console.error("Error sending notification:", error);
        alert("Error sending notification");
      });
  };
  const handlepayment = async () => {
    await axiosInstance.post("/payment/pay");
  };
  return (
    <div>
      <h1 className="text-4xl mt-3 text-center font-bold">Test Page</h1>
      <div>
        <p className="">notification test</p>
        <p>enter the userId to send the notification</p>
        <Input
          type="text"
          onChange={(e) => setUserId(e.target.value)}
          value={userId}
        />
        <Button onClick={handlesubmit}>send notification</Button>
        <p>make a payment</p>
        <Button onClick={handlepayment} variant={"secondary"}>
          make payment
        </Button>
      </div>
    </div>
  );
}

export default Test;
