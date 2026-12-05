const express = require("express");
const connectDB = require("./config/db");
const dotenv = require('dotenv');
const cors = require('cors');
const halmet = require('helmet');
const rateLimit = require('express-rate-limit');

dotenv.config();
const app = express();
app.use(cors());
app.use(halmet());

app.use(express.json());
app.use(express.json({ limit: "1mb" }));
app.use(rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
}));

const authRoutes = require('./routes/authRoutes');
app.use("/api/auth", authRoutes);

// connect to database
connectDB();


app.get("/",(req,res)=>{
   res.status(200).send({
          success:true,
          message: "API is running..."
   })       
})

app.listen(process.env.PORT,()=>{
   console.log(`Server is running on port ${process.env.PORT}`);
})