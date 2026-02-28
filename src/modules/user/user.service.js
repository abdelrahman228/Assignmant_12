import { ACCESS_EXPIRES_IN, REFRESH_EXPIRES_IN } from "../../../config/config.service.js"
import { LogoutEnum } from "../../common/enums/security.enums.js"
import { ConflictException, NotFoundException } from "../../common/utils/index.js"
import { createLoginCredentials, decodeToken } from "../../common/utils/security/index.js"
import { createOne, deleteMany, findOne } from "../../DB/database.repository.js"
import { tokenModel, UserModel } from "../../DB/index.js"

export const logout = async ({ flag }, uesr, { jti, iat }) => {
    let status = 200
    switch (flag) {
        case LogoutEnum.All:
            uesr.changeCredentialsTime = new Date()
            await uesr.save()

            await deleteMany({ model: tokenModel, filter: { userId: user._id } })
            break;
        default:
            await createOne({
                model: tokenModel,
                data: {
                    userId: user._id,
                    jit,
                    expiresIn: new Date((iat + REFRESH_EXPIRES_IN) * 1000)
                }
            })
            status = 201
            break;
    }
    return status
}

export const profileImage = async (file, uesr) => {
    uesr.profilePicture = file.finalPath
    await uesr.save()
    return uesr
}

export const profileCoverImage = async (files, uesr) => {
    uesr.coverProfilePictures = files.map(file => file.finalPath)
    await uesr.save()
    return uesr
}

export const profile = async (uesr) => {

    return uesr
}

export const shareProfile = async (userId) => {
    const profile = await findOne({
        model: UserModel,
        filter: { _id: userId },
        select: "phone profilePicture firstName lastName email username"
    })
    if (!profile) {
        throw NotFoundException({ message: "Fail to find matching profile" })
    }
    if (profile.phone) {
        profile.phone = await generateDecryption(profile.phone)
    }
    return profile
}

export const rotateToken = async (uesr,{jti,iat} ,issuer) => {
if ((iat+ACCESS_EXPIRES_IN)*1000>=Date.now()+(30000)) {
        throw ConflictException({message:"current access token still valid"})
    }
    await createOne({
        model: tokenModel,
        data: {
            userId: user._id,
            jit,
            expiresIn: new Date((iat + REFRESH_EXPIRES_IN) * 1000)
        }
    })
    return await createLoginCredentials(uesr, issuer)
}