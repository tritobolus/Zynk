import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
    },

    password: {
      type: String,
      required: true,
    },

    profileImage: {
      type: String,
      default: "",
    },

    bio: {
      type: String,
      default: "i'm using zynk",
    },

    isProfileSetupCompleted: {
      type: Boolean,
      default: false,
    },

    activestatus: {
      type: Boolean,
      default: true,
    },

    blocked: {
      type: [String],
    },
    
    blockedBy: {
      type: [String],
    },

    
    avatarShape: {
      type: String,
      enum: ["wobbly", "circle", "squircle", "blob2", "teardrop"],
      default: "wobbly",
    },
    
    customAvatars: [
      {
        url: { type: String, required: true },
        publicId: { type: String, required: true }
      }
    ],
  },
  {
    timestamps: true,
  },
);

const User = mongoose.model("User", userSchema);

export default User;
