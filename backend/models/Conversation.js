import mongoose from "mongoose";
const schema = new mongoose.Schema({
 participants:[{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true}],
 product:{type:mongoose.Schema.Types.ObjectId,ref:"Product"},
 lastMessage:{type:String,default:""}
},{timestamps:true});
schema.index({participants:1,product:1});
export default mongoose.model("Conversation",schema);
