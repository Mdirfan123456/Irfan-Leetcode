const jwt = require('jsonwebtoken');
const User = require("../model/user")
const redisClient = require('../config/redis')

const userMiddleware = async(req,res,next)=>{
     try{
     const {token}= req.cookies;
    

     if(!token)
        throw new Error("Token not present");

    const payload = jwt.verify(token,process.env.SECRET_KEY);

    const {id} = payload;
    // console.log(id)
   
    if(!id)
        throw new Error ("Invalid Token");
    const result =await User.findById(id);

    if(!result)
        throw new Error("User doesn't exit");
    
     const IsBlocked = await redisClient.exists(`token:${token}`);
     if(IsBlocked)
        throw new Error("Invalid token")
    
    req.result = result;
   

    next();
}
catch(err){
    res.status(401).send("Error: "+err.message);
}
    
}

module.exports = userMiddleware;