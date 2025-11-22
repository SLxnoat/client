import React, { createContext, useContext } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const ToastContext = createContext();

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('useToast must be used within ToastProvider');
    }
    return context;
};

export const ToastProvider = ({ children }) => {
    // Default options for toasts
    const defaultOptions = {
        position: "top-right",
        autoClose: 4000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        theme: "light",
    };

    const showToast = (message, severity = 'info') => {
        // Map severity to toast method
        const toastMethod = toast[severity] || toast.info;

        // Custom styles based on severity
        const style = {
            success: { borderLeft: '4px solid #10b981' },
            error: { borderLeft: '4px solid #ef4444' },
            warning: { borderLeft: '4px solid #f59e0b' },
            info: { borderLeft: '4px solid #3b82f6' }
        };

        toastMethod(message, {
            ...defaultOptions,
            style: style[severity] || style.info
        });
    };

    return (
        <ToastContext.Provider value={{ showToast }}>
            {children}
            <ToastContainer />
        </ToastContext.Provider>
    );
};

export default ToastContext;
