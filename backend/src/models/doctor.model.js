import mongoose from "mongoose";

const doctorSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true, 
    },

    specialization: {
      type: String,
      required: true,
      trim: true,
    },

    experience: {
      type: Number,
      required: true,
      min: 0,
    },

    consultationFee: {
      type: Number,
      required: true,
      min: 0,
    },

    bio: {
      type: String,
    },

    availability: [
      {
        day: {
          type: String,
          required: true,
        },
        startTime: {
          type: String,
          default: "09:00",
        },
        endTime: {
          type: String,
          default: "17:00",
        },
        slots: [
          {
            type: String,
          },
        ],
      },
    ],

    isApproved: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const Doctor = mongoose.model("Doctor", doctorSchema);

export default Doctor;