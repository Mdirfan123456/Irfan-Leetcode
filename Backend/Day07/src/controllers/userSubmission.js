
const Problem = require('../model/problem')
const Submission = require('../model/submission')
const User = require("../model/user");
const {getLanguageById,submitBatch,submitToken} =require('../utills/problemUtility')

const submitCode = async(req , res)=>{

    try{

        const userId = req.result.id;
      
        const problemId = req.params.id;

        let {code,language} = req.body;
        

        if(!userId || !problemId || !code || !language)
            return res.status(400).send("some field missing");
            if(language==='cpp')
        language='c++'

    const problem = await Problem.findById(problemId);
    if(!problem) 
    return res.status(404).send("Problem not found");
        const submittedResult = await Submission.create({
            userId,
            problemId,
            code,
            language,
            status:'pending',
            testCasesTotal:problem.hiddenTestCases.length
        })

         const languageId = getLanguageById(language);
    

    const submissions =problem.hiddenTestCases.map((testcases)=>({
            source_code:code,
            language_id: languageId,
            stdin: testcases.input,
            expected_output: testcases.output
        }));


         const submitResult = await submitBatch(submissions);
        //  console.log(submitResult)
         const resultToken = submitResult.map((value)=>value.token);
        //  console.log(resultToken);
         const testResult = await submitToken(resultToken);
        //  console.log(testResult)
        let testCasesPassed = 0;
        let runtime = 0;
        let memory = 0;
        let status = 'accepted';
        let errorMessage = null;

        for(const test of testResult){
        if(test.status_id==3){
           testCasesPassed++;
           runtime = runtime+parseFloat(test.time)
           memory = Math.max(memory,test.memory);
        }else{
          if(test.status_id==4){
            status = 'error'
            errorMessage = test.stderr
          }
          else{
            status = 'wrong'
            errorMessage = test.stderr
          }
        }
    }
    submittedResult.status   = status;
    submittedResult.testCasesPassed = testCasesPassed;
    submittedResult.errorMessage = errorMessage;
    submittedResult.runtime = runtime;
    submittedResult.memory = memory;

    await submittedResult.save();

    // res.status(201).send(submittedResult);

    // }
     if(!req.result.problemSolved.includes(problemId)){
      req.result.problemSolved.push(problemId);
      await req.result.save();
    }
    
    const accepted = (status == 'accepted')
    res.status(201).json({
      accepted,
      totalTestCases: submittedResult.testCasesTotal,
      passedTestCases: testCasesPassed,
      runtime,
      memory
    });
       
    }
    catch(err){
        res.status(500).send("Internal server error: "+ err);
    }
}


const runCode = async(req,res)=>{

   try{
      
    const userId = req.result.id;
      
        const problemId = req.params.id;

        let {code,language} = req.body;
        // console.log(userId,problemId,code,language)

        if(!userId || !problemId || !code || !language)
            res.status(400).send("some field missing");
        
       const problem = await Problem.findById(problemId);
   
        if(language==='cpp')
        language='c++'

         const languageId = getLanguageById(language);
    

    const submissions =problem.visibleTestCases.map((testcases)=>({
            source_code:code,
            language_id: languageId,
            stdin: testcases.input,
            expected_output: testcases.output
        }));


         const submitResult = await submitBatch(submissions);
        //  console.log(submitResult)
         const resultToken = submitResult.map((value)=>value.token);
        //  console.log(resultToken);
        //  const testResult = await submitToken(resultToken);
        // //  console.log(testResult)
        // res.status(201).send(testResult);

        // ... your existing code
const testResult = await submitToken(resultToken);

let testCasesPassed = 0;
    let runtime = 0;
    let memory = 0;
    let status = true;
    let errorMessage = null;

    for(const test of testResult){
        if(test.status_id==3){
           testCasesPassed++;
           runtime = runtime+parseFloat(test.time)
           memory = Math.max(memory,test.memory);
        }else{
          if(test.status_id==4){
            status = false
            errorMessage = test.stderr
          }
          else{
            status = false
            errorMessage = test.stderr
          }
        }
    }

   
  
   res.status(201).json({
    success:status,
    testCases: testResult,
    runtime,
    memory
   });
      
   }
   catch(err){
     res.status(500).send("Internal Server Error "+ err);
   }
}
module.exports = {submitCode,runCode};