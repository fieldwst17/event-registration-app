import mongoose, { Schema, type InferSchemaType } from "mongoose";

const EventSettingSchema = new Schema(
  {
    totalSeats: {
      type: Number,
      min: 1,
      default: 50,
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

export type EventSettingDoc = InferSchemaType<typeof EventSettingSchema>;

const EventSetting =
  mongoose.models.EventSetting ||
  mongoose.model<EventSettingDoc>("EventSetting", EventSettingSchema);

export default EventSetting;
