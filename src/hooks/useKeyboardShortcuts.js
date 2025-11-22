import React, { useEffect } from 'react';

/**
 * Custom hook to handle keyboard shortcuts
 * @param {Object} shortcuts - Map of keys to handler functions
 */
const useKeyboardShortcuts = (shortcuts) => {
    useEffect(() => {
        const handleKeyDown = (event) => {
            const { key, ctrlKey, metaKey, shiftKey, altKey } = event;

            // Iterate over shortcuts to find a match
            Object.keys(shortcuts).forEach((shortcutKey) => {
                const handler = shortcuts[shortcutKey];

                // Check for modifier keys if specified in shortcut string (e.g., 'Ctrl+S')
                // This is a simplified implementation

                if (key.toLowerCase() === shortcutKey.toLowerCase()) {
                    handler(event);
                }
            });
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [shortcuts]);
};

export default useKeyboardShortcuts;
