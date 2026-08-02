import { Mic, Paperclip, Send, Zap, MessageSquare, Code2, FileText, Presentation, ImageIcon, Globe, X } from 'lucide-react'
import React, { useState, useRef, useMemo, useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux';
import { setConversationTitle, setSelectedConversation } from '../redux/conversation.slice';
import { addConversation } from '../redux/conversation.slice';
import SendMessage from '../features/sendMessage';
import { addMessage, setArtifacts, setIsLoading } from '../redux/message.slice';
import { createConversation, updateConversations } from '../features/conversation.api';
import { buildArtifactsFromResponse } from '../utils/artifactFromResponse';

const MAX_UPLOAD_SIZE_BYTES = 20 * 1024 * 1024;

const formatFileSize = (bytes = 0) => {
    if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
    const units = ["B", "KB", "MB", "GB"];
    let value = bytes;
    let unitIndex = 0;
    while (value >= 1024 && unitIndex < units.length - 1) {
        value /= 1024;
        unitIndex += 1;
    }
    return `${value >= 10 || unitIndex === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[unitIndex]}`;
};

const ChatInput = () => {

    const [value, setValue] = useState('');
    const [selectedAgent, setSelectedAgent] = useState('auto');
    const { selectedConversation } = useSelector((state) => state.conversation);
    const [selectedFile, setSelectedFile] = useState(null);
    const fileRef = useRef(null);
    const dispatch = useDispatch();

    const selectedImagePreviewUrl = useMemo(() => {
        if (!selectedFile || !selectedFile.type?.startsWith("image/")) {
            return null;
        }
        return URL.createObjectURL(selectedFile);
    }, [selectedFile]);

    useEffect(() => {
        return () => {
            if (selectedImagePreviewUrl) {
                URL.revokeObjectURL(selectedImagePreviewUrl);
            }
        };
    }, [selectedImagePreviewUrl]);

    const clearSelectedFile = () => {
        setSelectedFile(null);
        if (fileRef.current) {
            fileRef.current.value = "";
        }
    };

    const handleSendMessage = async () => {
        const trimmedValue = value.trim();
        if (!trimmedValue) return;

        try {
            let conv = selectedConversation;
            if (!conv) {
                const conversation = await createConversation();
                dispatch(setSelectedConversation(conversation));
                dispatch(addConversation(conversation));
                conv = conversation;
            }

            if (conv?.title === "New Chat") {
                const updatedConv = await updateConversations(conv?._id, trimmedValue.substring(0, 20));
                conv = updatedConv;
                dispatch(setConversationTitle({ conversationId: conv._id, title: trimmedValue.substring(0, 20) }));
            }

            let payload;
            if (selectedFile) {
                const formData = new FormData();
                formData.append('prompt', trimmedValue);
                formData.append('conversationId', conv?._id);
                formData.append('agent', selectedAgent.toLocaleLowerCase());
                if (selectedFile) {
                    formData.append('file', selectedFile);
                }
                payload = formData;
            } else {
                payload = {
                    prompt: trimmedValue,
                    conversationId: conv?._id,
                    agent: selectedAgent.toLocaleLowerCase(),
                };
            }

            dispatch(addMessage({
                conversationId: conv?._id,
                message: { role: "user", content: trimmedValue }
            }));
            setValue('');
            dispatch(setIsLoading(true));
            const data = await SendMessage(payload);
            dispatch(setIsLoading(false));
            clearSelectedFile();
            const assistantContent = data?.answer || data?.response || "";
            const backendArtifacts = Array.isArray(data?.artifacts) ? data.artifacts : [];
            const uiArtifacts = backendArtifacts.length > 0
                ? backendArtifacts
                : buildArtifactsFromResponse(assistantContent, trimmedValue);

            dispatch(setArtifacts(uiArtifacts));
            dispatch(addMessage({
                conversationId: conv?._id,
                message: { role: "assistant", content: assistantContent, images: data?.images || [], artifacts: uiArtifacts }
            }));
        } catch (error) {
            dispatch(setIsLoading(false));
            console.error("Failed to send message:", error?.response?.data || error.message);
        }
    }

    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    }

    const agents = [

        {
            id: "auto",
            icon: Zap,
            label: "Auto"
        },

        {
            id: "chat",
            icon: MessageSquare,
            label: "Chat"
        },

        {
            id: "coding",
            icon: Code2,
            label: "Coding"
        },

        {
            id: "pdf",
            icon: FileText,
            label: "PDF"
        },

        {
            id: "ppt",
            icon: Presentation,
            label: "PPT"
        },

        {
            id: "vision",
            icon: ImageIcon,
            label: "Vision"
        },

        {
            id: "search",
            icon: Globe,
            label: "Search"
        }
    ];

    return (
        <div className="w-full overflow-hidden px-3 md:px-5 py-4 border-t border-white/[0.06] bg-[#0d0f14]">
            <div className="flex flex-col gap-2 bg-white/[0.03] border border-white/[0.07] rounded-2xl px-4 pt-3.5 pb-3">

                {/* Agent */}
                <div className="flex w-[80%] gap-2 pr-2 flex-wrap">

                    {agents.map((agent) => {

                        const Icon = agent.icon;
                        const isActive = selectedAgent === agent.id;

                        return (

                            <button
                                key={agent.id}
                                onClick={() => setSelectedAgent(agent.id)}
                                className={`
                                            flex-shrink-0
                                            
                                            inline-flex
                                            items-center
                                            gap-1.5
                                            cursor-pointer
                                            px-3
                                            py-2
                                            rounded-full
                                            text-xs
                                            font-medium
                                            border
                                            transition-all

                                                ${isActive
                                        ? "bg-gradient-to-r from-indigo-500 to-violet-600 text-white border-transparent shadow-[0_1px_8px_rgba(99,102,241,.35)]"
                                        : "bg-white/[0.03] text-slate-400 border-white/[0.06] hover:bg-white/[0.07]"
                                    }
                                    `}
                            >

                                <Icon
                                    size={14}
                                    className={
                                        isActive
                                            ? "text-white"
                                            : "text-slate-500"
                                    }
                                />

                                {agent.label}

                            </button>

                        );

                    })}


                </div>

                {selectedFile && (
                    <div className="my-1.5">
                        <div className="inline-flex flex-col items-start gap-1.5 bg-white/[0.05] border border-white/[0.07] rounded-lg px-2 py-1.5 max-w-full">
                            <div className="relative shrink-0">
                                {selectedFile.type === "application/pdf" ? (
                                    <div className="w-10 h-10 rounded-md bg-red-500/15 border border-red-400/30 flex items-center justify-center">
                                        <FileText size={14} className="text-red-300" />
                                    </div>
                                ) : selectedImagePreviewUrl ? (
                                    <img
                                        src={selectedImagePreviewUrl}
                                        alt="Selected"
                                        className="w-10 h-10 object-cover rounded-md"
                                    />
                                ) : null}

                                <button
                                    type="button"
                                    onClick={clearSelectedFile}
                                    className="absolute -top-1 -right-1 w-[16px] h-[16px] rounded-full bg-black/80 border border-white/20 text-slate-200 hover:text-white flex items-center justify-center cursor-pointer"
                                    aria-label="Remove selected file"
                                >
                                    <X size={9} />
                                </button>
                            </div>

                            <div className="min-w-0 max-w-[140px] sm:max-w-[220px]">
                                <p className="text-[11px] text-slate-300 truncate leading-tight">
                                    {selectedFile.name}
                                </p>
                                <p className="text-[10px] text-slate-500 mt-0.5 leading-tight">
                                    {formatFileSize(selectedFile.size)}
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                <textarea className="w-full resize-none bg-transparent border-none text-slate-200 placeholder:text-slate-500 
        focus:outline-none text-[14px] placeholder:text-slate-500 leading-relaxed [scrollbar-width:none] [&::-webkit-scrollbar]:hidden
        disabled:opacity-50"
                    rows={2}
                    placeholder="Type a message..."
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    onKeyDown={handleKeyDown} />
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <input
                            type="file"
                            accept=".pdf,image/*"
                            hidden
                            ref={fileRef}
                            onChange={(e) => {
                                const file = e.target.files[0];
                                if (file) {
                                    if (file.size > MAX_UPLOAD_SIZE_BYTES) {
                                        alert('File is too large. Maximum allowed size is 20MB.');
                                        e.target.value = "";
                                        clearSelectedFile();
                                        return;
                                    }
                                    setSelectedFile(file);
                                }
                            }}
                        />
                        <button className="flex items-center justify-center w-8 h-8 rounded-lg text-slate-500 hover:text-slate-300 
                        hover:bg-white/[0.06] border border-transparent hover:border-white/[0.07] transition-all duration-150 
                        bg-transparent cursor-pointer" onClick={() => fileRef.current.click()}>
                            <Paperclip size={16} />
                        </button>
                        <button className="flex items-center justify-center w-8 h-8 rounded-lg text-slate-500 hover:text-slate-300 
                        hover:bg-white/[0.06] border border-transparent hover:border-white/[0.07] transition-all duration-150 bg-transparent cursor-pointer">
                            <Mic size={16} />
                        </button>
                    </div>
                    <button onClick={handleSendMessage} className="flex items-center justify-center w-10 h-10 rounded-lg border-none transition-all duration-150 
                    bg-gradient-to-br from-indigo-500 to-violet-700 text-white hover:opacity-90 cursor-pointer">
                        <Send size={18} />
                    </button>
                </div>
            </div>
        </div>
    )
}

export default ChatInput
