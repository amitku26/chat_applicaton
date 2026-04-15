import React, { useEffect, useState } from "react";
import { loginAndGenerateUserSig } from "../services/userServices";
import {
  UIKitProvider,
  useLoginState,
  LoginStatus,
  ConversationList,
  Chat,
  ChatHeader,
  MessageList,
  MessageInput,
  ContactList,
  ContactInfo,
  Profile,
  Avatar,
  useConversationListState,
} from "@tencentcloud/chat-uikit-react";

import { IoCloseSharp, IoLogoWechat, IoPeople } from "react-icons/io5";
import { IoMdArrowRoundBack, IoMdLogOut } from "react-icons/io";

const ChatWindow = () => {
  const [activeTab, setActiveTab] = useState("chats");
  const [userSig, setUserSig] = useState("");
  const [loading, setLoading] = useState(true);
  const [mobileView, setMobileView] = useState("list");
  const [showProfile, setShowProfile] = useState(false);

  const SDKAppID = process.env.REACT_APP_TRTC_ID;
  const userID = localStorage.getItem("trtc_userID") || "";

  useEffect(() => {
    const fetchSig = async () => {
      try {
        const res = await loginAndGenerateUserSig(userID);
        if (res.success) {
          setUserSig(res.user.userSig);
        }
      } catch (error) {
        console.error("Sig error:", error);
      } finally {
        setLoading(false);
      }
    };

    if (userID) fetchSig();
  }, [userID]);

  const handleLogout = () => {
    localStorage.removeItem("trtc_userID");
    window.location.href = "/login";
  };

  if (loading) return <LoadingScreen />;

  return (
    <UIKitProvider theme="light" language="en-US">
      <div className="flex flex-col md:flex-row h-screen w-full bg-white">
        {/* Sidebar */}
        <nav className="w-20 bg-gray-900 hidden md:flex flex-col items-center py-6 text-white justify-between">
          <div className="flex flex-col items-center gap-6">
            <div
              onClick={() => setShowProfile(true)}
              className="cursor-pointer"
            >
              <Avatar size={40} />
            </div>

            <TabButton
              active={activeTab === "chats"}
              onClick={() => {
                setActiveTab("chats");
                setMobileView("list");
              }}
              icon={<IoLogoWechat />}
              label="Chats"
            />

            <TabButton
              active={activeTab === "contacts"}
              onClick={() => {
                setActiveTab("contacts");
                setMobileView("list");
              }}
              icon={<IoPeople />}
              label="Contacts"
            />
          </div>

          <TabButton
            onClick={handleLogout}
            icon={<IoMdLogOut />}
            label="Logout"
          />
        </nav>

        {/* Main */}
        <main className="flex-1 flex overflow-hidden">
          {activeTab === "chats" && (
            <ChatView mobileView={mobileView} setMobileView={setMobileView} />
          )}

          {activeTab === "contacts" && (
            <>
              <div
                className={`${mobileView === "list" ? "flex" : "hidden"} md:flex w-full md:w-80 border-r flex-col`}
              >
                <div className="h-16 flex items-center px-4 border-b font-bold">
                  Contacts
                </div>
                <ContactList
                  onContactItemClick={() => setMobileView("detail")}
                />
              </div>

              <div
                className={`${mobileView === "detail" ? "flex" : "hidden"} md:flex flex-1`}
              >
                <ContactInfo
                  onSendMessage={() => {
                    setActiveTab("chats");
                    setMobileView("detail");
                  }}
                />
              </div>
            </>
          )}
        </main>

        {/* Profile Drawer */}
        {showProfile && (
          <div className="absolute inset-0 flex z-50">
            <div
              className="absolute inset-0 bg-black/40"
              onClick={() => setShowProfile(false)}
            ></div>

            <div className="relative w-72 bg-white shadow-xl">
              <div className="p-4 flex justify-between border-b">
                <span className="font-bold">My Profile</span>
                <button onClick={() => setShowProfile(false)}>
                  <IoCloseSharp />
                </button>
              </div>

              <Profile />
            </div>
          </div>
        )}

        {/* FIXED */}
        <LoginHandler SDKAppID={SDKAppID} userID={userID} userSig={userSig} />
      </div>
    </UIKitProvider>
  );
};

export default ChatWindow;

////////////////////////////////////////////////////

function ChatView({ mobileView, setMobileView }) {
  const { activeConversation } = useConversationListState();

  useEffect(() => {
    if (activeConversation && window.innerWidth < 768) {
      setMobileView("detail");
    }
  }, [activeConversation, setMobileView]);

  return (
    <>
      <div
        className={`${mobileView === "list" ? "flex" : "hidden"} md:flex w-full md:w-80 border-r flex-col`}
      >
        <div className="h-16 flex items-center px-4 border-b font-bold">
          Messages
        </div>

        <ConversationList onConversationClick={() => setMobileView("detail")} />
      </div>

      <div
        className={`${mobileView === "detail" ? "flex" : "hidden"} md:flex flex-1 flex-col`}
      >
        <div className="md:hidden p-3 border-b">
          <button onClick={() => setMobileView("list")}>
            <IoMdArrowRoundBack /> Back
          </button>
        </div>

        <Chat>
          <ChatHeader />
          <MessageList />
          <MessageInput />
        </Chat>
      </div>
    </>
  );
}

////////////////////////////////////////////////////

function TabButton({ active, onClick, icon, label }) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center p-2 ${
        active ? "text-indigo-400" : "text-gray-500"
      }`}
    >
      {icon}
      <span className="text-xs">{label}</span>
    </button>
  );
}

function LoginHandler({ SDKAppID, userID, userSig }) {
  const { status } = useLoginState({
    SDKAppID: Number(SDKAppID),
    userID,
    userSig,
  });

  if (status === LoginStatus.ERROR) {
    return (
      <div className="absolute inset-0 flex items-center justify-center text-red-500 font-bold">
        Sync Error. Please Refresh
      </div>
    );
  }

  return null;
}

function LoadingScreen() {
  return (
    <div className="h-screen flex items-center justify-center text-indigo-600">
      LOADING...
    </div>
  );
}
