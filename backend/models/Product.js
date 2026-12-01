import mongoose from "mongoose";
const schema = new mongoose.Schema({
 seller:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true,index:true},
 productName:{type:String,required:true,trim:true,maxlength:160},
 slug:{type:String,required:true,unique:true,index:true},
 description:{type:String,required:true,maxlength:5000},
 category:{type:mongoose.Schema.Types.ObjectId,ref:"Category",required:true,index:true},
 price:{type:Number,required:true,min:0}, originalPrice:{type:Number,min:0},
 condition:{type:String,enum:["New","Used"],required:true},
 images:{type:[String],default:[]}, university:{type:String,index:true}, location:{type:String,index:true},
 stock:{type:Number,default:1,min:0}, status:{type:String,enum:["Available","Sold","Pending"],default:"Available",index:true},
 views:{type:Number,default:0,min:0}
},{timestamps:true});
schema.index({productName:"text",description:"text",location:"text",university:"text"});
export default mongoose.model("Product",schema);
