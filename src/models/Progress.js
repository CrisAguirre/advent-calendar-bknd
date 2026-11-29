import mongoose from 'mongoose'

const progressSchema = new mongoose.Schema(
  {
    themeId: {
      type: String,
      required: true,
      enum: ['dark-gothic', 'dark-synth', 'anime'],
      unique: true,
      trim: true,
    },
    brokenDays: {
      type: [Number],
      default: [],
      validate: {
        validator: (arr) => arr.every((d) => Number.isInteger(d) && d >= 1 && d <= 25),
        message: 'Cada día desbloqueado debe ser un entero entre 1 y 25.',
      },
    },
    unlockedBooks: {
      type: [Number],
      default: [],
      validate: {
        validator: (arr) => arr.every((d) => Number.isInteger(d) && d >= 1 && d <= 25),
        message: 'Cada libro desbloqueado debe corresponder a un día entre 1 y 25.',
      },
    },
  },
  {
    timestamps: true,
    versionKey: false,
  },
)

export const Progress = mongoose.model('Progress', progressSchema)
