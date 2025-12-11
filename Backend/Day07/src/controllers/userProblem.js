const { getLanguageById,submitBatch ,submitToken} = require("../utills/problemUtility");
const Problem = require('../model/problem');
const User = require("../model/user");
const Submission =require('../model/submission')
const SolutionVideo =require("../model/solutionVideo");

const createProblem = async(req,res)=>{
   const {title,description,difficulty
    ,tags,visibleTestCases,hiddenTestCases,
     startCode,referenceSolution, problemCreator
   } = req.body;

   try{

    for(const {language,completeCode} of referenceSolution){
        const languageId = getLanguageById(language);
    

    //submission Batch
    //source_code
    //language_id
    //stdin
    //expected_output

    const submissions = visibleTestCases.map((testcases)=>({
            source_code:completeCode,
            language_id: languageId,
            stdin: testcases.input,
            expected_output: testcases.output
        }));


         const submitResult = await submitBatch(submissions);
        //  console.log(submitResult)
         const resultToken = submitResult.map((value)=>value.token);
        //  console.log(resultToken);
         const testResult = await submitToken(resultToken);
         console.log(testResult)
       

          for(const test of testResult){
        if(test.status_id!=3){
         return res.status(400).send("Error Occured");
        }
       }

      }


      // We can store it in our DB

    const userProblem =  await Problem.create({
        ...req.body,
        problemCreator: req.result.id
      });

      res.status(201).send("Problem Saved Successfully");
    }
    catch(err){
        res.status(400).send("Error: "+err);
    }
}


const updateProblem = async(req,res)=>{

  const {id} = req.params;
   const {title,description,difficulty
    ,tags,visibleTestCases,hiddenTestCases,
     startCode,referenceSolution, problemCreator
   } = req.body;
  
  try{
    if(!id)
      return res.status(400).send("Id field is missing");

    const DsaProblem = await Problem.findById(id);

    if(!DsaProblem)
      return res.status(404).send("problem is missing in db")
    
     for(const {language,completeCode} of referenceSolution){
        const languageId = getLanguageById(language);
    

    //submission Batch
    //source_code
    //language_id
    //stdin
    //expected_output

    const submissions = visibleTestCases.map((testcases)=>({
            source_code:completeCode,
            language_id: languageId,
            stdin: testcases.input,
            expected_output: testcases.output
        }));


         const submitResult = await submitBatch(submissions);
        //  console.log(submitResult)
         const resultToken = submitResult.map((value)=>value.token);
         const testResult = await submitToken(resultToken);
        //  console.log(testResult)

          for(const test of testResult){
        if(test.status_id!=3){
         return res.status(400).send("Error occured");
        }
       }

      }

      const newProblem = await Problem.findByIdAndUpdate(id , {...req.body} ,{runValidators:true , new:true})
      res.status(200).send(newProblem);
      await newProblem.save();


    }
    catch(err){
        res.status(400).send("Error occured: "+err);
    }

  }
  
  const deleteProblem = async (req,res)=>{

    const {id} = req.params;


    try{
      if(!id)
        return res.status(400).send("Id is missing");
      const deleteProblem = await Problem.findByIdAndDelete(id);

      if(!deleteProblem)
        return res.status(404).send("Problem is missing");

      res.status(200).send("Delete successfully");

    }
    catch(err){
      res.status(500).send("Error: "+err)
    }
  }

 const getProblemById = async(req,res)=>{

  const {id} = req.params;
  try{
     
    if(!id)
      return res.status(400).send("ID is Missing");

    const getProblem = await Problem.findById(id).select('_id title description difficulty tags visibleTestCases startCode referenceSolution ');
    // console.log(getProblem)
   
    // video ka jo bhi url wagera le aao

   if(!getProblem)
    return res.status(404).send("Problem is Missing");

   const videos = await SolutionVideo.findOne({problemId:id});

   if(videos){   
    
   const responseData = {
    ...getProblem.toObject(),
    secureUrl:videos.secureUrl,
    thumbnailUrl : videos.thumbnailUrl,
    duration : videos.duration,
   } 

   return res.status(200).json(responseData);
   }
    
   res.status(200).json(getProblem);

  }
  catch(err){
    res.status(500).send("Error: "+err);
  }
}

  const getAllProblem = async(req,res)=>{

    try{
       const getAllProblem = await Problem.find({}).select('_id title tags difficulty');

       if(getAllProblem==0)
        return res.status(404).send("Problem is missing");

       res.status(200).send(getAllProblem);

    }

    catch(err){
      res.status(500).send("Error: "+err);
    }
  }

// const Submission = require('../models/Submission'); // import at top if not already

const solvedAllProblembyUser = async (req, res) => {
  try {
    const userId = req.user?.id || req.result?.id; // make sure you use correct auth field
    console.log(userId)
    if (!userId) return res.status(401).json({ error: "Unauthorized" });

    const solvedSubmissions = await Submission.find({
      userId: userId,
      status: 'accepted'
    }).populate({
      path: 'problemId',
      select: 'id title difficulty tags'
    });

    const solvedProblems = solvedSubmissions.map(sub => sub.problemId);

    res.status(200).send(solvedProblems);

  } catch (err) {
    console.error(err);
    res.status(500).send("Internal server error: " + err);
  }
};


  const submittedProblem = async(req,res)=>{

    try{
      const userId =req.result.id;
      const problemId = req.params.pid;

      const ans = await Submission.find({userId,problemId});
      
      if(ans.length==0)
        res.status(200).send("No submission is present");

      res.status(200).send(ans);
    }
    catch(err){
      res.status(500).send("Internal server: "+err);
    }
  }
module.exports = {createProblem,updateProblem,deleteProblem,getProblemById,getAllProblem,solvedAllProblembyUser,submittedProblem};


