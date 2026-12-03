import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "sonner";
import { IoCheckmarkCircle } from "react-icons/io5";
import { FiUploadCloud } from "react-icons/fi";
import { useCC } from "../../context/Context";
import { BACKEND_URL } from "../../constants";
import { Avatar } from "./Avatar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

const SHAPES = [
  { id: "wobbly", label: "Wobbly", className: "rounded-[40%_60%_60%_40%/60%_40%_60%_40%]" },
  { id: "circle", label: "Circle", className: "rounded-full" },
  { id: "squircle", label: "Squircle", className: "rounded-2xl" },
  { id: "blob2", label: "Blob", className: "rounded-[60%_40%_30%_70%/60%_30%_70%_40%]" },
  { id: "teardrop", label: "Teardrop", className: "rounded-[0%_100%_100%_100%]" },
];

export const FirstLoginModal = () => {
  const { loginUser, setLoginUser, getUsers, userId } = useCC();

  const [bio, setBio] = useState(loginUser?.bio || "i'm using zynk");
  const [selectedImage, setSelectedImage] = useState(loginUser?.profileImage || "");
  const [selectedShape, setSelectedShape] = useState(loginUser?.avatarShape || "wobbly");
  const [defaultAvatars, setDefaultAvatars] = useState([]);
  const [customAvatar, setCustomAvatar] = useState(null);

  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    const fetchDefaults = async () => {
      try {
        const res = await axios.get(BACKEND_URL + "/settings/defaultAvatars");
        setDefaultAvatars(res.data.avatars || []);
      } catch (err) {
        console.log("Failed to fetch default avatars", err);
      }
    };
    fetchDefaults();
  }, []);

  const handleCustomUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setUploadingImage(true);
      const imageData = new FormData();
      imageData.append("file", file);
      imageData.append("upload_preset", "MyImages");
      imageData.append("cloud_name", "dqxfpedkq");

      const response = await axios.post(
        "https://api.cloudinary.com/v1_1/dqxfpedkq/image/upload",
        imageData
      );

      const url = response.data.secure_url;
      const publicId = response.data.public_id;

      setSelectedImage(url);
      setCustomAvatar({ url, publicId });
    } catch (err) {
      console.log("Upload failed", err);
      toast.error("Failed to upload image. Please try again.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      const res = await axios.post(BACKEND_URL + "/settings/completeOnboarding", {
        userId: loginUser?._id || userId,
        bio: bio.trim() || "i'm using zynk",
        profileImage: selectedImage,
        avatarShape: selectedShape,
        customAvatar,
      });

      if (res.data?.updatedUser) {
        setLoginUser(res.data.updatedUser);
      }
      getUsers();
    } catch (err) {
      console.log("Failed to complete onboarding", err);
      toast.error("Something went wrong saving your profile.");
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = async () => {
    try {
      setLoading(true);
      const res = await axios.post(BACKEND_URL + "/settings/skipOnboarding", {
        userId: loginUser?._id || userId,
      });

      if (res.data?.updatedUser) {
        setLoginUser(res.data.updatedUser);
      }
      getUsers();
    } catch (err) {
      console.log("Failed to skip onboarding", err);
      toast.error("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const currentShapeObj = SHAPES.find((s) => s.id === selectedShape) || SHAPES[0];

  return (
    <Dialog open={true}>
      <DialogContent
        showCloseButton={false}
        className="sm:max-w-lg rounded-2xl border-border-color bg-surface p-6 sm:p-7 max-h-[92vh] overflow-y-auto hide-scrollbar text-text-base"
      >
        <DialogHeader className="items-center text-center">
          <div className="w-10 h-10 rounded-xl bg-primary text-white font-semibold text-lg flex items-center justify-center mx-auto mb-1 shadow-xs">
            Z
          </div>
          <DialogTitle className="text-xl font-bold text-text-base">
            Welcome to Zynk!
          </DialogTitle>
          <DialogDescription className="text-xs text-text-muted">
            Let's personalize your profile before you start chatting
          </DialogDescription>
        </DialogHeader>

        {/* Live Preview Avatar */}
        <div className="flex flex-col items-center justify-center gap-1.5 py-1">
          <Avatar
            src={selectedImage}
            name={loginUser?.username}
            shapeClass={currentShapeObj.className}
            className="w-20 h-20 text-2xl shadow-sm"
          />
          <p className="text-sm font-semibold text-text-base mt-1">
            {loginUser?.username || "You"}
          </p>
          <p className="text-xs text-text-muted italic max-w-xs text-center truncate">
            "{bio || "i'm using zynk"}"
          </p>
        </div>

        <Separator className="bg-border-color" />

        {/* Bio Input */}
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs font-semibold text-text-muted uppercase tracking-wider">
            Your Bio
          </Label>
          <Input
            type="text"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="i'm using zynk"
            className="h-9 rounded-xl border-border-color bg-input-bg text-text-base focus-visible:bg-surface focus-visible:border-primary focus-visible:ring-primary-subtle"
          />
        </div>

        {/* Profile Image Selection */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <Label className="text-xs font-semibold text-text-muted uppercase tracking-wider">
              Profile Image
            </Label>
            {selectedImage && (
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => setSelectedImage("")}
                className="text-[11px] text-text-dim hover:text-danger h-auto py-0.5 px-1.5 cursor-pointer"
              >
                Clear (keep blank)
              </Button>
            )}
          </div>

          <label className="flex items-center justify-center gap-2 w-full py-2 border border-dashed border-primary/50 text-primary text-xs font-medium rounded-xl hover:bg-primary-subtle/40 transition cursor-pointer">
            <FiUploadCloud size={16} />
            <span>{uploadingImage ? "Uploading to Cloud..." : "Upload from your device"}</span>
            <input
              type="file"
              accept="image/*"
              disabled={uploadingImage}
              onChange={handleCustomUpload}
              className="hidden"
            />
          </label>

          {defaultAvatars.length > 0 && (
            <div className="flex flex-col gap-1.5 mt-1">
              <span className="text-[11px] text-text-dim">Or pick a preset avatar:</span>
              <div className="flex gap-2.5 overflow-x-auto py-1 hide-scrollbar">
                {defaultAvatars.map((av) => {
                  const isSelected = selectedImage === av.url;
                  return (
                    <button
                      key={av._id || av.url}
                      type="button"
                      onClick={() => setSelectedImage(av.url)}
                      className={`relative shrink-0 rounded-full transition-transform hover:scale-105 cursor-pointer ${
                        isSelected ? "ring-2 ring-primary ring-offset-2 ring-offset-surface" : "opacity-80 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={av.url}
                        alt="preset avatar"
                        className="w-10 h-10 rounded-full object-cover border border-border-color"
                      />
                      {isSelected && (
                        <IoCheckmarkCircle className="absolute -top-1 -right-1 text-primary bg-white rounded-full text-sm" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Avatar Shape Selection */}
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs font-semibold text-text-muted uppercase tracking-wider">
            Avatar Shape
          </Label>
          <div className="grid grid-cols-5 gap-2">
            {SHAPES.map((shape) => {
              const isActive = selectedShape === shape.id;
              return (
                <button
                  key={shape.id}
                  type="button"
                  onClick={() => setSelectedShape(shape.id)}
                  className="flex flex-col items-center gap-1 group cursor-pointer"
                >
                  <div
                    className={`w-9 h-9 border flex items-center justify-center transition-all ${shape.className} ${
                      isActive ? "border-primary bg-primary-light ring-2 ring-primary-subtle" : "border-border-color bg-surface-2 hover:border-primary/50"
                    }`}
                  >
                    {isActive && <IoCheckmarkCircle className="text-primary text-sm" />}
                  </div>
                  <span
                    className={`text-[10px] font-medium ${
                      isActive ? "text-primary" : "text-text-dim group-hover:text-text-muted"
                    }`}
                  >
                    {shape.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <Separator className="bg-border-color mt-1" />

        <DialogFooter className="flex-row items-center justify-between sm:justify-between gap-3 pt-1">
          <Button
            type="button"
            variant="ghost"
            disabled={loading || uploadingImage}
            onClick={handleSkip}
            className="text-xs font-medium text-text-muted hover:text-text-base hover:bg-surface-2 rounded-xl cursor-pointer"
          >
            Skip for now
          </Button>

          <Button
            type="button"
            disabled={loading || uploadingImage}
            onClick={handleSave}
            className="px-5 text-xs font-semibold text-white bg-primary hover:bg-primary-hover active:scale-95 rounded-xl shadow-xs cursor-pointer"
          >
            {loading ? "Saving..." : "Save & Continue"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
