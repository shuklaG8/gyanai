import React from 'react'
import api from '../../utils/axios';

async function SendMessage(payload) {
    try {
        const { data } = await api.post(`/api/v1/agent/chat`, payload);
        return data;
    } catch (error) {
        return { error: error.response?.data?.error || 'An error occurred while sending the message.' };
    }
}

export default SendMessage
