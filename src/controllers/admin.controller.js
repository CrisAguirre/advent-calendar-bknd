import { Progress } from '../models/Progress.js'

export async function listAllProgress(_req, res, next) {
  try {
    const progress = await Progress.find({}).lean()
    res.json({ ok: true, total: progress.length, progress })
  } catch (err) {
    next(err)
  }
}
