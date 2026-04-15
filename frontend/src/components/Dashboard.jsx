import React, { useEffect } from "react";
import ChatWindow from "./ChatWindow";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const navigate = useNavigate();
  const userID = localStorage.getItem("trtc_userID");

  useEffect(() => {
    if (!userID) {
      navigate("/login");
    }
  }, [userID, navigate]);

  return (
    <div className="h-screen w-full overflow-hidden bg-white">
      <main className="h-full w-full">
        <ChatWindow />
      </main>
    </div>
  );
};

export default Dashboard;
