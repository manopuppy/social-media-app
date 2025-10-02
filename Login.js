import React, {useState} from "react";
import API from "../api";
export default function Login(){
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const handle = async () =>{
    try{
      const res = await API.post("/auth/login", { email, password });
      localStorage.setItem("token", res.data.token);
      // fetch profile to store id
      const me = await API.get("/users/me");
      localStorage.setItem("userId", me.data._id);
      alert("Logged in");
      window.location.href = "/chat";
    }catch(err){
      alert(err.response?.data?.msg || "Error");
    }
  }
  return (
    <div style={{padding:20}}>
      <h2>Login</h2>
      <input className="input" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} /><br/><br/>
      <input className="input" placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} /><br/><br/>
      <button className="btn" onClick={handle}>Login</button>
    </div>
  );
}
