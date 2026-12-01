import {Router} from "express";
import {getCart,addCart,updateCart,clearCart} from "../controllers/resourceController.js";
import {protect,adminOnly} from "../middleware/auth.js";
const r=Router();
r.get("/",protect,getCart);r.post("/",protect,addCart);r.patch("/:itemId",protect,updateCart);r.delete("/",protect,clearCart);
export default r;
