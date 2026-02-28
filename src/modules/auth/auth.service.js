import { ProviderEnum, RoleEnum, TokecTypeEnum } from "../../common/enums/index.js";
import { BadRequestException, ConflictException, NotFoundException, compareHash, createLoginCredentials, decrypt, encrypt, generatToken, generateHash, generateOtp, getTokenSignature } from "../../common/utils/index.js";
import { UserModel, findOne, createOne } from "../../DB/index.js";
import { sendOTP } from '../../middleware/index.js'
import jwt from 'jsonwebtoken'
import { OAuth2Client } from 'google-auth-library';


export const signup = async (inputs) => {
    const { username, email, password, phone } = inputs;
    const checkUserExist = await findOne({
        model: UserModel,
        filter: { email },
        select: 'email',
        option: {
            lean:true
        }
    });
    if (checkUserExist) {
        return ConflictException({ message: 'Email Exist' })
    }
    const otp = generateOtp();
    const user = await createOne({
        model: UserModel,
        data: [{
            username,
            email,
            password: await generateHash({ plainText: password }),
            phone: await encrypt(phone),
            otp: await generateHash({ plainText: otp }),
            otpExpire: new Date(Date.now() + 10 * 60 * 1000),
            provider: ProviderEnum.System
        }]
    })
    await sendOTP(email, otp);
    return user
}

export const login = async (inputs, issuer) => {
    const { email, password } = inputs;
    const account = await findOne(
        {
            model: UserModel,
            filter: { email },
            select: '',
            option: {
                lean: true,
            }
        }
    );
    if (!account) {
        return NotFoundException({ message: 'invalid login credentials or invalid login approach' })
    }
    let match = await compareHash({ plainText: password, cipherText: account.password })
    if (!match) {
        return NotFoundException({ message: 'invalid login credentials or invalid login approach' })
    }


    return await createLoginCredentials(user, issuer)
}

export const loginWithGmail = async ({idToken},issuer) => {

    const client = new OAuth2Client();
    const ticket = await client.verifyIdToken({
        idToken,
        audience: "380492623229-dvastokrebmghr0r4704bk35e59s0uhb.apps.googleusercontent.com",  // Specify the WEB_CLIENT_ID of the app that accesses the backend
        // Or, if multiple clients access the backend:
        //[WEB_CLIENT_ID_1, WEB_CLIENT_ID_2, WEB_CLIENT_ID_3]
    });
    const payload = ticket.getPayload();
    if (!payload?.email_verified) {
        throw BadRequestException({ message: "Fail to verfy this account with google" })
    }
    const checkUserExist = await findOne({ model: UserModel, filter: { email: payload.email } })
    if (!checkUserExist?.provider !=ProviderEnum.Google) {
            throw NotFoundException({ message: 'invalid login credentials or invalid login approach' })
    }

return await createLoginCredentials(checkUserExist,issuer)
}

export const signupWithGmail = async ({idToken},issuer) => {

    const client = new OAuth2Client();
    const ticket = await client.verifyIdToken({
        idToken,
        audience: "380492623229-dvastokrebmghr0r4704bk35e59s0uhb.apps.googleusercontent.com",  // Specify the WEB_CLIENT_ID of the app that accesses the backend
        // Or, if multiple clients access the backend:
        //[WEB_CLIENT_ID_1, WEB_CLIENT_ID_2, WEB_CLIENT_ID_3]
    });
    const payload = ticket.getPayload();
    if (!payload?.email_verified) {
        throw BadRequestException({ message: "Fail to verfy this account with google" })
    }
    const checkUserExist = await findOne({
         model: UserModel,
         filter: { email: payload.email } 
        })
    if (checkUserExist) {
        if (checkUserExist.provider == ProviderEnum.System) {
            throw ConflictException({ message: "Account already exist with diffrent Provider" })

        }
    const account =await loginWithGmail({idToken},issuer)

        return {account,status:200}
    }
    const user = await createOne({
        model: UserModel, data: {
            firstName: payload.given_name,
            lastName: payload.family_name,
            email:payload.email,
            provider:ProviderEnum.Google,
            profilePic:payload.picture,
            confirmEmail:new Date()
        }
    })
return{account: await createLoginCredentials(user,issuer)}
}