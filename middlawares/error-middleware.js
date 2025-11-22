import AppiError from '../exeptions/api-error.js'

export default function (err, req, res, next) {
  console.log(err)
  if (err instanceof AppiError) {
    return res
      .status(err.status)
      .json({ message: err.message, errors: err.errors })
  }
  return res.status(500).json({ message: 'Не предвиденная ошибка' })
}
