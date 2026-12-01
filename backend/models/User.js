import mongoose from "mongoose";
const schema = new mongoose.Schema({
 fullName:{type:String,required:true,trim:true,maxlength:100},
 email:{type:String,required:true,unique:true,lowercase:true,trim:true,index:true},
 password:{type:String,required:true,select:false},
 phone:{type:String,trim:true}, profileImage:{type:String,default:""},
 university:{type:String,trim:true}, department:{type:String,trim:true}, studentId:{type:String,trim:true},
 location:{type:String,trim:true}, role:{type:String,enum:["student","admin"],default:"student"},
 isVerified:{type:Boolean,default:false}, isBlocked:{type:Boolean,default:false},
 emailVerificationToken:{type:String,select:false}, passwordResetToken:{type:String,select:false}, passwordResetExpires:{type:Date,select:false}
},{timestamps:true});
export default mongoose.model("User",schema);
