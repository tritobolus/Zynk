import React, { useState, useEffect } from "react";
import { MdEmail } from "react-icons/md";
import { IoIosArrowBack } from "react-icons/io";
import { RiDeleteBin6Line } from "react-icons/ri";
import axios from "axios";

import { useCC } from "../../context/Context";
import { BACKEND_URL } from "../../constants";
import { Avatar } from "./Avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export const MyProfile = () => {
  const { onlineUsers, userId, loginUser, setLoginUser, getUsers, avatarShapeClass } = useCC();
  const [defaultAvatars, setDefaultAvatars] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [avatarToDelete, setAvatarToDelete] = useState(null);

  useEffect(() => {
    const fetchDefaults = async () => {
      try {
        const res = await axios.get(BACKEND_URL + "/settings/defaultAvatars");
        setDefaultAvatars(res.data.avatars);
      } catch (error) {
        console.log("Failed to fetch default avatars", error);
      }
    };
    fetchDefaults();
  }, []);

  const handleSelectAvatar = async (imageUrl) => {
    try {
      setLoginUser((prev) => ({ ...prev, profileImage: imageUrl }));

      await axios.patch(BACKEND_URL + "/settings/selectAvatar", {
        userId,
        imageUrl,
      });
      getUsers();
    } catch (error) {
      console.log(error);
    }
  };

  const handleUploadCustomAvatar = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setUploading(true);
      const imageData = new FormData();
      imageData.append("file", file);
      imageData.append("upload_preset", "MyImages");
      imageData.append("cloud_name", "dqxfpedkq");

      const response = await axios.post(
        "https://api.cloudinary.com/v1_1/dqxfpedkq/image/upload",
        imageData
      );

      const secureUrl = response.data.secure_url;
      const publicId = response.data.public_id;

      const res = await axios.post(BACKEND_URL + "/settings/addCustomAvatar", {
        userId,
        url: secureUrl,
        publicId,
      });

      setLoginUser(res.data.updatedUser);
      getUsers();
    } catch (error) {
      console.log(error);
    } finally {
      setUploading(false);
    }
  };

  const confirmDeleteCustomAvatar = async () => {
    if (!avatarToDelete) return;
    try {
      const res = await axios.post(BACKEND_URL + "/settings/deleteCustomAvatar", {
        userId,
        publicId: avatarToDelete,
      });

      setLoginUser(res.data.updatedUser);
      getUsers();
    } catch (error) {
      console.log(error);
    } finally {
      setAvatarToDelete(null);
    }
  };

  const isOnline = !!loginUser?.activestatus && onlineUsers.includes(userId);

  return (
    <>
      <div className="flex flex-col text-text-base bg-sidebar h-dvh">
        {/* Header (leaves room on left for LeftSide profile pill) */}
        <div className="h-[60px] px-4 flex items-center justify-center shrink-0 border-b border-border-subtle bg-surface">
          <h2 className="text-base font-bold text-text-base">My Profile</h2>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto hide-scrollbar p-4 flex flex-col gap-5">
          {/* Profile Image & Name */}
          <div className="flex flex-col items-center gap-y-2.5 pt-2">
            <Avatar
              src={loginUser?.profileImage}
              name={loginUser?.username}
              className="h-24 w-24"
              shapeClass={avatarShapeClass}
              borderClass="border-[3px] border-primary-subtle"
              textClass="text-3xl font-bold"
              showStatus
              isOnline={isOnline}
              statusClassName="h-4 w-4 border-2 border-sidebar"
            />
            <div className="flex flex-col items-center gap-1">
              <p className="text-xl font-bold text-text-base">
                {loginUser?.username}
              </p>
              <Badge
                className={`border-0 text-[11px] font-medium px-2.5 py-0 h-5 rounded-full ${
                  isOnline
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {isOnline ? "Online" : "Offline"}
              </Badge>
            </div>
          </div>

          {/* Avatars Selection Gallery */}
          <div>
            <p className="text-[11px] font-semibold text-primary uppercase tracking-wider px-1 mb-1.5">
              Choose Avatar
            </p>
            <Card className="rounded-2xl bg-surface ring-1 ring-border-color p-4 shadow-xs">
              <div className="flex flex-wrap gap-3 justify-center items-center">
                <button
                  type="button"
                  onClick={() => handleSelectAvatar("")}
                  title="Blank Initial Avatar"
                  className={`relative h-12 w-12 flex items-center justify-center border-2 transition cursor-pointer ${avatarShapeClass} ${
                    !loginUser?.profileImage
                      ? "border-primary ring-2 ring-primary-subtle bg-primary-light text-primary font-bold"
                      : "border-border-color bg-surface-2 hover:scale-105 text-text-muted"
                  }`}
                >
                  <span className="text-sm font-semibold">
                    {loginUser?.username?.trim()
                      ? loginUser.username.trim()[0].toUpperCase()
                      : "A"}
                  </span>
                </button>

                {defaultAvatars.map((av) => (
                  <button
                    key={av._id}
                    type="button"
                    onClick={() => handleSelectAvatar(av.url)}
                    className={`relative h-12 w-12 overflow-hidden border-2 transition cursor-pointer ${avatarShapeClass} ${
                      loginUser?.profileImage === av.url
                        ? "border-primary ring-2 ring-primary-subtle scale-105"
                        : "border-border-color hover:scale-105"
                    }`}
                  >
                    <img
                      src={av.url}
                      alt="Default Avatar"
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}

                {loginUser?.customAvatars?.map((av) => (
                  <div key={av.publicId} className="relative group h-12 w-12">
                    <div
                      onClick={() => handleSelectAvatar(av.url)}
                      className={`h-full w-full overflow-hidden border-2 cursor-pointer transition ${avatarShapeClass} ${
                        loginUser?.profileImage === av.url
                          ? "border-primary ring-2 ring-primary-subtle scale-105"
                          : "border-border-color hover:scale-105"
                      }`}
                    >
                      <img
                        src={av.url}
                        alt="Custom Avatar"
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setAvatarToDelete(av.publicId);
                      }}
                      className="absolute -top-1 -right-1 h-5 w-5 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-10 cursor-pointer"
                      title="Delete Avatar"
                    >
                      <RiDeleteBin6Line size={10} />
                    </button>
                  </div>
                ))}

                <label
                  className={`h-12 w-12 border-2 border-dashed border-text-dim hover:border-primary flex items-center justify-center cursor-pointer hover:scale-105 transition ${avatarShapeClass}`}
                  title="Upload custom avatar"
                >
                  {uploading ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-primary"></div>
                  ) : (
                    <span className="text-lg text-text-muted hover:text-primary font-semibold">
                      +
                    </span>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleUploadCustomAvatar}
                    disabled={uploading}
                    className="hidden"
                  />
                </label>
              </div>
            </Card>
          </div>

          {/* Bio & Contact */}
          <div>
            <p className="text-[11px] font-semibold text-primary uppercase tracking-wider px-1 mb-1.5">
              Details
            </p>
            <Card className="rounded-2xl bg-surface ring-1 ring-border-color py-0 gap-0 shadow-xs overflow-hidden divide-y divide-border-subtle">
              <div className="px-4 py-3 flex flex-col gap-1">
                <span className="text-xs font-medium text-text-muted">Bio</span>
                <p className="text-sm text-text-base">{loginUser?.bio}</p>
              </div>
              <div className="px-4 py-3 flex items-center gap-3">
                <MdEmail size={18} className="text-primary shrink-0" />
                <p className="text-sm text-text-base truncate">{loginUser?.email}</p>
              </div>
            </Card>
          </div>
        </div>
      </div>

      <AlertDialog
        open={!!avatarToDelete}
        onOpenChange={(open) => !open && setAvatarToDelete(null)}
      >
        <AlertDialogContent className="bg-surface text-text-base border-border-color rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete custom avatar?</AlertDialogTitle>
            <AlertDialogDescription className="text-text-muted">
              This will permanently remove this custom avatar from your profile.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="cursor-pointer">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteCustomAvatar}
              className="bg-red-500 hover:bg-red-600 text-white cursor-pointer"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
