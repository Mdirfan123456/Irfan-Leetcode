
const express = require('express');
const app = express();
require('dotenv').config();
app.set("trust proxy", 1); // IMPORTANT FOR COOKIES
const main = require("./config/db");
const cookieParser = require('cookie-parser')
const authRouter = require('./routes/userAuth')
const redisClient = require('./config/redis');
const problemRouter = require('./routes/problemCreator')
const submitRouter = require('./routes/submit')
const cors = require('cors')
const aiRouter = require('./routes/aiChatting')
const videoRouter =require('./routes/videoCreator')

app.use(cors({
    origin:"http://localhost:5173",
    credentials:true,
}))



app.use(express.json());
app.use(cookieParser());

app.use("/user",authRouter)
app.use("/problem",problemRouter);
app.use("/submission",submitRouter);
app.use('/ai',aiRouter);
app.use("/video",videoRouter);

const InitalizeConnection = async()=>{
    try{   
        await Promise.all([main() ,redisClient.connect()])
        console.log("DB Connected");

        app.listen(process.env.PORT, async()=>{
            console.log("Server listening on port "+ process.env.PORT);
        })
    }
    catch(err){
        console.log("Error: "+err.message);
    }
}

InitalizeConnection();
