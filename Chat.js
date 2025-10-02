import React, { useEffect, useState, useRef } from "react";
import API from "../api";
import socket from "../socket";

export default function Chat(){
  const [convs, setConvs] = useState([]);
  const [selected, setSelected] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const userId = localStorage.getItem("userId");
  const messagesRef = useRef();

  useEffect(()=>{
    if(!localStorage.getItem("token")){ window.location.href="/login"; return; }
    // connect socket
    socket.connect();
    socket.emit("user:online", userId);
    socket.on("online:update", (list)=>{ /* could show online statuses */ });

    socket.on("chat:receive", (msg)=>{
      // if message belongs to current conversation, append, else optionally notify
      if(selected && (msg.from===selected.user._id || msg.to===selected.user._id)){
        setMessages(prev=>[...prev, msg]);
        scrollToBottom();
      }
      // update conversations list: refetch
      fetchConvs();
    });
    socket.on("chat:sent", (msg)=>{
      setMessages(prev=>[...prev, msg]);
      fetchConvs();
      scrollToBottom();
    });

    fetchConvs();

    return ()=>{ socket.disconnect(); };
  }, [selected]);

  const fetchConvs = async () => {
    try{
      const res = await API.get("/chats/conversations");
      setConvs(res.data);
    }catch(err){ console.error(err); }
  };

  const openConversation = async (conv) => {
    setSelected(conv);
    // fetch messages
    try{
      const res = await API.get(`/chats/messages/${conv.user._id}`);
      setMessages(res.data);
      setTimeout(scrollToBottom, 100);
    }catch(err){ console.error(err); }
  };

  const send = () => {
    if(!text || !selected) return;
    socket.emit("chat:send", { from: userId, to: selected.user._id, text });
    setText("");
  };

  const scrollToBottom = () => {
    if(messagesRef.current) messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
  };

  return (
    <div style={{display:"flex", gap:16}}>
      <div style={{width:300}}>
        <div style={{padding:8}}><strong>Chats</strong></div>
        <div>
          {convs.map(c=>(
            <div key={c.user._id} className="chat-list-item" onClick={()=>openConversation(c)}>
              <div className="avatar" />
              <div>
                <div><strong>{c.user.username}</strong></div>
                <div className="small">{c.lastMessage?.text?.slice(0,60)}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div style={{flex:1}}>
        <div className="chat-window">
          <div style={{padding:12, borderBottom:"1px solid #eee"}}>
            {selected ? <div><strong>{selected.user.username}</strong></div> : <div>Select a chat</div>}
          </div>
          <div className="messages" ref={messagesRef}>
            {messages.map(m=>(
              <div key={m._id} className={`message ${m.from===userId ? 'me' : 'them'}`}>
                <div className="small">{m.from===userId ? 'You' : selected?.user.username}</div>
                <div>{m.text}</div>
                <div className="small" style={{textAlign:"right"}}>{new Date(m.createdAt).toLocaleString()}</div>
              </div>
            ))}
          </div>

          <div className="chat-input">
            <input className="input" placeholder="Type a message" value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>{ if(e.key==='Enter') send(); }} />
            <button className="btn" onClick={send}>Send</button>
          </div>
        </div>
      </div>
    </div>
  );
}
