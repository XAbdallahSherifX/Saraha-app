import mongoose from "mongoose";
import {
  genderEnum,
  providerEnum,
  roleEnum,
} from "../../common/enums/index.js";
const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      minLength: [2, "First name must be at least 2 character"],
      maxLength: [128, "First name must be at most 128 characters"],
      required: [true, "First name is required"],
      trim: true,
    },
    lastName: {
      type: String,
      minLength: [2, "Last name must be at least 2 character"],
      maxLength: [128, "Last name must be at most 128 characters"],
      required: [true, "Last name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      trim: true,
    },
    password: {
      type: String,
      required: [
        function () {
          return this.provider === providerEnum.System;
        },
        "Password is required for system accounts",
      ],
    },
    phone: {
      type: String,
      required: [
        function () {
          return this.provider === providerEnum.System;
        },
        "Phone number is required for system accounts",
      ],
      trim: true,
    },
    gender: {
      type: String,
      enum: {
        values: Object.values(genderEnum),
        message: "Gender must be on of two (male or female)",
      },
      required: [
        function () {
          return this.provider === providerEnum.System;
        },
        "Gender is required for system accounts",
      ],
    },
    provider: {
      type: String,
      enum: {
        values: Object.values(providerEnum),
        message: `Provider must be on of: ${Object.values(providerEnum).join(", ")}`,
      },
      default: providerEnum.System,
    },
    role: {
      type: String,
      enum: {
        values: Object.values(roleEnum),
        message: `Role must be one of: ${Object.values(roleEnum).join(", ")}`,
      },
      default: roleEnum.User,
    },
    profilePicture: String,
    gallery: [String],
    coverProfilePictures: [String],
    confirmEmail: Date,
    changeCredentialsTime: Date,
    visited: { type: Number, default: 0 },
    twoStepVerification: { type: Boolean, default: false },
  },
  {
    collection: "Users",
    timestamps: true,
    autoIndex: true,
    strict: true,
    strictQuery: true,
    optimisticConcurrency: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);
userSchema
  .virtual("username")
  .get(function () {
    return `${this.firstName} ${this.lastName}`;
  })
  .set(function (fullName) {
    const [firstName, lastName] = fullName?.split(" ") || [];
    this.set({ firstName, lastName });
  });
export const User = mongoose.models.User || mongoose.model("User", userSchema);
