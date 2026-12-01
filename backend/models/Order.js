import mongoose from "mongoose";
const itemSchema = new mongoose.Schema({
 product:{type:mongoose.Schema.Types.ObjectId,ref:"Product",required:true},
 productName:{type:String,required:true}, image:{type:String,default:""},
 quantity:{type:Number,required:true,min:1}, unitPrice:{type:Number,required:true,min:0}
},{_id:false});
const schema = new mongoose.Schema({
 buyer:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true,index:true},
 seller:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true,index:true},
 products:{type:[itemSchema],validate:v=>v.length>0},
 shippingAddress:{type:String,required:true}, phone:{type:String,required:true},
 subtotal:{type:Number,required:true,min:0}, deliveryCharge:{type:Number,default:0,min:0},
 totalAmount:{type:Number,required:true,min:0},
 paymentMethod:{type:String,enum:["Cash on Delivery","Manual"],default:"Cash on Delivery"},
 paymentStatus:{type:String,enum:["Pending","Paid","Failed","Refunded"],default:"Pending"},
 orderStatus:{type:String,enum:["Pending","Confirmed","Shipped","Delivered","Cancelled"],default:"Pending"}
},{timestamps:true});
export default mongoose.model("Order",schema);
