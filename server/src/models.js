const mongoose = require('mongoose');
const { Schema, model } = mongoose;
const opts = { timestamps: true };
exports.User = model('User', new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  profile: {
    age: Number, sex: { type: String, enum: ['male', 'female', ''], default: '' },
    heightCm: Number, weightKg: Number,
    goal: { type: String, enum: ['lose_fat', 'build_muscle', 'general_fitness', ''], default: '' },
    level: { type: String, enum: ['beginner', 'intermediate', 'advanced', ''], default: '' },
    daysPerWeek: Number, equipment: { type: String, enum: ['gym', 'home', ''], default: '' },
    vegetarian: { type: Boolean, default: false },
  },
  plans: [{ createdAt: Date, source: String, plan: Schema.Types.Mixed }],
}, opts));
exports.Exercise = model('Exercise', new Schema({ name: String, muscle: String, equipment: String, level: String, steps: String, media: { type: { type: String }, src: String, credit: String } }, opts));
exports.Food = model('Food', new Schema({ name: String, category: String, kcal: Number, protein: Number, carbs: Number, fat: Number, tags: [String] }, opts));
exports.Gym = model('Gym', new Schema({ name: String, address: String, lat: Number, lng: Number, phone: String, sample: Boolean }, opts));
