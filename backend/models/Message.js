import mongoose from "mongoose";
const schema = new mongoose.Schema({
 conversation:{type:mongoose.Schema.Types.ObjectId,ref:"Conversation",required:true,index:true},
 sender:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true},
 message:{type:String,required:true,trim:true,maxlength:3000},isRead:{type:Boolean,default:false}
},{timestamps:true});
export default mongoose.model("Message",schema);
