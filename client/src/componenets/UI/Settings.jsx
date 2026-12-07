import React, { useEffect, useState } from "react";
import { IoIosArrowBack } from "react-icons/io";
import { MdDone, MdOutlineEdit } from "react-icons/md";
import { Check } from "lucide-react";
import { useCC } from "../../context/Context";
import axios from "axios";
import { BACKEND_URL } from "../../constants";
import { Avatar } from "./Avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

const SHAPES = [
  { id: "wobbly", label: "Wobbly", className: "rounded-[40%_60%_60%_40%/60%_40%_60%_40%]" },
  { id: "circle", label: "Circle", className: "rounded-full" },
  { id: "squircle", label: "Squircle", className: "rounded-2xl" },
  { id: "blob2", label: "Blob 2", className: "rounded-[60%_40%_30%_70%/60%_30%_70%_40%]" },
  { id: "teardrop", label: "Teardrop", className: "rounded-[0%_100%_100%_100%]" },
];

export const Settings = () => {
  const {
    loginUser,
    getUsers,
    handleSettings,
    setLoginUser,
    setUsers,
    onlineUsers,
    setOnlineUsers,
    avatarShapeClass,
  } = useCC();
  const [isUsername, setIsUsername] = useState(false);
  const [isBio, setIsBio] = useState(false);
  const [newUsername, setNewUsername] = useState("");
  const [newBio, setNewBio] = useState("");
  const [shapeLoading, setShapeLoading] = useState(null);

  useEffect(() => {
    setNewUsername(loginUser?.username || "");
    setNewBio(loginUser?.bio || "");
  }, [loginUser?.username, loginUser?.bio]);

  const handleUsername = async () => {
    try {
      await axios.patch(BACKEND_URL + "/settings/changeUsername", {
        userId: loginUser._id,
        newUsername,
      });
      getUsers();
    } catch (error) {
      console.log(error);
    }
    setIsUsername(false);
  };

  const handleBio = async () => {
    try {
      await axios.patch(BACKEND_URL + "/settings/changeBio", {
        userId: loginUser._id,
        newBio,
      });
      getUsers();
    } catch (error) {
      console.log(error);
    }
    setIsBio(false);
  };

  const handleActiveStatus = async (nextChecked) => {
    if (!loginUser?._id) return;
    const prevStatus = !!loginUser.activestatus;
    const targetStatus = typeof nextChecked === "boolean" ? nextChecked : !prevStatus;

    setLoginUser((prev) => (prev ? { ...prev, activestatus: targetStatus } : prev));
    setUsers((prev) =>
      prev.map((u) => (u._id === loginUser._id ? { ...u, activestatus: targetStatus } : u))
    );
    setOnlineUsers((prev) => {
      if (targetStatus) {
        return prev.includes(loginUser._id) ? prev : [...prev, loginUser._id];
      }
      return prev.filter((id) => String(id) !== String(loginUser._id));
    });

    try {
      const res = await axios.patch(BACKEND_URL + "/settings/changeActiveStatus", {
        userId: loginUser._id,
        currentStatus: !targetStatus,
      });
      if (res.data?.updatedUser) {
        setLoginUser(res.data.updatedUser);
      }
      getUsers();
    } catch (error) {
      console.log(error);
      setLoginUser((prev) => (prev ? { ...prev, activestatus: prevStatus } : prev));
      setUsers((prev) =>
        prev.map((u) => (u._id === loginUser._id ? { ...u, activestatus: prevStatus } : u))
      );
      setOnlineUsers((prev) => {
        if (prevStatus) {
          return prev.includes(loginUser._id) ? prev : [...prev, loginUser._id];
        }
        return prev.filter((id) => String(id) !== String(loginUser._id));
      });
    }
  };

  const handleShapeChange = async (shapeId) => {
    if (shapeId === loginUser?.avatarShape || shapeLoading) return;
    const prevShape = loginUser?.avatarShape;
    try {
      setShapeLoading(shapeId);
      setLoginUser((prev) => ({ ...prev, avatarShape: shapeId }));
      await axios.patch(BACKEND_URL + "/settings/changeAvatarShape", {
        userId: loginUser._id,
        avatarShape: shapeId,
      });
      getUsers();
    } catch (error) {
      console.log(error);
      setLoginUser((prev) => ({ ...prev, avatarShape: prevShape }));
    } finally {
      setShapeLoading(null);
    }
  };

  const isOnline = !!loginUser?.activestatus && onlineUsers.includes(loginUser?._id);

  return (
    <div className="h-dvh bg-sidebar flex flex-col text-text-base">
      {/* Header (leaves room on left for LeftSide profile pill) */}
      <div className="h-[60px] px-4 flex items-center justify-between shrink-0 border-b border-border-subtle bg-surface">
        <div className="w-[72px] shrink-0" />
        <h2 className="text-base font-bold text-text-base">Settings</h2>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          onClick={() => {
            if (window.innerWidth < 768 && window.history.state?.zynkView === "overlay") {
              window.history.back();
            } else {
              handleSettings();
            }
          }}
          className="h-8 px-3 rounded-full bg-surface-2 hover:bg-sidebar-hover text-text-base text-xs font-semibold gap-1 border border-border-color/60 shadow-none cursor-pointer"
        >
          <IoIosArrowBack size={14} />
          <span>Back</span>
        </Button>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 min-h-0 overflow-y-auto hide-scrollbar p-4 flex flex-col gap-5">
        {/* Profile Summary Card */}
        <Card className="rounded-2xl bg-surface ring-1 ring-border-color p-4 shadow-xs flex-row items-center gap-3.5">
          <Avatar
            src={loginUser?.profileImage}
            name={loginUser?.username}
            shapeClass={avatarShapeClass}
            borderClass="border-2 border-primary-subtle"
            className="h-14 w-14 text-lg"
            showStatus
            isOnline={isOnline}
            statusClassName="h-3.5 w-3.5 border-2 border-surface"
          />
          <div className="flex flex-col min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <p className="font-semibold text-[15px] text-text-base truncate">
                {loginUser?.username}
              </p>
              <Badge
                className={`border-0 text-[11px] font-medium px-2 py-0 h-5 rounded-full shrink-0 ${
                  isOnline
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {isOnline ? "Online" : "Offline"}
              </Badge>
            </div>
            <p className="text-xs text-text-muted truncate mt-0.5">
              {loginUser?.bio}
            </p>
          </div>
        </Card>

        {/* Edit Details */}
        <div>
          <p className="text-[11px] font-semibold text-text-muted uppercase tracking-wider px-1 mb-2">
            Edit your details
          </p>
          <Card className="rounded-2xl bg-surface ring-1 ring-border-color py-0 gap-0 shadow-xs overflow-hidden divide-y divide-border-subtle">
            {/* Username */}
            <div className="p-3.5 flex flex-col gap-1.5">
              <Label className="text-xs font-medium text-text-muted">Username</Label>
              <div className="flex items-center gap-2">
                <div
                  className={`flex-1 flex items-center rounded-xl px-3 h-10 bg-input-bg border transition-colors ${
                    isUsername
                      ? "border-primary bg-surface ring-2 ring-primary-subtle"
                      : "border-transparent"
                  }`}
                >
                  <span className="text-text-muted text-sm mr-2 select-none">@</span>
                  <Input
                    type="text"
                    disabled={!isUsername}
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleUsername();
                      if (e.key === "Escape") {
                        setNewUsername(loginUser?.username || "");
                        setIsUsername(false);
                      }
                    }}
                    className="flex-1 h-full border-0 bg-transparent disabled:bg-transparent px-0 shadow-none text-sm focus-visible:ring-0 disabled:opacity-100"
                  />
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => (isUsername ? handleUsername() : setIsUsername(true))}
                  className="h-9 w-9 rounded-full bg-primary-light hover:bg-primary-subtle text-primary shrink-0 cursor-pointer"
                  title={isUsername ? "Save username" : "Edit username"}
                >
                  {isUsername ? <MdDone size={18} /> : <MdOutlineEdit size={16} />}
                </Button>
              </div>
            </div>

            {/* Bio */}
            <div className="p-3.5 flex flex-col gap-1.5">
              <Label className="text-xs font-medium text-text-muted">Bio</Label>
              <div className="flex items-center gap-2">
                <Input
                  type="text"
                  disabled={!isBio}
                  value={newBio}
                  onChange={(e) => setNewBio(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleBio();
                    if (e.key === "Escape") {
                      setNewBio(loginUser?.bio || "");
                      setIsBio(false);
                    }
                  }}
                  className={`flex-1 h-10 rounded-xl px-3 text-sm transition-colors ${
                    isBio
                      ? "border-primary bg-surface ring-2 ring-primary-subtle"
                      : "border-transparent bg-input-bg text-text-base shadow-none disabled:opacity-100"
                  }`}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => (isBio ? handleBio() : setIsBio(true))}
                  className="h-9 w-9 rounded-full bg-primary-light hover:bg-primary-subtle text-primary shrink-0 cursor-pointer"
                  title={isBio ? "Save bio" : "Edit bio"}
                >
                  {isBio ? <MdDone size={18} /> : <MdOutlineEdit size={16} />}
                </Button>
              </div>
            </div>
          </Card>
        </div>

        {/* Avatar Shape Selector */}
        <div>
          <p className="text-[11px] font-semibold text-text-muted uppercase tracking-wider px-1 mb-2">
            Avatar Shape
          </p>
          <Card className="rounded-2xl bg-surface ring-1 ring-border-color p-4 shadow-xs">
            <div className="grid grid-cols-5 gap-2">
              {SHAPES.map((shape) => {
                const isActive = (loginUser?.avatarShape || "wobbly") === shape.id;
                const isLoading = shapeLoading === shape.id;
                return (
                  <button
                    key={shape.id}
                    type="button"
                    onClick={() => handleShapeChange(shape.id)}
                    disabled={!!shapeLoading}
                    className="flex flex-col items-center gap-1.5 group cursor-pointer"
                    title={shape.label}
                  >
                    <div
                      className={`relative w-10 h-10 transition-all duration-200 border-2 group-hover:scale-105 ${shape.className} ${
                        isActive
                          ? "border-primary bg-primary-light"
                          : "border-transparent bg-surface-2"
                      }`}
                    >
                      {isActive && !isLoading && (
                        <span className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-primary text-white flex items-center justify-center ring-2 ring-surface">
                          <Check className="size-2.5 stroke-[3]" />
                        </span>
                      )}
                      {isLoading && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                        </div>
                      )}
                    </div>
                    <span
                      className={`text-[11px] transition-colors ${
                        isActive
                          ? "text-primary font-semibold"
                          : "text-text-muted font-medium"
                      }`}
                    >
                      {shape.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </Card>
        </div>

        {/* Active Status */}
        <Card className="rounded-2xl bg-surface ring-1 ring-border-color p-4 shadow-xs flex-row items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-text-base">Active status</p>
            <p className="text-xs text-text-muted mt-0.5">Show when you're online</p>
          </div>
          <Switch
            checked={!!loginUser?.activestatus}
            onCheckedChange={handleActiveStatus}
            className="data-checked:bg-primary cursor-pointer"
          />
        </Card>
      </div>
    </div>
  );
};
