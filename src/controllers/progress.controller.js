import { Progress } from '../models/Progress.js'

const VALID_THEMES = new Set(['dark-gothic', 'dark-synth', 'anime'])

function assertValidTheme(themeId) {
  if (!VALID_THEMES.has(themeId)) {
    const err = new Error(`Temática inválida "${themeId}". Usa dark-gothic, dark-synth o anime.`)
    err.status = 400
    throw err
  }
}

function parseDay(value) {
  const day = Number(value)
  if (!Number.isInteger(day) || day < 1 || day > 25) {
    const err = new Error('El campo "day" debe ser un entero entre 1 y 25.')
    err.status = 400
    throw err
  }
  return day
}

export async function getProgress(req, res, next) {
  try {
    const { themeId } = req.params
    assertValidTheme(themeId)
    const doc = await Progress.findOne({ themeId }).lean()
    res.json(
      doc || {
        themeId,
        brokenDays: [],
        unlockedBooks: [],
      },
    )
  } catch (err) {
    next(err)
  }
}

export async function upsertProgress(req, res, next) {
  try {
    const { themeId } = req.params
    assertValidTheme(themeId)
    const { brokenDays, unlockedBooks } = req.body || {}

    const update = {}
    if (Array.isArray(brokenDays)) update.brokenDays = [...new Set(brokenDays)].sort((a, b) => a - b)
    if (Array.isArray(unlockedBooks)) update.unlockedBooks = [...new Set(unlockedBooks)].sort((a, b) => a - b)

    const doc = await Progress.findOneAndUpdate(
      { themeId },
      { $set: update, $setOnInsert: { themeId } },
      { new: true, upsert: true, runValidators: true },
    ).lean()

    res.json(doc)
  } catch (err) {
    next(err)
  }
}

export async function unlockDay(req, res, next) {
  try {
    const { themeId } = req.params
    assertValidTheme(themeId)
    const day = parseDay(req.body?.day)

    const doc = await Progress.findOneAndUpdate(
      { themeId },
      { $addToSet: { brokenDays: day }, $setOnInsert: { themeId } },
      { new: true, upsert: true, runValidators: true },
    ).lean()

    res.json(doc)
  } catch (err) {
    next(err)
  }
}

export async function unlockBook(req, res, next) {
  try {
    const { themeId } = req.params
    assertValidTheme(themeId)
    const day = parseDay(req.body?.day)

    const doc = await Progress.findOneAndUpdate(
      { themeId },
      { $addToSet: { unlockedBooks: day }, $setOnInsert: { themeId } },
      { new: true, upsert: true, runValidators: true },
    ).lean()

    res.json(doc)
  } catch (err) {
    next(err)
  }
}

export async function resetProgress(req, res, next) {
  try {
    const { themeId } = req.params
    assertValidTheme(themeId)

    const doc = await Progress.findOneAndUpdate(
      { themeId },
      { $set: { brokenDays: [], unlockedBooks: [] }, $setOnInsert: { themeId } },
      { new: true, upsert: true },
    ).lean()

    res.json(doc)
  } catch (err) {
    next(err)
  }
}
