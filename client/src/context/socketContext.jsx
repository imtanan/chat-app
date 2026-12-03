import  {useState,useEffect,createContext} from 'react'
import {io} from "socket.io-client";
import api from '../api/axios.js'

const SocketContext = createContext(null);



const SocketProvider = ({children,user})=> {
  const [onlineUsers, setOnlineUsers] = useState([])
  const [socket, setSocket]= useState(null)
  
  useEffect(()=>{
     if (!user) return;

  const newSocket= io(import.meta.env.VITE_SOCKET_URL, {
    auth:(cb)=>
       api.get("/users/socket-token").then((res)=>{
        cb({token:res.data.data.socketToken})
      })
  })

newSocket.on("connect_error", (err) => console.log("socket error:", err.message))
  if(import.meta.env.DEV){

    newSocket.onAny((event, ...args) => console.log('SOCKET EVENT:', event, args))   
  }


setSocket(newSocket)
  
  newSocket.on('userOnline', (userId) => {
      
        setOnlineUsers((prev) => [...new Set([...prev, userId])]);
      })
      newSocket.on('userOffline',(userId)=>{
         
        setOnlineUsers((prev)=>prev.filter((id)=>id!==userId))
      })
      
      newSocket.on('showOnlineUsers', (ids)=>{
          
         setOnlineUsers(ids);
      })

       return () => {
      newSocket.disconnect();
      
      setSocket(null);
    };
    },[user])
  return (
    <SocketContext.Provider value={{socket,onlineUsers}}>
        {children}
        </SocketContext.Provider>
  )
}
export {SocketContext}
export default SocketProvider