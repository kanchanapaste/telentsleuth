import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import axiosInstance from "@/utils/axiosInstance";

const PaymentValidatePage = () => {
  const { id } = useParams();
  const [status, setStatus] = useState("pending");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const validatePayment = async () => {
      try {
        const response = await axiosInstance.post(
          `/payment/vailidate-payment`,
          { merchantTransactionId: id }
        );

        if (response.data.success) {
          setStatus(response.data.paymentStatus);
        } else {
          setStatus("failed");
        }
      } catch (error) {
        console.error("Validation Error:", error);
        setStatus("failed");
      }
      setLoading(false);
    };

    validatePayment();
  }, [id]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="p-6 bg-white shadow-lg rounded-lg text-center">
        {loading ? (
          <p className="text-lg font-semibold">Validating Payment...</p>
        ) : status === "success" ? (
          <div>
            <h2 className="text-2xl font-bold text-green-600">
              Payment Successful!
            </h2>
            <p className="text-gray-700 mt-2">Thank you for your purchase.</p>
          </div>
        ) : (
          <div>
            <h2 className="text-2xl font-bold text-red-600">Payment Failed!</h2>
            <p className="text-gray-700 mt-2">
              Something went wrong. Please try again.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentValidatePage;
