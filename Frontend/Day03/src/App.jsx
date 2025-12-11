import { Routes, Route, Navigate } from "react-router";
import Homepage from "./pages/Homepage";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import { checkAuth } from "./authSlice";
import { useSelector,useDispatch } from "react-redux";
import { useEffect } from "react";
import AdminPanel from "./component/AdminPanel";
import ProblemPage from "./pages/ProblemPage";
import Admin from "./pages/Admin";
import Admindelete from "./component/Admindelete";
import AdminVideo from "./component/AdminVideo"
import AdminUpload from "./component/AdminUpload"
import AdminUpdate from "./component/AdminUpdate"
import UpdateForm from "./pages/UpdateForm";


function App(){

  const {isAuthenticated,user,loading} = useSelector((state)=>state.auth);
  const dispatch = useDispatch();

  useEffect(()=>{
    dispatch(checkAuth());
  },[dispatch]);

  if(loading){
     return <div className="min-h-screen flex items-center justify-center">
      <span className="loading loading-spinner loading-lg"></span>
    </div>;

  }
  
  return(
     
    <>
     <Routes>
      <Route path="/" element={isAuthenticated ?<Homepage></Homepage>:<Navigate to="/signup"/>} ></Route>
      <Route path="/Login" element={isAuthenticated ? <Navigate to="/"/>:<Login></Login>}></Route>
      <Route path="/Signup" element={isAuthenticated ? <Navigate to="/" />:<Signup></Signup>}></Route> 
      <Route path="/admin" element={isAuthenticated && user?.role==='admin'?<Admin/> : <Navigate to="/"></Navigate>}></Route>
      <Route path="/admin/create" element={isAuthenticated && user?.role === 'admin'? <AdminPanel/> :<Navigate to= "/"></Navigate>}></Route>
      <Route path="/admin/delete"element={isAuthenticated && user?.role==='admin'?<Admindelete/>:<Navigate to="/"></Navigate>}></Route>
      <Route path="/admin/video" element={isAuthenticated && user?.role === 'admin' ? <AdminVideo /> : <Navigate to="/" />} />
      <Route path="/admin/upload/:problemId" element={isAuthenticated && user?.role === 'admin' ? <AdminUpload /> : <Navigate to="/" />} />
      <Route path="/problem/:problemId" element={<ProblemPage></ProblemPage>}></Route>
      <Route path="/admin/update" element={<AdminUpdate />} />
      <Route path="/UpdateForm/update/:id" element={<UpdateForm />} />
      





      {/* <Route
      path="/admin" element={isAuthenticated && user?.role==='admin'?<AdminPanel></AdminPanel>:<Navigate to="/"></Navigate>}
      ></Route> */}

    </Routes>
    </>
  )
}

export default App
