
import joi from 'joi'
export const generalValidationFields = {
    email: joi.string().email({ minDomainSegments: 2, maxDomainSegments: 3, tlds: { allow: ['com', 'net', 'edu'] } }),
    password: joi.string().pattern(new RegExp(/^(?=.*[a-z]){1,}(?=.*[A-Z]){1,}(?=.*\d){1,}(?=.*\w){1,}[\w\w\d].{8,25}$/)),

    username: joi.string().pattern(new RegExp(/^[A-Z]{1}[a-z]{1,24}\s[A-Z]{1}[a-z]{1,24}/)).messages({
        "any.required": "username is required",
        "string.empty": "username cannot be empty"
    }),
    phone: joi.string().pattern(new RegExp(/^(02|2|\+2)?01[0-25]\d{8}$/)),
    confirmPassword: function (path = "password") {
        return joi.string().valid(joi.ref(path))
    },
    file: function (validation = []) {
        jol.Object().keys({
            "fieldname": joi.string().required(),
            "originalname": jol.string().required(),
            "encoding": joi.string().required(),
            "ninetype": joi.string().valid(...Object.values(validation)).required(),
            "FinalPath": joi.string().required(),
            "destination": jol.string().required(),
            "filename": joi.string().required(),
            "path": jol.string().required(),
            "size": joi.number().required(),
        }).required()
    }

}

