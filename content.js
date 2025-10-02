// Simple content script that just stores theme preference and updates browser UI
(function() {
    'use strict';
    
    let currentTheme = 'system';
    
    // Initialize
    init();
    
    function init() {
        const domain = window.location.hostname;
        
        // Load saved theme for this domain
        chrome.storage.local.get(domain).then(result => {
            const savedTheme = result[domain] || 'system';
            currentTheme = savedTheme;
            updateBrowserUI(savedTheme);
        }).catch(error => {
            console.error('Theme Override: Error loading settings:', error);
        });
        
        // Listen for theme changes from popup
        chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
            if (message.action === 'setTheme') {
                currentTheme = message.theme;
                updateBrowserUI(message.theme);
                sendResponse({ success: true });
            }
        });
    }
    
    function updateBrowserUI(theme) {
        // Only update browser UI elements, not website content
        updateMetaThemeColor(theme);
        updatePreferredColorScheme(theme);
        
        // Set a data attribute to indicate our preference (for debugging)
        document.documentElement.setAttribute('data-theme-preference', theme);
    }
    
    function updatePreferredColorScheme(theme) {
        try {
            if (theme === 'dark') {
                document.documentElement.style.colorScheme = 'dark';
            } else if (theme === 'light') {
                document.documentElement.style.colorScheme = 'light';
            } else {
                // System default
                document.documentElement.style.removeProperty('color-scheme');
            }
        } catch (_) {}
    }

    function updateMetaThemeColor(theme) {
        let themeColorMeta = document.querySelector('meta[name="theme-color"]');
        if (!themeColorMeta) {
            themeColorMeta = document.createElement('meta');
            themeColorMeta.setAttribute('name', 'theme-color');
            document.head && document.head.appendChild(themeColorMeta);
        }
        if (themeColorMeta) {
            const originalColor = themeColorMeta.getAttribute('data-original-content') || themeColorMeta.content;
            
            if (!themeColorMeta.hasAttribute('data-original-content')) {
                themeColorMeta.setAttribute('data-original-content', originalColor);
            }
            
            // Only change browser chrome color, not website appearance
            if (theme === 'dark') {
                themeColorMeta.content = '#1a1a1a';
            } else if (theme === 'light') {
                themeColorMeta.content = '#ffffff';
            } else {
                themeColorMeta.content = originalColor;
            }
        }
    }
    
    // Simple API for debugging
    if (typeof window !== 'undefined') {
        window.themeOverride = {
            getCurrentTheme: () => currentTheme,
            reset: () => {
                currentTheme = 'system';
                updateBrowserUI('system');
            }
        };
    }
})();
