import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { removeUserAuth } from "@/redux/authSlice";
import axiosInstance from "@/utils/axiosInstance";

const useLogout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const logout = async () => {
    try {
      await axiosInstance.post("/auth/logout");
      dispatch(removeUserAuth());
      navigate("/");
    } catch (error) {
      console.log("Error logging out:", error);
      toast.error("Error logging out. Please try again.");
    }
  };

  return logout;
};

export default useLogout;
