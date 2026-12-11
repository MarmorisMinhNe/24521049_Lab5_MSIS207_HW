// Exercise 2.2: normalized chat message schema
import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    roomId: { type: String, required: true, index: true },
    senderUid: { type: String, required: true },
    senderName: { type: String, required: true, trim: true, maxlength: 80 },
    role: { type: String, enum: ['user', 'agent'], default: 'user' },
    text: { type: String, required: true, trim: true, minlength: 1, maxlength: 2000 }
  },
  { timestamps: true }
);

messageSchema.index({ roomId: 1, createdAt: 1 });

// The shape sent to browsers (REST response and Pusher event use the same shape)
export function toPublicMessage(doc) {
  return {
    _id: doc._id.toString(),
    roomId: doc.roomId,
    text: doc.text,
    senderName: doc.senderName,
    role: doc.role,
    createdAt: doc.createdAt
  };
}

export const Message = mongoose.model('Message', messageSchema);
