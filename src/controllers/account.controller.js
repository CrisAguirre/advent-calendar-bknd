import { Progress } from '../models/Progress.js'

/** Progress belonging to the signed-in user (never other users' data). */
export async function getMyProgress(req, res, next) {
  try {
    const progress = await Progress.find({ userId: req.userId }).lean()
    res.json({ userId: req.userId, total: progress.length, progress })
  } catch (err) {
    next(err)
  }
}
