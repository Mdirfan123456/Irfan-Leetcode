
const redisClient = require('../config/redis');
const User = require('../model/user')
const validate = require('../utills/validator')
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Submission = require('../model/submission');



//register
const register = (async (req,res)=>{

    try{
        //validate data
        validate(req.body);

        const {firstName,emailId,password} = req.body;

        req.body.password = await bcrypt.hash(password,10);
        
        req.body.role = 'user';

        const user = await User.create(req.body);

        const token = jwt.sign({id:user.id, emailId:emailId,role:'user'},process.env.SECRET_KEY, {expiresIn:60*60});

        const reply = {
        firstName : user.firstName,
        emailId:user.emailId,
        id : user.id,
        role:user.role
    }
        
        // res.cookie('token',token,{maxAge:60*60*1000});
 res.cookie("token", token, {
  httpOnly: true,
  secure: false,
  sameSite: "lax",
  maxAge: 60 * 60 * 1000,
});



        res.status(201).json({
        user:reply,
        message:"Registered Successfully"
    });;


    }
    catch(err){
        res.status(400).send("Error" + err);
    }
})




//login
const login = (async(req,res)=>{

    try{
    const {emailId,password} = req.body;
    
    if(!emailId)
        throw new Error ("Invalid credentials");
    if(!password)
        throw new Error("Invalid credentials");
    const user = await User.findOne({emailId});
    const match =await bcrypt.compare(password,user.password);

    if(!match)
        throw new Error("Invalid Credentials");

    const reply = {
        firstName : user.firstName,
        emailId:user.emailId,
        id : user.id,
        role:user.role
    }

     const token = jwt.sign({id:user.id, emailId:emailId,role:user.role},process.env.SECRET_KEY, {expiresIn:60*60});
        
    // res.cookie('token',token,{maxAge:60*60*1000});
 res.cookie("token", token, {
  httpOnly: true,
  secure: false,
  sameSite: "lax",
  maxAge: 60 * 60 * 1000,
});



    res.status(201).json({
        user:reply,
        message:"Loggin Successfully"
    });
}
catch(err){
    res.status(401).send("Error" + err);
}
})


//logout
const logout = (async(req,res)=>{
    try{
        const {token} = req.cookies;
        
        const payload = jwt.decode(token);
    

         await redisClient.set(`token:${token}`,"Blocked");
         await redisClient.expireAt(`token:${token}`,payload.exp);

         res.cookie("token",null,{expires:new Date(Date.now())});

         res.send("Logged Out Successfully");

    }
    catch(err){
        res.status(503).send("Error:"+ err);
    }
})

//adminRegister
const adminRegister = (async (req,res)=>{

    try{
        //validate data
        validate(req.body);

        const {firstName,emailId,password} = req.body;

        req.body.password = await bcrypt.hash(password,10);
        
        
        
        const user = await User.create(req.body);
        

        const token = jwt.sign({id:user.id, emailId:emailId,role:user.role},process.env.SECRET_KEY, {expiresIn:60*60})
        
        res.cookie('token',token,{maxAge:60*60*1000});

        res.status(201).send("User Registerd Successfully");


    }
    catch(err){
        res.status(400).send("Error::" + err);
    }
})


const deleteProfile = async(req,res)=>{

    try{
        const userId = req.result.id;
        await User.findByIdAndDelete(userId);
        
        await Submission.deleteMany({userId});

        res.status(200).send("Deleted Successfully");
        

    }
    catch(err){
        res.status(500).send("Internal Server: "+err.message);
    }
}
module.exports = {register,login,logout, adminRegister,deleteProfile}