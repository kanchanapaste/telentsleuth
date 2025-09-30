import { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";
import { useSelector } from "react-redux";

const SocketContext = createContext();
const backend_websocket_url =
  import.meta.env.VITE_BACKEND_WEBSOCKET_URL || "http://localhost:3001";
console.log(backend_websocket_url, "backend_websocket_url");
export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
  const { isAuthenticated } = useSelector((state) => state.auth); // Get auth state
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (isAuthenticated) {
      const newSocket = io(backend_websocket_url, {
        transports: ["websocket"],
        withCredentials: true,
        autoConnect: true, // Allow auto connection
      });

      setSocket(newSocket);

      return () => {
        newSocket.disconnect();
      };
    } else {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
    }
  }, [isAuthenticated]); // Depend on authentication state

  return (
    <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>
  );
};
