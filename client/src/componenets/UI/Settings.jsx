import React, { useEffect, useState } from "react";
import { CiEdit } from "react-icons/ci";
import { IoIosArrowBack } from "react-icons/io";
import { MdDone } from "react-icons/md";
import { IoCheckmarkCircle } from "react-icons/io5";
import { useCC } from "../../context/Context";
import axios from "axios";
import { BACKEND_URL } from "../../constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";

const SHAPES = [
  { id: "wobbly", label: "Wobbly", className: "rounded-[40%_60%_60%_40%/60%_40%_60%_40%]" },
  { id: "circle", label: "Circle", className: "rounded-full" },
  { id: "squircle", label: "Squircle", className: "rounded-2xl" },
  { id: "blob2", label: "Blob 2", className: "rounded-[60%_40%_30%_70%/60%_30%_70%_40%]" },
  { id: "teardrop", label: "Teardrop", className: "rounded-[0%_100%_100%_100%]" },
];

export const Settings = () => {
  const { loginUser, getUsers, handleSettings, setLoginUser } = useCC();
  const [isUsername, setIsUsername] = useState(false);
  const [isBio, setIsBio] = useState(false);
  const [newUsername, setNewUsername] = useState("");
  const [newBio, setNewBio] = useState("");
  const [shapeLoading, setShapeLoading] = useState(null);

  useEffect(() => {
    setNewUsername(loginUser.username);
    setNewBio(loginUser.bio);
  }, []);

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

  const handleActiveStatus = async () => {
    try {
      await axios.patch(BACKEND_URL + "/settings/changeActiveStatus", {
        userId: loginUser._id,
        currentStatus: loginUser?.activestatus,
      });
      getUsers();
    } catch (error) {
      console.log(error);
    }
  };

  const handleShapeChange = async (shapeId) => {
    if (shapeId === loginUser?.avatarShape || shapeLoading) return;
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
      setLoginUser((prev) => ({ ...prev, avatarShape: loginUser?.avatarShape }));
    } finally {
      setShapeLoading(null);
    }
  };

  return (
    <div className="h-dvh p-5 pt-4 bg-sidebar flex flex-col gap-5 overflow-y-auto hide-scrollbar text-text-base">
      {/* Header */}
      <div className="flex items-center ml-28 justify-between">
        <h2 className="text-lg font-semibold text-text-base">Settings</h2>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => {
            if (window.innerWidth < 768 && window.history.state?.zynkView === "overlay") {
              window.history.back();
            } else {
              handleSettings();
            }
          }}
          className="flex items-center gap-1 text-sm text-text-muted hover:text-text-base hover:bg-sidebar-hover cursor-pointer"
        >
          <IoIosArrowBack size={16} /> Back
        </Button>
      </div>

      {/* Edit Details */}
      <div>
        <p className="text-xs font-medium text-text-dim uppercase tracking-wide mb-2">
          Edit your details
        </p>
        <div className="bg-surface rounded-xl p-3 flex flex-col gap-3 border border-border-color">
          {/* Username */}
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs font-medium text-text-muted">Username</Label>
            <div className="flex items-center gap-2">
              <Input
                type="text"
                disabled={!isUsername}
                value={newUsername}
                onChange={(e) => setNewUsername(e.target.value)}
                className={`flex-1 h-9 rounded-lg ${
                  isUsername
                    ? "border-primary bg-primary-light/40 ring-2 ring-primary-subtle"
                    : "border-transparent bg-transparent text-text-base shadow-none disabled:opacity-100"
                }`}
              />
              {isUsername ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={handleUsername}
                  className="text-primary hover:bg-primary-light cursor-pointer"
                >
                  <MdDone size={18} />
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => setIsUsername(true)}
                  className="text-primary hover:bg-primary-light cursor-pointer"
                >
                  <CiEdit size={18} />
                </Button>
              )}
            </div>
          </div>

          <Separator className="bg-border-color" />

          {/* Bio */}
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs font-medium text-text-muted">Bio</Label>
            <div className="flex items-center gap-2">
              <Input
                type="text"
                disabled={!isBio}
                value={newBio}
                onChange={(e) => setNewBio(e.target.value)}
                className={`flex-1 h-9 rounded-lg ${
                  isBio
                    ? "border-primary bg-primary-light/40 ring-2 ring-primary-subtle"
                    : "border-transparent bg-transparent text-text-base shadow-none disabled:opacity-100"
                }`}
              />
              {isBio ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={handleBio}
                  className="text-primary hover:bg-primary-light cursor-pointer"
                >
                  <MdDone size={18} />
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => setIsBio(true)}
                  className="text-primary hover:bg-primary-light cursor-pointer"
                >
                  <CiEdit size={18} />
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <Separator className="bg-border-color" />

      {/* Avatar Shape Selector */}
      <div>
        <p className="text-xs font-medium text-text-dim uppercase tracking-wide mb-3">
          Avatar Shape
        </p>
        <div className="grid grid-cols-5 gap-3">
          {SHAPES.map((shape) => {
            const isActive = (loginUser?.avatarShape || "wobbly") === shape.id;
            const isLoading = shapeLoading === shape.id;
            return (
              <button
                key={shape.id}
                onClick={() => handleShapeChange(shape.id)}
                disabled={!!shapeLoading}
                className="flex flex-col items-center gap-1.5 group cursor-pointer"
                title={shape.label}
              >
                <div
                  className={`relative w-10 h-10 transition-all duration-200 border group-hover:scale-110 ${shape.className} ${
                    isActive ? "border-primary" : "border-border-color"
                  }`}
                  style={{
                    backgroundColor: isActive ? "var(--primary-light)" : "var(--surface-2)",
                    boxShadow: isActive
                      ? `0 0 0 3px var(--sidebar), 0 0 0 5px var(--primary)`
                      : undefined,
                  }}
                >
                  {isActive && !isLoading && (
                    <IoCheckmarkCircle
                      className="absolute inset-0 m-auto text-primary"
                      size={20}
                    />
                  )}
                  {isLoading && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                    </div>
                  )}
                </div>
                <span
                  className="text-[10px] font-medium transition-colors"
                  style={{ color: isActive ? "var(--primary)" : "var(--text-muted)" }}
                >
                  {shape.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <Separator className="bg-border-color" />

      {/* Active Status */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-text-base">Active status</p>
          <p className="text-xs text-text-muted mt-0.5">Show when you're online</p>
        </div>
        <Switch
          checked={!!loginUser?.activestatus}
          onCheckedChange={handleActiveStatus}
          className="data-[checked]:bg-primary cursor-pointer"
        />
      </div>
    </div>
  );
};
