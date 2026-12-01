import mongoose from "mongoose";
const schema = new mongoose.Schema({
 name:{type:String,required:true,unique:true,trim:true},
 slug:{type:String,required:true,unique:true,index:true}, description:{type:String,default:""},
 image:{type:String,default:""}, isActive:{type:Boolean,default:true}
},{timestamps:true});
export default mongoose.model("Category",schema);
