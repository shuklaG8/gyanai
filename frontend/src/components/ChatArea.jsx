import React, { useEffect } from 'react'
import { useSelector, useDispatch } from 'react-redux';
import { setMessages, setArtifacts } from '../redux/message.slice';
import { getMessages } from '../features/message.api';
import { buildArtifactsFromResponse } from '../utils/artifactFromResponse';
import Navbar from './Navbar'
import MessageList from './MessageList'
import ChatInput from './ChatInput'

const ChatArea = () => {
  const { selectedConversation } = useSelector((state) => state.conversation);
  const dispatch = useDispatch();
  useEffect(() => {
    const getMsg = async () => {
      try {
        if (selectedConversation) {
          const data = await getMessages(selectedConversation._id);
          dispatch(setMessages({
            conversationId: selectedConversation._id,
            messages: data,
          }));
          const latestArtifactsMessage = [...data]
            .reverse()
            .find(
              (msg) =>
                Array.isArray(msg.artifacts) &&
                msg.artifacts.length > 0
            );

          if (latestArtifactsMessage) {
            dispatch(setArtifacts(latestArtifactsMessage.artifacts));
          } else {
            const latestAssistantMessage = [...data]
              .reverse()
              .find((msg) => msg?.role === 'assistant' && typeof msg?.content === 'string' && msg.content.trim());

            if (latestAssistantMessage) {
              const fallbackArtifacts = buildArtifactsFromResponse(
                latestAssistantMessage.content,
                selectedConversation?.title || 'Generated Code'
              );
              dispatch(setArtifacts(fallbackArtifacts));
            } else {
              dispatch(setArtifacts([]));
            }
          }
        }
      } catch (error) {
        console.error("Failed to fetch messages:", error?.response?.data || error.message);
      }
    }
    getMsg();
  }, [selectedConversation?._id]);
  return (
    <div className="flex-1 flex flex-col min-w-0">
      <Navbar />
      <MessageList />
      <ChatInput />
    </div>
  )
}

export default ChatArea;
