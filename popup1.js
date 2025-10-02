document.addEventListener('DOMContentLoaded', async () => {
    const currentModeText = document.getElementById('currentModeText');
    const currentSiteEl = document.getElementById('currentSite');
    const themeRadios = document.querySelectorAll('input[name="theme"]');

    let currentTab = null;
    let currentDomain = null;

    // Get current tab
    try {
        const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
        currentTab = tabs[0];
        if (currentTab?.url) {
            currentDomain = new URL(currentTab.url).hostname;
            currentSiteEl.textContent = currentDomain;
        }
    } catch (error) {
        currentSiteEl.textContent = 'Unable to detect site';
    }

    // Load settings
    await loadSettings();

    // Radio button listeners with enhanced animations
    themeRadios.forEach((radio, index) => {
        const label = radio.nextElementSibling;

        radio.addEventListener('change', async (e) => {
            if (e.target.checked) {
                // Immediate visual feedback
                label.style.transform = 'translateY(-4px) scale(1.05)';

                // Create ripple effect
                createRippleEffect(label);

                // Animate other options out
                animateOtherOptions(index);

                await setTheme(e.target.value);
            }
        });

        // Enhanced hover effects
        label.addEventListener('mouseenter', () => {
            if (!radio.checked) {
                label.style.transform = 'translateY(-8px) scale(1.08)';
                createFloatingParticles(label);
            }
        });

        label.addEventListener('mouseleave', () => {
            if (!radio.checked) {
                label.style.transform = 'translateY(0) scale(1)';
            }
        });
    });

    function createRippleEffect(element) {
        const ripple = document.createElement('div');
        ripple.style.cssText = `
            position: absolute;
            border-radius: 50%;
            background: radial-gradient(circle, rgba(255,255,255,0.8) 0%, transparent 70%);
            transform: translate(-50%, -50%);
            pointer-events: none;
            animation: rippleExpand 0.8s cubic-bezier(0.4, 0, 0.2, 1);
            top: 50%;
            left: 50%;
            width: 10px;
            height: 10px;
            z-index: 10;
        `;

        element.appendChild(ripple);

        setTimeout(() => {
            ripple.remove();
        }, 800);
    }

    function animateOtherOptions(selectedIndex) {
        themeRadios.forEach((radio, index) => {
            if (index !== selectedIndex) {
                const label = radio.nextElementSibling;
                label.style.transform = 'translateY(2px) scale(0.95)';
                label.style.opacity = '0.7';

                setTimeout(() => {
                    label.style.transform = 'translateY(0) scale(1)';
                    label.style.opacity = '1';
                }, 300);
            }
        });
    }

    function createFloatingParticles(element) {
        for (let i = 0; i < 3; i++) {
            setTimeout(() => {
                const particle = document.createElement('div');
                particle.style.cssText = `
                    position: absolute;
                    width: 4px;
                    height: 4px;
                    background: rgba(255,255,255,0.6);
                    border-radius: 50%;
                    pointer-events: none;
                    animation: floatUp 2s ease-out forwards;
                    top: ${Math.random() * 80 + 10}%;
                    left: ${Math.random() * 80 + 10}%;
                    z-index: 5;
                `;

                element.appendChild(particle);

                setTimeout(() => {
                    particle.remove();
                }, 2000);
            }, i * 200);
        }
    }

    async function getCurrentTheme() {
        if (!currentDomain) return 'system';
        try {
            const result = await chrome.storage.local.get(currentDomain);
            return result[currentDomain] || 'system';
        } catch {
            return 'system';
        }
    }

    async function loadSettings() {
        const theme = await getCurrentTheme();
        updateUI(theme);
    }

    async function setTheme(theme) {
        try {
            // Save setting for this domain
            if (currentDomain) {
                await chrome.storage.local.set({ [currentDomain]: theme });
            }

            // Apply browser/page theme immediately via background script
            try {
                await chrome.runtime.sendMessage({
                    action: 'setBrowserTheme',
                    theme: theme,
                    tabId: currentTab?.id
                });
                console.log('Browser theme applied:', theme);
            } catch (error) {
                console.error('Failed to apply browser theme:', error);
            }

            // Also send to content script for website-specific handling
            if (currentTab) {
                try {
                    await chrome.tabs.sendMessage(currentTab.id, {
                        action: 'setTheme',
                        theme: theme
                    });
                } catch {
                    // Inject content script if needed
                    try {
                        await chrome.scripting.executeScript({
                            target: { tabId: currentTab.id },
                            files: ['content.js']
                        });
                    } catch (e) {
                        console.log('Theme saved for next reload');
                    }
                }
            }

            updateUI(theme);

            // Enhanced visual feedback
            document.body.style.transform = 'scale(0.98)';
            document.body.style.filter = 'brightness(1.1)';

            // Create success wave effect
            createSuccessWave();

            setTimeout(() => {
                document.body.style.transform = 'scale(1)';
                document.body.style.filter = 'brightness(1)';
            }, 200);

        } catch (error) {
            console.error('Error setting theme:', error);
        }
    }

    function applyPopupThemeClass(theme) {
        const body = document.body;
        body.classList.remove('theme-light', 'theme-dark', 'theme-system');
        const className = theme === 'dark' ? 'theme-dark' : theme === 'light' ? 'theme-light' : 'theme-system';
        body.classList.add(className);
    }

    function updateUI(theme) {
        // Animate text change
        currentModeText.style.transform = 'scale(0.9)';
        currentModeText.style.opacity = '0.7';

        setTimeout(() => {
            switch (theme) {
                case 'light':
                    currentModeText.textContent = '☀️ Light Theme Active';
                    break;
                case 'dark':
                    currentModeText.textContent = '🌙 Dark Theme Active';
                    break;
                default:
                    currentModeText.textContent = '🖥️ System Default';
                    theme = 'system';
            }

            currentModeText.style.transform = 'scale(1)';
            currentModeText.style.opacity = '1';
        }, 150);

        const radioToCheck = document.getElementById(theme);
        if (radioToCheck) {
            radioToCheck.checked = true;

            // Animate the selected option
            setTimeout(() => {
                const label = radioToCheck.nextElementSibling;
                label.style.animation = 'none';
                label.offsetHeight; // Trigger reflow
                label.style.animation = 'iconBounce 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55)';
            }, 100);
        }

        // Apply theme class on popup
        applyPopupThemeClass(theme);
    }

    function createSuccessWave() {
        const wave = document.createElement('div');
        wave.style.cssText = `
            position: absolute;
            top: 50%;
            left: 50%;
            width: 0;
            height: 0;
            border: 2px solid rgba(255,255,255,0.6);
            border-radius: 50%;
            transform: translate(-50%, -50%);
            pointer-events: none;
            animation: waveExpand 1s ease-out forwards;
            z-index: 1000;
        `;

        document.body.appendChild(wave);

        setTimeout(() => {
            wave.remove();
        }, 1000);
    }

    // Add transitions and initialize animations
    document.body.classList.add('theme-transition');

    // Add click interaction to site URL for fun
    currentSiteEl.addEventListener('click', () => {
        currentSiteEl.style.transform = 'scale(0.95)';
        currentSiteEl.style.filter = 'brightness(1.2)';

        setTimeout(() => {
            currentSiteEl.style.transform = 'scale(1)';
            currentSiteEl.style.filter = 'brightness(1)';
        }, 150);

        // Create a small celebratory effect
        for (let i = 0; i < 5; i++) {
            setTimeout(() => {
                createMiniSparkle(currentSiteEl);
            }, i * 100);
        }
    });

    function createMiniSparkle(element) {
        const sparkle = document.createElement('div');
        sparkle.style.cssText = `
            position: absolute;
            width: 3px;
            height: 3px;
            background: rgba(255,255,255,0.9);
            border-radius: 50%;
            pointer-events: none;
            animation: sparkleFloat 1s ease-out forwards;
            top: ${Math.random() * 100}%;
            left: ${Math.random() * 100}%;
            z-index: 10;
        `;

        element.appendChild(sparkle);

        setTimeout(() => {
            sparkle.remove();
        }, 1000);
    }

    // Initialize loading animation
    setTimeout(() => {
        currentSiteEl.classList.remove('loading');
        currentSiteEl.style.animation = 'fadeInDown 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94) both';
    }, 500);
});

