import { createSlice } from '@reduxjs/toolkit';

const getStoredUserData = () => {
    if (typeof window === 'undefined') return null;

    try {
        const storedUser = window.localStorage.getItem('cortex-user');
        return storedUser ? JSON.parse(storedUser) : null;
    } catch (error) {
        console.error('Failed to parse stored user data:', error);
        return null;
    }
};

const userSlice = createSlice({
    name: 'user',
    initialState: {
        userData: getStoredUserData(),
    },
    reducers: {
        setUserData: (state, action) => {
            state.userData = action.payload;

            if (typeof window !== 'undefined') {
                if (action.payload) {
                    window.localStorage.setItem('cortex-user', JSON.stringify(action.payload));
                } else {
                    window.localStorage.removeItem('cortex-user');
                }
            }
        }
    }
});

export const { setUserData } = userSlice.actions;
export default userSlice.reducer;