import React, { useRef, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux';
import MessageBubble from './MessageBubble';
import { setArtifacts } from '../redux/message.slice';
import { buildArtifactsFromResponse } from '../utils/artifactFromResponse';
import LoadingAnimation from './LoadingAnimation';

const MessageList = () => {

    const { selectedConversation } = useSelector((state) => state.conversation);
    const { messagesByConversation, isLoading } = useSelector((state) => state.message);
    const bottomRef = useRef(null);
    const dispatch = useDispatch();
    const selectedConversationId = selectedConversation?._id;
    const messages = selectedConversationId
        ? (messagesByConversation?.[selectedConversationId] || [])
        : [];

    const resolveArtifactsForMessage = (message) => {
        if (Array.isArray(message?.artifacts) && message.artifacts.length > 0) {
            return message.artifacts;
        }

        if (message?.role === 'assistant' && typeof message?.content === 'string' && message.content.trim()) {
            return buildArtifactsFromResponse(message.content, selectedConversation?.title || 'Generated Code');
        }

        return [];
    };

    const handleOpenArtifact = (artifacts) => {
        dispatch(setArtifacts(Array.isArray(artifacts) ? artifacts : []));
    };

    useEffect(()=> {
        requestAnimationFrame(() => {
            bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
        });
    }, [messages?.length, isLoading]);

    return (
        <div className="flex-1 overflow-y-auto p-4 space-y-5 [&::-webkit-scrollbar]:hidden [scrollbar-width:none]">
            {!selectedConversation && messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center gap-4 text-center text-slate-500">
                    <div className="flex flex-col gap-1.5">
                        <h1 className="text-[20px] font-semibold text-slate-200 tracking-tight">GyanAI</h1>
                        <p className="text-[15px] font-semibold text-slate-400 tracking-tight">How can I assist you today?</p>
                        <p className="text-[13px] text-slate-600 max-w-[300px] leading-relaxed">Ask me anything - code, ideas, explanations, or just a quick question!</p>
                    </div>
                    <div className="flex flex-wrap gap-2.5 justify-center mt-1">
                        {["Write a Netflix clone", "Explain Redis", "Build a dashboard"].map((s, index) => {
                            return (
                                <button key={index} className="text-[12px] text-slate-400 bg-white/[0.04] border border-white/[0.07] px-3 
                                py-1.5 rounded-2xl hover:bg-white/[0.08] hover:text-slate-200 transition-colors duration-150 cursor-pointer">
                                    {s}
                                </button>
                            );
                        })}
                    </div>
                </div>
            ): (
                <div className="space-y-5">
                    {messages.map((message, index) => (
                        (() => {
                            const messageArtifacts = resolveArtifactsForMessage(message);
                            return (
                        <div key={message?._id || `${message?.role || "msg"}-${index}`}>
                            <MessageBubble
                                role={message?.role}
                                content={message?.content}
                                images={message?.images}
                                artifacts={messageArtifacts}
                                onOpenArtifact={handleOpenArtifact}
                            />
                        </div>
                            );
                        })()
                    ))}
                    {isLoading && <LoadingAnimation/>}
                </div>
            )}
            <div ref={bottomRef} />
        </div>
    )
}

export default MessageList
