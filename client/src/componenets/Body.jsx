import React, { useState, useEffect, useRef } from "react";
import { LeftSide } from "./LeftSide";
import { Rightside } from "./Rightside";
import { Profile } from "./UI/Profile";
import { GroupProfile } from "./UI/GroupProfile";
import { useCC } from "../context/Context";

export const Body = () => {
  const [showProfile, setShowProfile] = useState(false);
  const [user, setUser] = useState(null);
  const [group, setGroup] = useState(null);

  const {
    currentRightWindowType,
    currentRightWindow,
    setCurrentRightWindow,
    setCurrentRightWindowType,
    users,
    groups,
    newGroup,
    setNewGroup,
    settings,
    setSettings,
    myProfileOpen,
    setMyProfileOpen,
  } = useCC();

  // Track previous values to push browser history entries on mobile transitions
  const prevChatRef = useRef(currentRightWindow);
  const prevProfileRef = useRef(showProfile);
  const prevOverlayRef = useRef(newGroup || settings || myProfileOpen);

  useEffect(() => {
    if (currentRightWindowType == "private") {
      const selectedUser = users.find((user) => user._id == currentRightWindow);
      setUser(selectedUser);
    }

    if (currentRightWindowType == "group") {
      const selectedGroup = groups.find(
        (group) => group._id == currentRightWindow
      );
      setGroup(selectedGroup);
    }
  }, [currentRightWindow, users, groups, currentRightWindowType]);

  // Close profile drawer if chat closes
  useEffect(() => {
    if (!currentRightWindow && showProfile) {
      setShowProfile(false);
    }
  }, [currentRightWindow, showProfile]);

  // Push history state on mobile when opening chat, profile, or sidebar overlay
  useEffect(() => {
    const isMobile = window.innerWidth < 768;

    const wasChatOpen = !!prevChatRef.current;
    const isChatNowOpen = !!currentRightWindow;
    if (isMobile && !wasChatOpen && isChatNowOpen) {
      window.history.pushState({ zynkView: "chat" }, "");
    }
    prevChatRef.current = currentRightWindow;

    if (isMobile && !prevProfileRef.current && showProfile) {
      window.history.pushState({ zynkView: "profile" }, "");
    }
    prevProfileRef.current = showProfile;

    const isOverlayNowOpen = !!(newGroup || settings || myProfileOpen);
    if (isMobile && !prevOverlayRef.current && isOverlayNowOpen) {
      window.history.pushState({ zynkView: "overlay" }, "");
    }
    prevOverlayRef.current = isOverlayNowOpen;
  }, [currentRightWindow, showProfile, newGroup, settings, myProfileOpen]);

  // Handle mobile hardware / browser back button
  useEffect(() => {
    const handlePopState = () => {
      if (showProfile) {
        setShowProfile(false);
      } else if (currentRightWindow) {
        setCurrentRightWindow("");
        setCurrentRightWindowType("");
      } else if (newGroup) {
        setNewGroup(false);
      } else if (settings) {
        setSettings(false);
      } else if (myProfileOpen) {
        setMyProfileOpen(false);
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [
    showProfile,
    currentRightWindow,
    newGroup,
    settings,
    myProfileOpen,
    setCurrentRightWindow,
    setCurrentRightWindowType,
    setNewGroup,
    setSettings,
    setMyProfileOpen,
  ]);

  const handleCloseProfile = () => {
    if (window.innerWidth < 768 && window.history.state?.zynkView === "profile") {
      window.history.back();
    } else {
      setShowProfile(false);
    }
  };

  const isChatOpen = !!currentRightWindow;

  return (
    <div
      className={`grid h-dvh grid-cols-1 ${
        showProfile ? "md:grid-cols-[2fr_5fr_2fr]" : "md:grid-cols-[2fr_7fr]"
      } animation overflow-hidden`}
    >
      {/* LEFT (Chat List): hidden on mobile when a chat is open */}
      <div
        className={`bg-sidebar z-10 min-w-0 h-dvh ${
          isChatOpen ? "hidden md:block" : "block"
        }`}
      >
        <LeftSide />
      </div>

      {/* CHAT: hidden on mobile when no chat is open or when profile drawer is open */}
      <div
        className={`bg-chat-bg min-w-0 h-dvh ${
          !isChatOpen || showProfile ? "hidden md:block" : "block"
        }`}
      >
        <Rightside setShowProfile={setShowProfile} showProfile={showProfile} />
      </div>

      {/* PROFILE: full-screen on mobile when open, 3rd column on desktop */}
      {showProfile && (
        <div className="bg-sidebar md:border-l border-border-color min-w-0 h-dvh">
          {currentRightWindowType === "private" && user && (
            <Profile setShowProfile={handleCloseProfile} user={user} />
          )}
          {currentRightWindowType === "group" && group && (
            <GroupProfile setShowProfile={handleCloseProfile} group={group} />
          )}
        </div>
      )}
    </div>
  );
};
