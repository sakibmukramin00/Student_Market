# Student Marketplace (MERN Stack)

Student Marketplace-এর Full-Stack starter project। Code English-এ, নির্দেশনা বাংলায়।

## প্রয়োজন
- Node.js 20+
- MongoDB Local অথবা MongoDB Atlas
- Cloudinary account (ছবি upload-এর জন্য ঐচ্ছিক)
- SMTP credentials (email verification/reset-এর জন্য ঐচ্ছিক)

## 1. Backend চালু
```bash
cd backend
cp .env.example .env
npm install
npm run seed
npm run dev
```
`.env` ফাইলে `MONGO_URI` ও `JWT_SECRET` অবশ্যই নিজের মান দিয়ে পূরণ করুন।

## 2. Frontend চালু
নতুন terminal:
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
তারপর http://localhost:5173 খুলুন। Backend: http://localhost:5000

## Demo account
Seed script:
- Admin: admin@studentmarket.local
- Student: student@studentmarket.local
- Password: Password123!

প্রথম login-এর পর অবশ্যই password পরিবর্তন করুন। Demo credentials production-এ ব্যবহার করবেন না।

## MongoDB Atlas
1. https://www.mongodb.com/atlas এ cluster তৈরি করুন।
2. Database Access-এ database user তৈরি করুন।
3. Network Access-এ নিজের IP allow করুন।
4. Connect > Drivers থেকে connection string কপি করুন।
5. `backend/.env`-এ `MONGO_URI=mongodb+srv://.../student_marketplace?...` বসান।

## গুরুত্বপূর্ণ নিরাপত্তা/production কাজ
এটি local development-এর জন্য কার্যকর starter; production deployment-এর আগে:
- HTTPS, secure cookie/token strategy, rate limiting, helmet, CORS origin lock-down যোগ করুন।
- SMTP ও Cloudinary credentials configure করুন।
- Payment gateway-এর verified webhook ছাড়া payment paid করবেন না।
- Order-এর inventory update transaction replica-set/Atlas-এ পরীক্ষা করুন।
- Email verification/reset token flow-এ SMTP credentials configure করুন।
- Admin account-এর password বদলান; public registration-এ role student-ই থাকবে।
- Product moderation, dispute handling, audit logs ও automated tests যোগ করুন।

## API summary
- `/api/auth`: register, login, logout, me, forgot/reset password
- `/api/products`: search/filter/pagination + product CRUD
- `/api/categories`: category list + admin CRUD
- `/api/cart`, `/api/wishlist`, `/api/orders`, `/api/reviews`
- `/api/conversations`, `/api/messages`, `/api/notifications`, `/api/reports`
- Socket.IO: `joinConversation`, `sendMessage`, `newMessage`

সব API JSON ব্যবহার করে। Protected API-তে `Authorization: Bearer <token>` পাঠাতে হবে।
