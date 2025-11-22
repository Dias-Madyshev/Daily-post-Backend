class AppiError extends Error {
    constructor(status, message, errors = []) {
        super(message);
        this.status = status;
        this.errors = errors;
    }

    static BadRequest(message, errors = []) {
        return new AppiError(400, message, errors);
    }

    static UnauthorizedError() {
        return new AppiError(401, 'Пользователь не авторизован');
    }
}

export default AppiError;
