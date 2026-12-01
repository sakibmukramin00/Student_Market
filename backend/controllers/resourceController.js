import Category from "../models/Category.js";
import Cart from "../models/Cart.js";
import Wishlist from "../models/Wishlist.js";
import Order from "../models/Order.js";
import Review from "../models/Review.js";
import Conversation from "../models/Conversation.js";
import Message from "../models/Message.js";
import Notification from "../models/Notification.js";
import Report from "../models/Report.js";
import Product from "../models/Product.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const categories=asyncHandler(async(req,res)=>res.json(await Category.find({isActive:true}).sort("name")));
export const createCategory=asyncHandler(async(req,res)=>res.status(201).json(await Category.create(req.body)));
export const updateCategory=asyncHandler(async(req,res)=>res.json(await Category.findByIdAndUpdate(req.params.id,req.body,{new:true,runValidators:true})));
export const deleteCategory=asyncHandler(async(req,res)=>res.json(await Category.findByIdAndUpdate(req.params.id,{isActive:false},{new:true})));

export const getCart=asyncHandler(async(req,res)=>res.json(await Cart.findOne({user:req.user._id}).populate("items.product")));
export const addCart=asyncHandler(async(req,res)=>{
 const {product,quantity=1}=req.body;const p=await Product.findById(product);
 if(!p||p.status!=="Available")return res.status(404).json({message:"Product unavailable"});
 let cart=await Cart.findOne({user:req.user._id});if(!cart)cart=await Cart.create({user:req.user._id,items:[]});
 const item=cart.items.find(x=>String(x.product)===String(product));
 if(item)item.quantity+=Math.max(1,Number(quantity));else cart.items.push({product,quantity:Math.max(1,Number(quantity))});
 await cart.save();res.status(201).json(await cart.populate("items.product"));
});
export const updateCart=asyncHandler(async(req,res)=>{
 const cart=await Cart.findOne({user:req.user._id});if(!cart)return res.status(404).json({message:"Cart empty"});
 const item=cart.items.id(req.params.itemId);if(!item)return res.status(404).json({message:"Item not found"});
 if(Number(req.body.quantity)<=0)item.deleteOne();else item.quantity=Number(req.body.quantity);
 await cart.save();res.json(await cart.populate("items.product"));
});
export const clearCart=asyncHandler(async(req,res)=>res.json(await Cart.findOneAndUpdate({user:req.user._id},{items:[]},{new:true})));

export const getWishlist=asyncHandler(async(req,res)=>res.json(await Wishlist.findOne({user:req.user._id}).populate("products")));
export const toggleWishlist=asyncHandler(async(req,res)=>{
 let w=await Wishlist.findOne({user:req.user._id});if(!w)w=await Wishlist.create({user:req.user._id,products:[]});
 const id=String(req.body.product);const exists=w.products.some(x=>String(x)===id);
 w.products=exists?w.products.filter(x=>String(x)!==id):[...w.products,req.body.product];await w.save();res.json(await w.populate("products"));
});
export const createOrder=asyncHandler(async(req,res)=>{
 const {items,shippingAddress,phone,deliveryCharge=0,paymentMethod="Cash on Delivery"}=req.body;
 if(!Array.isArray(items)||!items.length)return res.status(400).json({message:"Order items required"});
 const ids=items.map(x=>x.product);const products=await Product.find({_id:{$in:ids},status:"Available"});
 if(products.length!==items.length)return res.status(400).json({message:"One or more products unavailable"});
 const sellers=[...new Set(products.map(p=>String(p.seller)))];if(sellers.length!==1)return res.status(400).json({message:"Please checkout products from one seller at a time"});
 const snapshots=items.map(i=>{const p=products.find(x=>String(x._id)===String(i.product));return {product:p._id,productName:p.productName,image:p.images[0]||"",quantity:Math.max(1,Number(i.quantity||1)),unitPrice:p.price};});
 const subtotal=snapshots.reduce((s,x)=>s+x.quantity*x.unitPrice,0);
 const order=await Order.create({buyer:req.user._id,seller:sellers[0],products:snapshots,shippingAddress,phone,subtotal,deliveryCharge,totalAmount:subtotal+Number(deliveryCharge),paymentMethod});
 res.status(201).json(order);
});
export const myOrders=asyncHandler(async(req,res)=>res.json(await Order.find({$or:[{buyer:req.user._id},{seller:req.user._id}]}).populate("buyer seller","fullName email").sort({createdAt:-1})));
export const createReview=asyncHandler(async(req,res)=>res.status(201).json(await Review.create({user:req.user._id,...req.body})));
export const productReviews=asyncHandler(async(req,res)=>res.json(await Review.find({product:req.params.productId}).populate("user","fullName profileImage").sort({createdAt:-1})));
export const startConversation=asyncHandler(async(req,res)=>{
 const {product,participant}=req.body;const p=await Product.findById(product);if(!p)return res.status(404).json({message:"Product not found"});
 const participants=[req.user._id,p.seller];let c=await Conversation.findOne({product,participants:{$all:participants,$size:2}});
 if(!c)c=await Conversation.create({product,participants});res.status(201).json(c);
});
export const myConversations=asyncHandler(async(req,res)=>res.json(await Conversation.find({participants:req.user._id}).populate("participants","fullName profileImage").populate("product","productName images").sort({updatedAt:-1})));
export const getMessages=asyncHandler(async(req,res)=>{
 const c=await Conversation.findOne({_id:req.params.id,participants:req.user._id});if(!c)return res.status(404).json({message:"Conversation not found"});
 res.json(await Message.find({conversation:c._id}).populate("sender","fullName profileImage").sort({createdAt:1}).limit(200));
});
export const sendMessage=asyncHandler(async(req,res)=>{
 const c=await Conversation.findOne({_id:req.params.id,participants:req.user._id});if(!c)return res.status(404).json({message:"Conversation not found"});
 const m=await Message.create({conversation:c._id,sender:req.user._id,message:req.body.message});c.lastMessage=m.message;await c.save();res.status(201).json(m);
});
export const notifications=asyncHandler(async(req,res)=>res.json(await Notification.find({user:req.user._id}).sort({createdAt:-1}).limit(100)));
export const markNotification=asyncHandler(async(req,res)=>res.json(await Notification.findOneAndUpdate({_id:req.params.id,user:req.user._id},{isRead:true},{new:true})));
export const createReport=asyncHandler(async(req,res)=>res.status(201).json(await Report.create({reporter:req.user._id,...req.body})));
export const listReports=asyncHandler(async(req,res)=>res.json(await Report.find().populate("reporter product").sort({createdAt:-1})));
