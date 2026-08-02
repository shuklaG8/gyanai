import { useDispatch } from "react-redux";
import getCurrentUser from "./features/getCurrentUser";
import Home from "./pages/Home"
import { useEffect } from "react";
import { setUserData } from "./redux/userSlice";

const App = () => {

    const dispatch = useDispatch();

    useEffect(() => {
        const getUser = async () => {
            try {
                const data = await getCurrentUser();
                if (data?.user) {
                    dispatch(setUserData(data.user));
                }
            } catch (error) {
                console.error('Failed to restore current user:', error);
            }
        };
        getUser();
    }, [dispatch])

    return (
        <>
            <Home />
        </>
    )
}

export default App