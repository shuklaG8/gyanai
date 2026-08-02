import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X, Crown } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { createOrder, verifyPayment } from '../features/createOrder';
import { setUserData } from '../redux/userSlice';
import getCurrentUser from '../features/getCurrentUser';

const BillingDrawer = ({ open, onClose }) => {
    const dispatch = useDispatch();
    const { userData } = useSelector((state) => state.user);

    const refreshUser = async () => {
        const currentUser = await getCurrentUser();
        if (currentUser?.user) {
            dispatch(setUserData(currentUser.user));
        }
    };

    const handleUpgrade = async (plan) => {
        try {
            const data = await createOrder(plan);
            const selectedPlan = data?.plan || { name: plan };
            const options = {
                key: import.meta.env.VITE_RAZORPAY_KEY_ID,
                amount: data?.amount,
                currency: data?.currency,
                name: 'GyanAI',
                description: `${selectedPlan.name} Plan`,
                order_id: data?.orderId,
                handler: async function (response) {
                    try {
                        const paymentData = await verifyPayment(response);
                        console.log('Payment verified:', paymentData);
                        await refreshUser();
                    } catch (error) {
                        console.error('Error verifying payment:', error);
                    }
                },
                theme: {
                    color: '#4F46E5',
                },
            };

            const rzp = new window.Razorpay(options);
            rzp.open();
        } catch (error) {
            console.error('Error upgrading plan:', error);
        }
    };

    return (
        <AnimatePresence>
            {open && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.5 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black z-50"
                    />
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ duration: 0.25 }}
                        className="fixed top-0 right-0 z-50 h-screen w-[380px] bg-[#0f1117] border-l border-white/10 shadow-2xl flex flex-col"
                    >
                        <div className="flex items-center justify-between p-5 border-b border-white/10">
                            <div>
                                <h2 className="text-white text-lg font-semibold">Billing</h2>
                                <p className="text-slate-400 text-sm">Plans & Credits</p>
                            </div>
                            <button
                                onClick={onClose}
                                className="w-9 h-9 rounded-lg bg-white/5 hover:bg-indigo-500 flex items-center justify-center cursor-pointer transition hover:scale-95 active:scale-95 duration-200 hover:rotate-90 active:rotate-90"
                            >
                                <X size={18} className="text-slate-300" />
                            </button>
                        </div>

                        <div className="p-5">
                            <div className="rounded-xl bg-white/[0.04] border border-white/10 p-4">
                                <div className="flex justify-between items-center">
                                    <div>
                                        <p className="text-slate-400 text-sm">Current Plan</p>
                                        <h3 className="text-white text-xl font-bold">
                                            {userData?.plan || 'Free Plan'}
                                        </h3>
                                    </div>
                                    <Crown className="text-yellow-400" />
                                </div>

                                <div className="mt-4">
                                    <div className="flex justify-between text-xs text-slate-400 mb-2">
                                        <span>Credits</span>
                                        <span>{userData?.credits || 0}/{userData?.totalCredits || 100}</span>
                                    </div>
                                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-indigo-500 transition-all duration-500"
                                            style={{
                                                width: `${((userData?.credits || 0) / (userData?.totalCredits || 1)) * 100}%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="px-5 flex-1 overflow-auto space-y-4">
                            <div className="rounded-xl border border-white/10 p-4">
                                <h3 className="text-white font-semibold">Starter</h3>
                                <p className="text-indigo-400 text-2xl font-bold mt-2">₹199</p>
                                <p className="text-slate-400 text-sm mt-1">500 Credits</p>
                                <button
                                    className="mt-4 w-full rounded-lg bg-indigo-600 hover:bg-indigo-700 py-2 text-white cursor-pointer"
                                    onClick={() => handleUpgrade('starter')}
                                >
                                    Upgrade
                                </button>
                            </div>
                            <div className="px-5 flex-1 overflow-auto space-y-4">
                                <div className="rounded-xl border border-white/10 p-4">
                                    <h3 className="text-white font-semibold">Pro</h3>
                                    <p className="text-indigo-400 text-2xl font-bold mt-2">₹499</p>
                                    <p className="text-slate-400 text-sm mt-1">1000 Credits</p>
                                    <button
                                        className="mt-4 w-full rounded-lg bg-indigo-600 hover:bg-indigo-700 py-2 text-white cursor-pointer"
                                        onClick={() => handleUpgrade('pro')}
                                    >
                                        Upgrade
                                    </button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default BillingDrawer;
