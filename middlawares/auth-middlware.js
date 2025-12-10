import AppiError from "../exeptions/api-error.js";
import tokenService from "../service/AuthService/token-service.js";

export default function (req, res, next) {
  try {
    const authorizationHeader = req.headers.authorization;
    if (!authorizationHeader) {
      return next(AppiError.UnauthorizedError());
    }

    const accessToken = authorizationHeader.split(' ')[1];
    if (!accessToken) {
      return next(AppiError.UnauthorizedError());
    }

    const userData = tokenService.validateAccessToken(accessToken); // <- исправлено
    if (!userData) {
      return next(AppiError.UnauthorizedError());
    }

    req.user = userData;
    next();
  } catch (error) {
    return next(AppiError.UnauthorizedError());
  }
}
