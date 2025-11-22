import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Configure default options
const defaultOptions = {
    position: "top-right",
    autoClose: 4000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    progress: undefined,
    theme: "light",
};

export const showToast = {
    success: (message) => {
        toast.success(message, {
            ...defaultOptions,
            style: { borderLeft: '4px solid #10b981' }
        });
    },
    error: (message) => {
        toast.error(message, {
            ...defaultOptions,
            style: { borderLeft: '4px solid #ef4444' }
        });
    },
    info: (message) => {
        toast.info(message, {
            ...defaultOptions,
            style: { borderLeft: '4px solid #3b82f6' }
        });
    },
    warning: (message) => {
        toast.warning(message, {
            ...defaultOptions,
            style: { borderLeft: '4px solid #f59e0b' }
        });
    },
};

export const ToastConfig = {
    ...defaultOptions
};
