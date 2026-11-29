import { MAX_DAY, Progress, VALID_THEMES } from '../models/Progress.js'

const VALID_THEME_SET = new Set(VALID_THEMES)

function httpError(status, message) {
  const err = new Error(message)
  err.status = status
  return err
}

function assertValidTheme(themeId) {
  if (!VALID_THEME_SET.has(themeId)) {
    throw httpError(
      400,
      `Temática inválida "${themeId}". Usa ${VALID_THEMES.join(', ')}.`,
    )
  }
}

function parseDay(value) {
  const day = Number(value)
  if (!Number.isInteger(day) || day < 1 || day > MAX_DAY) {
    throw httpError(400, `El campo "day" debe ser un entero entre 1 y ${MAX_DAY}.`)
  }
  return day
}

function normalizeDays(value, field) {
  if (!Array.isArray(value)) {
    throw httpError(400, `El campo "${field}" debe ser un arreglo de días.`)
  }

  const days = value.map(Number)
  const invalid = days.find((d) => !Number.isInteger(d) || d < 1 || d > MAX_DAY)
  if (invalid !== undefined) {
    throw httpError(
      400,
      `El campo "${field}" contiene un día inválido (${invalid}). Usa enteros entre 1 y ${MAX_DAY}.`,
    )
  }

  return [...new Set(days)].sort((a, b) => a - b)
}

function scope(req) {
  assertValidTheme(req.params.themeId)
  return { userId: req.userId, themeId: req.params.themeId }
}

/**
 * First time an authenticated user opens a theme, copy the progress that was
 * stored under their former anonymous browser id into the shared user scope.
 */
async function migrateLegacyProgress(userId, legacyUserId, themeId) {
  if (!legacyUserId || legacyUserId === userId) return

  const target = await Progress.findOne({ userId, themeId }).lean()
  if (target) return

  const legacy = await Progress.findOne({ userId: legacyUserId, themeId }).lean()
  if (!legacy) return

  try {
    await Progress.findOneAndUpdate(
      { userId, themeId },
      {
        $set: {
          brokenDays: legacy.brokenDays || [],
          unlockedBooks: legacy.unlockedBooks || [],
        },
        $setOnInsert: { userId, themeId },
      },
      { upsert: true, runValidators: true, setDefaultsOnInsert: true },
    )
  } catch (err) {
    // Two devices may migrate at the same time; the unique index decides.
    if (err.code !== 11000) throw err
  }
}

function legacyIds(req) {
  return [...new Set([req.legacyUserId, req.previousUserId].filter(Boolean))]
}

export async function listProgress(req, res, next) {
  try {
    for (const themeId of VALID_THEMES) {
      for (const legacyId of legacyIds(req)) {
        await migrateLegacyProgress(req.userId, legacyId, themeId)
      }
    }
    const docs = await Progress.find({ userId: req.userId }).lean()
    res.json({ userId: req.userId, progress: docs })
  } catch (err) {
    next(err)
  }
}

export async function getProgress(req, res, next) {
  try {
    const { userId, themeId } = scope(req)
    for (const legacyId of legacyIds(req)) {
      await migrateLegacyProgress(userId, legacyId, themeId)
    }
    const doc = await Progress.findOne({ userId, themeId }).lean()

    res.json(
      doc || {
        userId,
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
    const { userId, themeId } = scope(req)
    const { brokenDays, unlockedBooks } = req.body || {}

    const update = {}
    if (brokenDays !== undefined) {
      update.brokenDays = normalizeDays(brokenDays, 'brokenDays')
    }
    if (unlockedBooks !== undefined) {
      update.unlockedBooks = normalizeDays(unlockedBooks, 'unlockedBooks')
    }

    if (Object.keys(update).length === 0) {
      throw httpError(400, 'Envía "brokenDays" y/o "unlockedBooks" para actualizar el progreso.')
    }

    const doc = await Progress.findOneAndUpdate(
      { userId, themeId },
      { $set: update, $setOnInsert: { userId, themeId } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    ).lean()

    res.json(doc)
  } catch (err) {
    next(err)
  }
}

export async function unlockDay(req, res, next) {
  try {
    const { userId, themeId } = scope(req)
    const day = parseDay(req.body?.day)

    const doc = await Progress.findOneAndUpdate(
      { userId, themeId },
      { $addToSet: { brokenDays: day }, $setOnInsert: { userId, themeId } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    ).lean()

    res.json(doc)
  } catch (err) {
    next(err)
  }
}

export async function unlockBook(req, res, next) {
  try {
    const { userId, themeId } = scope(req)
    const day = parseDay(req.body?.day)

    const doc = await Progress.findOneAndUpdate(
      { userId, themeId },
      { $addToSet: { unlockedBooks: day }, $setOnInsert: { userId, themeId } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    ).lean()

    res.json(doc)
  } catch (err) {
    next(err)
  }
}

export async function resetProgress(req, res, next) {
  try {
    const { userId, themeId } = scope(req)

    const doc = await Progress.findOneAndUpdate(
      { userId, themeId },
      {
        $set: { brokenDays: [], unlockedBooks: [] },
        $setOnInsert: { userId, themeId },
      },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
    ).lean()

    res.json(doc)
  } catch (err) {
    next(err)
  }
}
