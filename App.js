import React, { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Link, useNavigate } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Chat from "./pages/Chat";
import API from "./api";
import socket from "./socket";

function AppShell({children}){
  return (
    <div className="app-shell">
      <div className="sidebar">
        <h3>Social Pro</h3>
        <div className="small">Real-time chat & feed</div>
        <div style={{height:12}}></div>
        <nav className="nav">
          <Link to="/">Feed</Link>
          <Link to="/chat">Chat</Link>
        </nav>
      </div>
      <div className="content">{children}</div>
    </div>
  );
}

export default function App(){
  return (
    <BrowserRouter>
      <AppShell>
        <Routes>
          <Route path="/" element={<Home/>} />
          <Route path="/chat" element={<Chat/>} />
          <Route path="/login" element={<Login/>} />
          <Route path="/register" element={<Register/>} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  );
}
