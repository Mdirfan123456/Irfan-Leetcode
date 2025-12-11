const jwt = require("jsonwebtoken");
const User = require("../model/user");
const redisClient = require("../config/redis")

const adminMiddleware = async (req,res,next)=>{

    try{

        const {token} = req.cookies;
        // console.log(token)
        if(!token)
            throw new Error("Token is not persent");

        const payload = jwt.verify(token,process.env.SECRET_KEY);
        // console.log(payload)

        const {id} = payload;
        

        if(!id){
            throw new Error("Invalid token");
        }

        const result = await User.findById(id);
        // console.log(result);

        if(payload.role!='admin')
            throw new Error("Invalid credential");

        if(!result){
            throw new Error("User Doesn't Exist");
        }

        // Redis ke blockList mein persent toh nahi hai

        const IsBlocked = await redisClient.exists(`token:${token}`);
        // console.log(IsBlocked);

        if(IsBlocked)
            throw new Error("Invalid Token");

        req.result = result;


        next();
    }
    catch(err){
        res.status(401).send("Error: "+ err.message)
    }

}


module.exports = adminMiddleware;
