import jwt from "jsonwebtoken";
import db from '../db.js';

class TokenService {
    createToken(payload) {
        // Используем правильные имена переменных из .env
        const jwtAccessToken = jwt.sign(payload, process.env.JWT_ACCESS_TOKEN, { expiresIn: '15m' });
        const jwtRefreshToken = jwt.sign(payload, process.env.JWT_REFRESH_TOKEN, { expiresIn: '30d' });
        return { jwtAccessToken, jwtRefreshToken };
    }

    async saveRefreshToken(user_id, jwtRefreshToken) {
        const checkToken = await db.query(`SELECT * FROM auth_id WHERE user_id = $1`, [user_id]);
        if (checkToken.rows.length > 0) {
            await db.query(
                'UPDATE auth_id SET refresh_token = $1 WHERE user_id = $2',
                [jwtRefreshToken, user_id]
            );
        } else {
            await db.query(
                'INSERT INTO auth_id (refresh_token, user_id) VALUES ($1, $2)',
                [jwtRefreshToken, user_id]
            );
        }
        return jwtRefreshToken;
    }
    async removeToken(refreshToken){
     await db.query(`DELETE FROM auth_id WHERE refresh_token=$1`,[refreshToken])
     return {message:'token removed'}
    }
    validateAccessToken(token){
        try {
            const UserData=jwt.verify(token,process.env.JWT_ACCESS_TOKEN)
            return UserData
        } catch (error) {
            return null
        }
    }
    validateRefreshToken(token){
        try {
            const UserData=jwt.verify(token,process.env.JWT_REFRESH_TOKEN)
            return UserData
        } catch (error) {
            return null
        }
    }
   async findToken(refreshToken){
        const HaveRefreshToken=await db.query(`SELECT * FROM auth_id where refresh_token=$1`,[refreshToken])
        return HaveRefreshToken.rows[0];
    }
}

export default new TokenService();
