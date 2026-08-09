import mongoose, { Schema, type InferSchemaType } from "mongoose";

const RegistrationSchema = new Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      maxlength: 30,
    },
    seatNo: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      maxlength: 20,
    },
  },
  {
    timestamps: true,
  },
);

export type RegistrationDoc = InferSchemaType<typeof RegistrationSchema>;

const Registration =
  mongoose.models.Registration ||
  mongoose.model<RegistrationDoc>("Registration", RegistrationSchema);

export default Registration;
