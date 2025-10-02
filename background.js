// Background service worker for Theme Override extension

const attachedTabs = new Set();

chrome.runtime.onInstalled.addListener((details) => {
    if (details.reason === 'install') {
        console.log('Theme Override extension installed');
        resetBrowserTheme();
    }
});

function supportsBrowserThemeApi() {
    return !!(chrome.theme && (chrome.theme.update || chrome.theme.reset));
}

// Function to apply browser chrome theme (Firefox only; Chrome lacks this API)
function applyBrowserTheme(theme) {
    console.log('Applying browser theme:', theme);

    if (!supportsBrowserThemeApi()) {
        // Not supported on Chrome; silently ignore
        return;
    }

    if (theme === 'system') {
        resetBrowserTheme();
        return;
    }

    const themeConfig = {
        colors: theme === 'dark' ? {
            toolbar: '#1a1a1a',
            toolbar_text: '#ffffff',
            frame: '#0d1117',
            tab_text: '#ffffff',
            tab_background_text: '#8b949e',
            bookmark_text: '#ffffff',
            ntp_background: '#0d1117',
            ntp_text: '#ffffff'
        } : {
            toolbar: '#ffffff',
            toolbar_text: '#000000',
            frame: '#f6f8fa',
            tab_text: '#000000',
            tab_background_text: '#656d76',
            bookmark_text: '#000000',
            ntp_background: '#ffffff',
            ntp_text: '#000000'
        }
    };

    try {
        chrome.theme.update && chrome.theme.update(themeConfig);
        console.log('Browser theme updated successfully');
    } catch (error) {
        console.error('Failed to update browser theme:', error);
    }
}

// Function to reset browser theme to system default
function resetBrowserTheme() {
    try {
        chrome.theme && chrome.theme.reset && chrome.theme.reset();
        console.log('Browser theme reset to system default');
    } catch (error) {
        console.error('Failed to reset browser theme:', error);
    }
}

// Apply page-level prefers-color-scheme using Chrome DevTools Protocol
async function applyPageColorScheme(tabId, theme) {
    if (!tabId || !chrome.debugger) return;

    const target = { tabId };
    const protocolVersion = '1.3';

    try {
        if (theme === 'system') {
            if (attachedTabs.has(tabId)) {
                try { await chrome.debugger.detach(target); } catch (_) {}
                attachedTabs.delete(tabId);
            }
            return;
        }

        if (!attachedTabs.has(tabId)) {
            await chrome.debugger.attach(target, protocolVersion);
            attachedTabs.add(tabId);
        }

        const value = theme === 'dark' ? 'dark' : 'light';
        await chrome.debugger.sendCommand(target, 'Emulation.setEmulatedMedia', {
            features: [{ name: 'prefers-color-scheme', value }]
        });
        console.log('Applied page color-scheme via DevTools:', value);
    } catch (error) {
        console.error('Failed to apply page color-scheme:', error);
    }
}

// Clean up if the tab is closed or debugger is detached elsewhere
chrome.tabs.onRemoved.addListener((tabId) => {
    if (attachedTabs.has(tabId)) {
        attachedTabs.delete(tabId);
    }
});

chrome.debugger.onDetach.addListener((source, reason) => {
    if (source.tabId && attachedTabs.has(source.tabId)) {
        attachedTabs.delete(source.tabId);
    }
});

// Handle messages from popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'setBrowserTheme') {
        applyBrowserTheme(message.theme);

        // Additionally, try to emulate prefers-color-scheme for the active tab (Chrome)
        if (message.tabId) {
            applyPageColorScheme(message.tabId, message.theme);
        }

        sendResponse({ success: true });
    }
    return true;
});

// Re-apply per-domain preference when a tab navigates
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
    try {
        if (changeInfo.status === 'complete' && tab && tab.url) {
            let theme = 'system';
            try {
                const domain = new URL(tab.url).hostname;
                const result = await chrome.storage.local.get(domain);
                theme = result[domain] || 'system';
            } catch (_) {}
            await applyPageColorScheme(tabId, theme);
        }
    } catch (error) {
        console.warn('onUpdated handling failed:', error);
    }
});
