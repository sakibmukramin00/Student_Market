import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import {connectDB,disconnectDB} from "../config/db.js";
import User from "../models/User.js";
import Category from "../models/Category.js";
import Product from "../models/Product.js";
await connectDB();
try{
 await Promise.all([User.deleteMany({email:/@studentmarket\.local$/}),Category.deleteMany({}),Product.deleteMany({})]);
 const password=await bcrypt.hash("Password123!",12);
 const [admin,student]=await User.create([
 {fullName:"Marketplace Admin",email:"admin@studentmarket.local",password,role:"admin",isVerified:true,university:"Demo University"},
 {fullName:"Demo Student",email:"student@studentmarket.local",password,role:"student",isVerified:true,university:"Demo University",department:"CSE",location:"Dhaka"}
 ]);
 const cats=await Category.create([
 {name:"Books",slug:"books",description:"Academic and reference books"},
 {name:"Electronics",slug:"electronics",description:"Student electronics"},
 {name:"Stationery",slug:"stationery",description:"Study supplies"},
 {name:"Furniture",slug:"furniture",description:"Dorm and study furniture"}
 ]);
 await Product.create([
 {seller:student._id,productName:"Java Programming Book",slug:"java-programming-book-demo",description:"A used Java programming book in good condition.",category:cats[0]._id,price:350,originalPrice:600,condition:"Used",images:[],university:"Demo University",location:"Dhaka",stock:1},
 {seller:student._id,productName:"Scientific Calculator",slug:"scientific-calculator-demo",description:"Working scientific calculator for university students.",category:cats[1]._id,price:700,condition:"Used",images:[],university:"Demo University",location:"Dhaka",stock:1}
 ]);
 console.log("Seed completed. Demo password: Password123!");
}finally{await disconnectDB();await mongoose.connection.close();}
