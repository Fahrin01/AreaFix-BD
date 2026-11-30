import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email address"],
    },
    password: { type: String, required: true, minlength: 6, select: false },
    area: { type: String, required: true, trim: true },
    role: {
      type: String,
      enum: ["user", "moderator", "authority", "admin"],
      default: "user",
    },
    points: { type: Number, default: 0 },
    badges: { type: [String], default: [] },
  },
  { timestamps: true }
);

// Hash the password before saving, but only if it changed
// (so updating name/area on an existing user doesn't re-hash an already-hashed password)
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Instance method used by the login controller to check a plaintext
// password against the stored hash.
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Never send the password hash (or __v) back in API responses.
userSchema.methods.toSafeJSON = function () {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    area: this.area,
    role: this.role,
    points: this.points,
    badges: this.badges,
    createdAt: this.createdAt,
  };
};

export default mongoose.model("User", userSchema);
