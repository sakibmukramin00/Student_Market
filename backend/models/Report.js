import mongoose from "mongoose";
const schema = new mongoose.Schema({
 reporter:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true},
 product:{type:mongoose.Schema.Types.ObjectId,ref:"Product",required:true},
 reason:{type:String,required:true},description:{type:String,default:""},
 status:{type:String,enum:["Open","Reviewing","Resolved","Rejected"],default:"Open"}
},{timestamps:true});
export default mongoose.model("Report",schema);
