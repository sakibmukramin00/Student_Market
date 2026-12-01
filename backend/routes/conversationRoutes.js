import {Router} from "express";
import {myConversations,startConversation,getMessages,sendMessage} from "../controllers/resourceController.js";
import {protect,adminOnly} from "../middleware/auth.js";
const r=Router();
r.get("/",protect,myConversations);r.post("/",protect,startConversation);r.get("/:id/messages",protect,getMessages);r.post("/:id/messages",protect,sendMessage);
export default r;
