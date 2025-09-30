import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Outlet } from "react-router-dom";
import { useSocket } from "./contexts/SocketContex";
import { toast } from "sonner";
import axiosInstance from "./utils/axiosInstance";
import { addUserAuth } from "./redux/authSlice";

const App = () => {
  const socket = useSocket();
  const { authdata } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    try {
      const response = await axiosInstance.get("/profile/get-profile");
      const userData = response.data.data;
      dispatch(addUserAuth(userData));
    } catch (error) {
      console.error("Error fetching user data:", error);
    }
  };

  useEffect(() => {
    if (!socket) return;
    console.log(socket);
    socket.on("notification", (data) => {
      toast(data.meta.title, {
        description: data.meta.body,
        action: {
          label: "Dismiss",
          onClick: () => console.log("Dismiss clicked"),
        },
      });
    });
  }, [socket, authdata]);

  return <Outlet />;
};

export default App;
