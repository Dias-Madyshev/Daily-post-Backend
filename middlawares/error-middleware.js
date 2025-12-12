import AppiError from '../exeptions/api-error.js'

export default function (err, req, res, next) {
  console.error('Error occurred:', {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method,
    body: req.body,
    timestamp: new Date().toISOString(),
  })

  if (err instanceof AppiError) {
    return res
      .status(err.status)
      .json({ message: err.message, errors: err.errors })
  }
  return res
    .status(500)
    .json({
      message: 'Не предвиденная ошибка',
      error: process.env.NODE_ENV === 'development' ? err.message : undefined,
    })
}
