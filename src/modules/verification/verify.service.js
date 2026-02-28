import { compareHash,compareOTP, UnauthorizedException, NotFoundException } from "../../common/utils/index.js";
import { UserModel, findOne, updateOne } from "../../DB/index.js";


export const verifyOtp = async (inputs) => {
    const { email, otp } = inputs;
    const account = await findOne({ model: UserModel, filter: { email } });
    if (!account) {
        return NotFoundException({ message: 'User Not Found' })
    }
        let match = await compareHash({ plainText: otp, cipherText: account.otp })
    
    if (!match) {

        return UnauthorizedException({ message: "Invalid verified " })
    }
    if (Date.now() > new Date(account.otpExpire).getTime()) {
        await updateOne({
            model: UserModel,
            filter: { email },
            update: { $unset: {otp: "", otpExpire: "" }}
        });
        return UnauthorizedException({ message: "OTP Expired" });
    }
    await updateOne(
        {
            model: UserModel,
            filter: { email },
            update: {
                $unset: {
                    "otp": "",
                    "otpExpire": ""
                }
            }
        });
    return account
} 