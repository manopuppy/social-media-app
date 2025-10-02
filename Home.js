import React, {useEffect, useState} from "react";
import API from "../api";
export default function Home(){
  const [posts, setPosts] = useState([]);
  useEffect(()=>{ fetchFeed(); }, []);
  const fetchFeed = async () => {
    try{
      const res = await API.get("/posts/feed");
      setPosts(res.data);
    }catch(err){
      console.error(err);
    }
  };
  return (
    <div>
      <div className="header">
        <h2>Feed</h2>
        <div className="small">Professional skeleton with chat</div>
      </div>
      {posts.length===0 ? <p>No posts yet (create some from backend or seed DB)</p> : posts.map(p=>(
        <div key={p._id} style={{border:"1px solid #eee", padding:8, marginBottom:8, borderRadius:8}}>
          <strong>{p.author?.username}</strong>
          <p>{p.text}</p>
        </div>
      ))}
    </div>
  );
}
