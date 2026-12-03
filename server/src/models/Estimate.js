import mongoose from 'mongoose';

const estimateSchema = new mongoose.Schema({
  stt: {
    type: Number,
    default: 0,
  },
  feature: {
    type: String,
    required: true,
    trim: true,
  },
  featureEn: {
    type: String,
    default: '',
    trim: true,
  },
  requirement: {
    type: String,
    default: '',
  },
  description: {
    type: String,
    default: '',
  },
  complexity: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    default: 'Medium',
  },
  group: {
    type: String,
    default: 'Phát triển website',
    trim: true,
  },
  hourlyRate: {
    type: Number,
    required: true,
    min: 0,
    default: 0,
  },
  totalCost: {
    type: Number,
    required: true,
    min: 0,
    default: 0,
  },
  notes: {
    type: String,
    default: '',
  },
  product: {
    type: String,
    default: '',
  },
}, {
  timestamps: true,
});

estimateSchema.index({ stt: 1 }, { unique: true });

const Estimate = mongoose.model('Estimate', estimateSchema);

export default Estimate;