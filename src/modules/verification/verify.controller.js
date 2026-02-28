import { Router } from 'express'
import { successResponse } from '../../common/utils/index.js';
import { verifyOtp } from './verify.service.js';
const router = Router(); 

router.post('/verify', async (req,res,next)=>{    
    const user = await verifyOtp(req.body)
    return successResponse({res,message:"verified successfully",data:user})
})

export default router