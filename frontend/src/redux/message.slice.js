import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  messagesByConversation: {},
  artifacts:[],
  isLoading: false,
};

export const messageSlice = createSlice({
  name: "message",
  initialState,
  reducers: {
    setMessages: (state, action) => {
      const { conversationId, messages } = action.payload || {};
      if (!conversationId) return;

      const normalizedMessages = Array.isArray(messages) ? messages : [];
      const existingMessages = state.messagesByConversation[conversationId] || [];

      // Keep optimistic messages if a fetch returns empty right after send.
      if (normalizedMessages.length === 0 && existingMessages.length > 0) {
        return;
      }

      state.messagesByConversation[conversationId] = normalizedMessages;
    },

    addMessage: (state, action) => {
      const { conversationId, message } = action.payload || {};
      if (!conversationId || !message) return;

      if (!state.messagesByConversation[conversationId]) {
        state.messagesByConversation[conversationId] = [];
      }

      state.messagesByConversation[conversationId].push(message);
    },
    setArtifacts: (state, action) => {
      state.artifacts = action.payload
    },
    setIsLoading: (state, action) => {
      state.isLoading = action.payload;
    },
  },
});

// Action creators are generated for each case reducer function
export const { setMessages, addMessage, setArtifacts, setIsLoading } = messageSlice.actions;

export default messageSlice.reducer;