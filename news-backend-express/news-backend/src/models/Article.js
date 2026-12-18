import mongoose from 'mongoose';

const schema = new mongoose.Schema(
  {
    guid: { type: String, required: true, unique: true },
    title: { type: String, required: true, trim: true },
    summary: { type: String, default: '' },
    link: { type: String, required: true },
    source: { type: String, default: 'Google News' },
    category: { type: String, required: true, index: true },
    image: { type: String, default: null },
    publishedAt: { type: Date, required: true }
  },
  { timestamps: true }
);

schema.index({ category: 1, publishedAt: -1 });
schema.index({ title: 'text', summary: 'text' });
// MongoDB removes old stories automatically.
const days = Number(process.env.RETENTION_DAYS) || 30;
schema.index({ publishedAt: 1 }, { expireAfterSeconds: days * 86400 });

schema.set('toJSON', {
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    delete ret.guid;
    return ret;
  }
});

export default mongoose.model('Article', schema);
