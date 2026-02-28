const TelegramBot = require("node-telegram-bot-api");
const mongoose = require("mongoose");

// ===== التوكن ورابط قاعدة البيانات =====

const token = "8649787143:AAFGl9TDCJU81vhO2G8q0g15Hj6_0TqqzrH";
const mongoURL = "mongodb+srv://Admin:19992999mm@cluster0.t6sqz7s.mongodb.net/?appName=Cluster0";

// ===== الاتصال بقاعدة البيانات =====

mongoose.connect(mongoURL);

// ===== النماذج =====

const Product = mongoose.model("Product", {
 name: String,
 price: Number
});

const Customer = mongoose.model("Customer", {
 name: String,
 phone: String
});

const Sale = mongoose.model("Sale", {
 customer: String,
 product: String,
 downPayment: Number,
 months: Number,
 remaining: Number,
 installment: Number
});

// ===== البوت =====

const bot = new TelegramBot(token, { polling: true });

// ===== القائمة =====

function mainMenu(chatId){
 bot.sendMessage(chatId,"🔥 نظام المبيعات والأقساط",{
   reply_markup:{
     keyboard:[
       ["📦 المنتجات"],
       ["👤 الزبائن"],
       ["💰 بيع جديد"],
       ["📊 التقارير"]
     ],
     resize_keyboard:true
   }
 });
}

bot.onText(/\/start/, msg=>{
 mainMenu(msg.chat.id);
});

// ===== الرسائل =====

bot.on("message", async msg=>{
 const chatId = msg.chat.id;
 const text = msg.text;

 if(text === "📦 المنتجات"){
   bot.sendMessage(chatId,
   "اكتب:\nاضافة منتج الاسم السعر\nمثال:\nاضافة منتج هاتف 500");
 }

 if(text && text.startsWith("اضافة منتج")){
   let parts = text.split(" ");
   let name = parts[2];
   let price = Number(parts[3]);

   await Product.create({ name, price });

   bot.sendMessage(chatId,"✅ تم إضافة المنتج");
 }

 if(text === "👤 الزبائن"){
   bot.sendMessage(chatId,
   "اكتب:\nاضافة زبون الاسم الهاتف");
 }

 if(text && text.startsWith("اضافة زبون")){
   let parts = text.split(" ");
   await Customer.create({
     name: parts[2],
     phone: parts[3]
   });

   bot.sendMessage(chatId,"✅ تم إضافة الزبون");
 }

 if(text === "📊 التقارير"){
   let customers = await Customer.countDocuments();
   let products = await Product.countDocuments();
   let sales = await Sale.countDocuments();

   bot.sendMessage(chatId,
   `📊 التقرير\n\nالزبائن: ${customers}\nالمنتجات: ${products}\nالمبيعات: ${sales}`);
 }

});
