import React, { useState, useEffect } from "react";
import { useCC } from "../../../context/Context";
import axios from "axios";
import { toast } from "sonner";

import { CiEdit } from "react-icons/ci";
import { MdDone } from "react-icons/md";
import { BACKEND_URL } from "../../../constants";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export const GroupSettings = ({ group }) => {
  const { getGroups, avatarShapeClass } = useCC();
  const [isGroupName, setIsGroupName] = useState(false);
  const [isBio, setIsBio] = useState(false);

  const [newGroupName, setNewGroupName] = useState("");
  const [newBio, setNewBio] = useState("");

  const [defaultAvatars, setDefaultAvatars] = useState([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    setNewGroupName(group.groupName);
    setNewBio(group.bio);
  }, [group._id, group.groupName, group.bio]);

  useEffect(() => {
    const fetchDefaults = async () => {
      try {
        const res = await axios.get(BACKEND_URL + "/settings/defaultAvatars");
        setDefaultAvatars(res.data.avatars || []);
      } catch (error) {
        console.log("Failed to fetch default avatars", error);
      }
    };
    fetchDefaults();
  }, []);

  const handleGroupName = async () => {
    try {
      await axios.patch(BACKEND_URL + "/settings/changeGroupName", {
        groupId: group._id,
        newGroupName: newGroupName,
      });
      getGroups();
      toast.success("Group name updated");
    } catch (error) {
      console.log(error);
      toast.error("Failed to update group name");
    }
    setIsGroupName(false);
  };

  const handleBio = async () => {
    try {
      await axios.patch(BACKEND_URL + "/settings/changeGroupBio", {
        groupId: group._id,
        newBio: newBio,
      });
      getGroups();
      toast.success("Group description updated");
    } catch (error) {
      console.log(error);
      toast.error("Failed to update group description");
    }
    setIsBio(false);
  };

  const handleSelectGroupAvatar = async (imageUrl) => {
    try {
      await axios.patch(BACKEND_URL + "/settings/changeGroupProfileImage", {
        imageUrl,
        groupId: group._id,
      });
      getGroups();
      toast.success("Group avatar updated");
    } catch (error) {
      console.log(error);
      toast.error("Failed to update group avatar");
    }
  };

  const handleUploadGroupAvatar = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    try {
      setUploading(true);
      const imageData = new FormData();
      imageData.append("file", file);
      imageData.append("upload_preset", "MyImages");
      imageData.append("cloud_name", "dqxfpedkq");

      const data = await axios.post(
        "https://api.cloudinary.com/v1_1/dqxfpedkq/image/upload",
        imageData
      );

      const imageUrl = data.data.secure_url;

      await axios.patch(BACKEND_URL + "/settings/changeGroupProfileImage", {
        imageUrl,
        groupId: group._id,
      });

      getGroups();
      toast.success("Group avatar updated");
    } catch (error) {
      console.log(error);
      toast.error("Failed to upload group avatar");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex flex-col gap-y-4 overflow-y-auto hide-scrollbar h-full pr-1">
      {/* group details edit */}
      <div className="flex flex-col gap-y-2">
        <p className="text-sm font-semibold text-text-muted uppercase tracking-wide">
          Edit group details
        </p>
        <div className="flex flex-col gap-y-2 p-3 rounded-2xl bg-surface animation border border-border-color">
          {/* group name */}
          <div className="flex flex-col gap-y-1">
            <p className="text-xs font-medium text-text-muted">Group name</p>
            <div className="flex justify-between items-center gap-x-2">
              <Input
                disabled={!isGroupName}
                type="text"
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                className="h-9 bg-input-bg text-text-base rounded-xl border-border-color focus-visible:border-primary focus-visible:ring-primary-subtle"
              />
              {isGroupName ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={handleGroupName}
                  className="text-primary hover:bg-primary-light cursor-pointer"
                >
                  <MdDone size={20} />
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => setIsGroupName(true)}
                  className="text-primary hover:bg-primary-light cursor-pointer"
                >
                  <CiEdit size={20} />
                </Button>
              )}
            </div>
          </div>

          {/* description */}
          <div className="flex flex-col gap-y-1">
            <p className="text-xs font-medium text-text-muted">Description</p>
            <div className="flex justify-between items-center gap-x-2">
              <Input
                disabled={!isBio}
                type="text"
                value={newBio}
                onChange={(e) => setNewBio(e.target.value)}
                className="h-9 bg-input-bg text-text-base rounded-xl border-border-color focus-visible:border-primary focus-visible:ring-primary-subtle"
              />
              {isBio ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={handleBio}
                  className="text-primary hover:bg-primary-light cursor-pointer"
                >
                  <MdDone size={20} />
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => setIsBio(true)}
                  className="text-primary hover:bg-primary-light cursor-pointer"
                >
                  <CiEdit size={20} />
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Choose Group Avatar */}
      <div className="flex flex-col gap-y-2 pb-2">
        <p className="text-sm font-semibold text-text-muted uppercase tracking-wide">
          Choose Group Avatar
        </p>
        <div className="flex flex-wrap gap-2.5 items-center">
          {/* Blank Initial Avatar */}
          <button
            type="button"
            onClick={() => handleSelectGroupAvatar("")}
            title="Blank Initial Avatar"
            className={`relative h-11 w-11 flex items-center justify-center border-2 transition cursor-pointer ${avatarShapeClass} ${
              !group?.profileImage
                ? "border-primary bg-primary-subtle text-primary font-bold scale-105 shadow-md"
                : "border-border-color bg-surface-2 hover:scale-105 text-text-muted"
            }`}
          >
            <span className="text-sm font-semibold">
              {group?.groupName?.trim()
                ? group.groupName.trim()[0].toUpperCase()
                : "G"}
            </span>
          </button>

          {/* Default Avatars */}
          {defaultAvatars.map((av) => (
            <button
              key={av._id}
              type="button"
              onClick={() => handleSelectGroupAvatar(av.url)}
              className={`relative h-11 w-11 overflow-hidden border-2 transition cursor-pointer ${avatarShapeClass} ${
                group?.profileImage === av.url
                  ? "border-primary scale-105 shadow-md"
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

          {/* Upload Custom Image */}
          <label className="h-11 w-11 rounded-full border-2 border-dashed border-text-muted hover:border-primary flex items-center justify-center cursor-pointer hover:scale-105 transition">
            {uploading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-primary"></div>
            ) : (
              <span className="text-lg text-text-muted hover:text-primary font-bold">
                +
              </span>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleUploadGroupAvatar}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>
      </div>
    </div>
  );
};
