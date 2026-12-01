import mongoose from "mongoose";
const item = new mongoose.Schema({product:{type:mongoose.Schema.Types.ObjectId,ref:"Product",required:true},quantity:{type:Number,default:1,min:1}});
const schema = new mongoose.Schema({user:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true,unique:true},items:[item]},{timestamps:true});
export default mongoose.model("Cart",schema);
