import mongoose from 'mongoose'

export const VALID_THEMES = ['dark-gothic', 'dark-synth', 'anime']
export const MAX_DAY = 25

const daysValidator = {
  validator: (arr) => arr.every((d) => Number.isInteger(d) && d >= 1 && d <= MAX_DAY),
  message: `Cada día debe ser un entero entre 1 y ${MAX_DAY}.`,
}

const progressSchema = new mongoose.Schema(
  {
    // Anonymous per-device identifier sent by the client in `x-client-id`.
    // Progress is scoped per (userId, themeId) instead of being global.
    userId: {
      type: String,
      required: true,
      trim: true,
      minlength: 8,
      maxlength: 64,
    },
    themeId: {
      type: String,
      required: true,
      enum: VALID_THEMES,
      trim: true,
    },
    brokenDays: {
      type: [Number],
      default: [],
      validate: daysValidator,
    },
    unlockedBooks: {
      type: [Number],
      default: [],
      validate: daysValidator,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
)

// One progress document per client and theme.
progressSchema.index({ userId: 1, themeId: 1 }, { unique: true })

export const Progress = mongoose.model('Progress', progressSchema)
