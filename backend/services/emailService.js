import nodemailer from "nodemailer";
export async function sendMail(to,subject,text){
 if(!process.env.SMTP_HOST || !process.env.SMTP_USER) { console.warn("SMTP not configured; email skipped"); return; }
 const transporter=nodemailer.createTransport({host:process.env.SMTP_HOST,port:Number(process.env.SMTP_PORT||587),secure:Number(process.env.SMTP_PORT)===465,auth:{user:process.env.SMTP_USER,pass:process.env.SMTP_PASS}});
 await transporter.sendMail({from:process.env.EMAIL_FROM||process.env.SMTP_USER,to,subject,text});
}
