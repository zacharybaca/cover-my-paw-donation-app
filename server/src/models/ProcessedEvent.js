import mongoose from 'mongoose';

const processedEventSchema = new mongoose.Schema(
  {
    eventId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    eventType: {
      type: String,
      required: true,
    },
    processedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    collection: 'processed_events', // Explicitly maps to MongoDB's `processed_events` collection
  }
);

const ProcessedEvent = mongoose.model('ProcessedEvent', processedEventSchema);

export default ProcessedEvent;
