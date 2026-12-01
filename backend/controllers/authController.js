import crypto from "crypto";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { signToken } from "../utils/token.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendMail } from "../services/emailService.js";

export const register = asyncHandler(async (req,res) => {
 const {fullName,email,password,phone,university,department,studentId,location}=req.body;
 if (!fullName || !email || !password || password.length<8) return res.status(400).json({message:"Name, email and password (8+ chars) required"});
 if (await User.findOne({email})) return res.status(409).json({message:"Email already registered"});
 const user=await User.create({fullName,email,password:await bcrypt.hash(password,12),phone,university,department,studentId,location});
 const token=crypto.randomBytes(32).toString("hex");
 user.emailVerificationToken=crypto.createHash("sha256").update(token).digest("hex");
 await user.save();
 await sendMail(email,"Verify your Student Marketplace account",`Verification token: ${token}`);
 res.status(201).json({message:"Account created. Configure SMTP and verification flow for email delivery.",token:signToken(user),user:{id:user._id,fullName:user.fullName,email:user.email}});
});
export const login = asyncHandler(async(req,res)=>{
 const {email,password}=req.body; const user=await User.findOne({email}).select("+password");
 if(!user || !(await bcrypt.compare(password,user.password))) return res.status(401).json({message:"Invalid email or password"});
 if(user.isBlocked) return res.status(403).json({message:"Account blocked"});
 res.json({token:signToken(user),user:{id:user._id,fullName:user.fullName,email:user.email,role:user.role,profileImage:user.profileImage}});
});
export const me=asyncHandler(async(req,res)=>res.json({user:req.user}));
export const logout=asyncHandler(async(req,res)=>res.json({message:"Logged out. Remove token on client."}));
export const forgotPassword=asyncHandler(async(req,res)=>{
 const user=await User.findOne({email:req.body.email});
 if(user){const token=crypto.randomBytes(32).toString("hex");user.passwordResetToken=crypto.createHash("sha256").update(token).digest("hex");user.passwordResetExpires=Date.now()+15*60*1000;await user.save();await sendMail(user.email,"Password reset",`Reset token: ${token}`);}
 res.json({message:"If the account exists, reset instructions have been sent."});
});
export const resetPassword=asyncHandler(async(req,res)=>{
 const hashed=crypto.createHash("sha256").update(req.body.token||"").digest("hex");
 const user=await User.findOne({passwordResetToken:hashed,passwordResetExpires:{$gt:Date.now()}}).select("+password");
 if(!user)return res.status(400).json({message:"Invalid or expired token"});
 if(!req.body.password||req.body.password.length<8)return res.status(400).json({message:"Password must be 8+ characters"});
 user.password=await bcrypt.hash(req.body.password,12);user.passwordResetToken=undefined;user.passwordResetExpires=undefined;await user.save();res.json({message:"Password reset successful"});
});
