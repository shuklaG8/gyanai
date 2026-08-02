import { CoinsIcon, LogOut, X, Menu, MessageSquare, PanelLeftIcon, PanelRight, PanelRightIcon, PenSquare, Plus, User } from 'lucide-react'
import { useState, useEffect } from 'react'
import api from '../../utils/axios';
import { useDispatch, useSelector } from 'react-redux';
import { setConversations, addConversation, setSelectedConversation } from '../redux/conversation.slice';
import { setUserData } from '../redux/userSlice';
import { createConversation, getConversations } from '../features/conversation.api';
import BillingDrawer from './BillingDrawer';

const Sidebar = () => {

  const [collapsed, setCollapsed] = useState(false)
  const dispatch = useDispatch();
  const [imageError, setImageError] = useState(false);
  const [showBilling, setShowBilling] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { conversations, selectedConversation } = useSelector((state) => state.conversation);
  const { userData } = useSelector((state) => state.user);
  const userProfile = userData?.user || userData;
  const safeConversations = Array.isArray(conversations) ? conversations : [];

  const logout = async () => {
    try {
      await api.get("/api/v1/auth/logout");
      dispatch(setUserData(null));
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    const getConv = async () => {
      try {
        const data = await getConversations();
        dispatch(setConversations(data));
      } catch (error) {
        console.error("Failed to fetch conversations:", error?.response?.data || error.message);
        dispatch(setConversations([]));
      }
    };
    getConv();
  }, [userData?._id]);

  const handleCreateConversation = async () => {
    try {
      const data = await createConversation();
      dispatch(addConversation(data));
      dispatch(setSelectedConversation(null));
    } catch (error) {
      console.error("Failed to create conversation:", error?.response?.data || error.message);
    }
  }

  const handleSelectConversation = (conversation) => {
    dispatch(setSelectedConversation(conversation));
    setMobileOpen(false);
  };

  if (collapsed) {
    return (
      <div className="hidden lg:flex flex-col items-center w-[56px] h-screen bg-[#0d0f14] border-r border-white/[0.06] py-4 gap-1 shrink-0">
        <button
          className="flex items-center justify-center w-9 h-9 rounded-xl text-slate-500 hover:text-slate-200 hover:bg-white/[0.05] transition-colors duration-150 bg-transparent border-none cursor-pointer mb-1"
          onClick={() => setCollapsed(false)}
        >
          <PanelRight />
        </button>
        <button
          className="flex items-center justify-center w-9 h-9 rounded-xl text-slate-500 hover:text-slate-200 hover:bg-white/[0.05] transition-colors duration-150 bg-transparent border-none cursor-pointer"
          onClick={handleCreateConversation}
        >
          <Plus />
        </button>

        <div className="flex-1 overflow-y-auto px-2.5 pb-2 [scrollbar-width:none] 
        [&::-webkit-scrollbar]:hidden">
          {safeConversations.map((conversation, index) => {
            const isActive = selectedConversation && selectedConversation?._id === conversation?._id;
            return (
              <div
                onClick={() => handleSelectConversation(conversation)}
                key={index} className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg cursor-pointer mb-0.5 border transition-colors duration-150
              ${isActive ? 'bg-indigo-500/10 border-indigo-500/20' : 'bg-transparent border-transparent hover:bg-white/[0.05] hover:border-white/[0.1]'}`}>

                <div className={`flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 shrink-0 transition-colors duration-150
                ${isActive ? 'bg-indigo-500/15 text-indigo-400' : 'text-slate-500 bg-white/[0.05] hover:text-slate-200 '}`}>
                  <MessageSquare size={15} />
                </div>
              </div>
            );
          })}
        </div>

        <div className="relative shrink-0">
          {
            (userProfile?.avatar && !imageError)
              ?
              <img
                src={userProfile?.avatar}
                alt="User Avatar"
                className="w-9 h-9 rounded-xl object-cover border-2 border-indigo-500/25"
                onError={() => setImageError(true)} />
              :
              <div className="w-9 h-9 rounded-xl bg-white/[0.06] flex items-center 
                justify-center">
                <User size={15} className="text-slate-500" />
              </div>
          }
        </div>
      </div>
    );
  }


  return (
    <>

      <button
        className="fixed lg:hidden top-4 left-4 z-50 flex items-center justify-center w-9 h-9 rounded-xl text-slate-400 
      hover:text-slate-200 transition-colors duration-150 bg-[#0d0f14] border border-white/[0.06] cursor-pointer"
        onClick={() => setMobileOpen(true)}
      >
        <Menu size={16} />
      </button>

      {mobileOpen && <div onClick={() => setMobileOpen(false)} className="lg:hidden fixed inset-0 z-40 bg-black/50 backdrop-blur-sm" />}

      <div className={`fixed lg:static inset-y-0 left-0 z-50 w-[270px] h-screen shrink-0 bg-[#0d0f14] border-r border-white/[0.06] transition-transform duration-300 ease-in-out
      ${mobileOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0`}>
        <div className="flex flex-col h-full">
          <div className="flex items-center gap-2.5 px-4 py-4 border-b border-white/[0.6]">
            <div className="hidden lg:flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 hover:text-slate-200
          hover:bg-white/[0.05] cursor-pointer transition-colors duration-150 bg-transparent border-none"
              onClick={() => setCollapsed(true)}
            >
              <PanelLeftIcon />
            </div>

            <button onClick={() => setMobileOpen(false)} className="lg:hidden flex items-center justify-center w-7 h-7 rounded-lg text-slate-500
          hover:text-slate-200 hover:bg-white/[0.05] transition-colors duration-150 bg-transparent border-none cursor-pointer">
              <X />
            </button>

            <span className="text-[16px] font-semibold text-slate-100 tracking-tight flex-1">GyanAI</span>
            <span className="text-[10px] font-medium text-indigo-400 bg-indigo-500/10 border 
            border-indigo-500/20 px-2 py-0.5 rounded-full tracking-wide">{userData?.plan || "free"}</span>
            <button className="hidden lg:flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 hover:text-slate-200
          hover:bg-white/[0.05] cursor-pointer transition-colors duration-150 bg-transparent border-none"
              onClick={handleCreateConversation}
            >
              <PenSquare size={16} />
            </button>
          </div>

          <div className="px-4 pt-4 pb-1">
            <button
              className="w-full flex items-center justify-center gap-2 text-sm font-medium text-white
          bg-linear-to-br from-indigo-500 to violet-700 rounded-xl py-[10px] border-none cursor-pointer
          hover:opacity-90 transition-opacity duration-150"
              onClick={handleCreateConversation}
            >
              <Plus size={17} />
              New Chat
            </button>
          </div>

          {safeConversations.length == 0 ?
            <div className="px-5 pt-4 pb-1.5 text-[10.5px] font-semibold uppercase 
          tracking-widest text-slate-600">
              No Recent Conversations
            </div>
            :
            (
              <div className="px-5 pt-4 pb-1.5 text-[10.5px] font-semibold uppercase 
          tracking-widest text-slate-600">
                Recent Conversations
              </div>
            )}

          <div className="flex-1 overflow-y-auto px-2.5 pb-2 [scrollbar-width:none] 
        [&::-webkit-scrollbar]:hidden">
            {safeConversations.map((conversation, index) => {
              const isActive = selectedConversation && selectedConversation?._id === conversation?._id;
              return (
                <div
                  onClick={() => handleSelectConversation(conversation)}
                  key={index} className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg cursor-pointer mb-0.5 border transition-colors duration-150
              ${isActive ? 'bg-indigo-500/10 border-indigo-500/20' : 'bg-transparent border-transparent hover:bg-white/[0.05] hover:border-white/[0.1]'}`}>

                  <div className={`flex items-center justify-center w-7 h-7 rounded-lg text-slate-500 shrink-0 transition-colors duration-150
                ${isActive ? 'bg-indigo-500/15 text-indigo-400' : 'text-slate-500 bg-white/[0.05] hover:text-slate-200 '}`}>
                    <MessageSquare size={15} />
                  </div>
                  <span className={`text-[13px] font-medium truncate ${isActive ? "text-slate-100" : "text-slate-300"}`}>
                    {conversation?.title || "New Chat"}
                  </span>
                </div>
              );
            })}
          </div>

          <div className='mx-2.5 h-px bg-white/[0.06]' />
          <div className="px-3.5 py-3.5">
            {userProfile ?
              <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl cursor-pointer mb-0.5 border hover:bg-white/[0.05] 
          hover:border-white/[0.1] transition-colors duration-150">
                <div className="relative shrink-0">
                  {
                    (userProfile?.avatar && !imageError)
                      ?
                      <img
                        src={userProfile?.avatar}
                        alt="User Avatar"
                        className="w-9 h-9 rounded-xl object-cover border-2 border-indigo-500/25"
                        onError={() => setImageError(true)} />
                      :
                      <div className="w-9 h-9 rounded-xl bg-white/[0.06] flex items-center 
                justify-center">
                        <User size={15} className="text-slate-500" />
                      </div>
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[13.5px] font-semibold text-slate-100 truncate">{userProfile?.name || "User Name"}</p>
                  <p className="text-[12px] text-slate-400 truncate">{`${userData?.plan}` || "free plan"}</p>
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => setShowBilling(true)}
                    className="flex items-center justify-center w-7 h-7 rounded-[7px] border-none bg-transparent text-yellow-600 cursor-pointer hover:bg-white/[0.08] hover:text-slate-400 transition-all duration-150"
                  >
                    <CoinsIcon size={16} />
                  </button>
                  <button
                    onClick={logout}
                    className="flex items-center justify-center w-7 h-7 rounded-[7px] border-none bg-transparent text-slate-400 cursor-pointer hover:bg-white/[0.08] hover:text-slate-400 transition-all duration-150">
                    <LogOut size={14} />
                  </button>
                </div>
              </div>
              :
              <div className="px-1">
                <button className="w-full flex items-center justify-center gap-2 text-sm font-medium text-slate-200 bg-white/[0.05] border border-white/[0.08] rounded-xl py-[11px] cursor-pointer hover:bg-white/[0.08] transition-colors duration-150">
                  Login
                </button>
              </div>
            }
          </div>
        </div>
      </div>
      <BillingDrawer
        open={showBilling}
        onClose={() => setShowBilling(false)}
      />
    </>
  )

}

export default Sidebar
