// ==UserScript==
// @name         BlockX
// @namespace    https://raw.githubusercontent.com/jayden-sudo/blockX/main/script.user.js
// @version      0.1.0
// @description  One-click block spam/bot accounts on X.com
// @description:ja  X.comのスパム・ボットアカウントをワンクリックでブロック
// @description:zh-CN 一键屏蔽 X.com 上的垃圾信息/机器人账号
// @description:zh-TW 一鍵封鎖 X.com 上的垃圾訊息/機器人帳號
// @author       https://github.com/jayden-sudo/blockX/
// @match        https://x.com/*
// @icon         https://www.google.com/s2/favicons?sz=64&domain=x.com
// @grant        none
// @run-at       document-idle


// ==/UserScript==

(function () {
    'use strict';

    // ─── Constants ────────────────────────────────────────────────────────────

    const PROCESSED_ATTR = 'data-blockx-processed';
    const REACT_ROOT_ID = 'react-root';
    const STATUS_PAGE_RE = /^\/[^/]+\/status\/\d+/;
    const ARTICLE_SELECTOR = 'article[data-testid="tweet"]';
    const CARET_SELECTOR = '[data-testid="caret"]';
    const DROPDOWN_SELECTOR = '[data-testid="Dropdown"]';
    const BLOCK_ITEM_SELECTOR = '[data-testid="block"]';
    const CONFIRM_BTN_SELECTOR = '[data-testid="confirmationSheetConfirm"]';
    const WAIT_TIMEOUT_MS = 4000;
    const LOG_PREFIX = '[BlockX]';

    // ─── Logging helpers ──────────────────────────────────────────────────────

    const log = {
        info: (...a) => console.log(LOG_PREFIX, ...a),
        warn: (...a) => console.warn(LOG_PREFIX, ...a),
        error: (...a) => console.error(LOG_PREFIX, ...a),
    };

    // ─── Check if the current URL is a status page ────────────────────────────

    function isStatusPage() {
        return STATUS_PAGE_RE.test(location.pathname);
    }

    // ─── Utility: simulate a human-like click near the center of an element ───

    function simulateClick(element) {
        try {
            const rect = element.getBoundingClientRect();
            const cx = rect.left + rect.width / 2;
            const cy = rect.top + rect.height / 2;
            // Random jitter within ±25% of element dimensions to appear human
            const jx = (Math.random() - 0.5) * rect.width * 0.25;
            const jy = (Math.random() - 0.5) * rect.height * 0.25;
            const x = cx + jx;
            const y = cy + jy;

            const opts = {
                bubbles: true,
                cancelable: true,
                clientX: x,
                clientY: y,
                screenX: x,
                screenY: y,
            };

            element.dispatchEvent(new MouseEvent('mouseover', opts));
            element.dispatchEvent(new MouseEvent('mousedown', opts));
            element.dispatchEvent(new MouseEvent('mouseup', opts));
            element.dispatchEvent(new MouseEvent('click', opts));
            log.info('click dispatched', element.dataset.testid ?? element.tagName);
        } catch (err) {
            log.error('simulateClick failed:', err.message);
        }
    }

    // ─── Utility: wait for a selector to appear inside a root element ─────────
    // Uses MutationObserver for performance; resolves with the matched element.

    function waitForElement(root, selector, timeoutMs = WAIT_TIMEOUT_MS) {
        return new Promise((resolve, reject) => {
            const existing = root.querySelector(selector);
            if (existing) {
                resolve(existing);
                return;
            }

            const timer = setTimeout(() => {
                observer.disconnect();
                reject(new Error(`[BlockX] Timeout waiting for: ${selector}`));
            }, timeoutMs);

            const observer = new MutationObserver(() => {
                const el = root.querySelector(selector);
                if (el) {
                    clearTimeout(timer);
                    observer.disconnect();
                    resolve(el);
                }
            });

            observer.observe(root, { childList: true, subtree: true });
        });
    }

    // ─── Step 2-4 of block flow: handle dropdown → block item ─────────────────

    async function clickBlockInDropdown(reactRoot) {
        log.info('waiting for dropdown...');
        const dropdown = await waitForElement(reactRoot, DROPDOWN_SELECTOR);
        const blockItem = dropdown.querySelector(BLOCK_ITEM_SELECTOR);
        if (!blockItem) {
            // Dismiss the dropdown and abort
            document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
            throw new Error('block item not found in dropdown');
        }
        log.info('clicking block item');
        simulateClick(blockItem);
    }

    // ─── Step 5 of block flow: handle confirmation sheet ──────────────────────

    async function clickConfirmBlock(reactRoot) {
        log.info('waiting for confirm dialog...');
        const confirmBtn = await waitForElement(reactRoot, CONFIRM_BTN_SELECTOR);
        log.info('clicking confirm');
        simulateClick(confirmBtn);
    }

    // ─── Full block flow triggered by the one-click button ────────────────────

    async function performBlock(caretButton) {
        const reactRoot = document.getElementById('react-root');
        if (!reactRoot) {
            log.warn('#react-root not found, aborting block');
            return;
        }

        try {
            log.info('block flow started');
            // 1. Click the "More" (caret) button on the tweet
            simulateClick(caretButton);

            // 2. Wait for dropdown and click the block option
            await clickBlockInDropdown(reactRoot);

            // 3. Wait for confirmation sheet and confirm
            await clickConfirmBlock(reactRoot);
            log.info('block flow complete');
        } catch (err) {
            log.warn('block flow failed:', err.message);
        }
    }

    // ─── Build the "block" button DOM element ──────────────────────────────

    function createOneClickBlockButton(caretButton) {
        const wrapper = document.createElement('div');
        wrapper.style.cssText = 'display:inline-flex;align-items:center;flex-shrink:0;';

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = 'block';
        btn.style.cssText = [
            'font-size:12px',
            'padding:2px 10px',
            'border-radius:9999px',
            'border:1px solid rgb(207,217,222)',
            'background:transparent',
            'color:rgb(83,100,113)',
            'cursor:pointer',
            'white-space:nowrap',
            'line-height:1.5',
            'transition:background 0.15s',
        ].join(';');

        btn.addEventListener('mouseenter', () => {
            btn.style.background = 'rgba(15,20,25,0.1)';
        });
        btn.addEventListener('mouseleave', () => {
            btn.style.background = 'transparent';
        });

        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            e.preventDefault();
            performBlock(caretButton);
        });

        wrapper.appendChild(btn);
        return wrapper;
    }

    // ─── Inject the block button into a single article ────────────────────────

    function processArticle(article) {
        try {
            if (!isStatusPage()) return;
            if (article.hasAttribute(PROCESSED_ATTR)) return;

            const caretButton = article.querySelector(CARET_SELECTOR);
            if (!caretButton) return;

            // Navigate up 4 levels from the caret button as specified
            const insertTarget =
                caretButton.parentElement
                    ?.parentElement
                    ?.parentElement
                    ?.parentElement;

            if (!insertTarget) {
                log.warn('insertTarget not found for article');
                return;
            }

            // Mark before mutating to avoid re-processing on observer callbacks
            article.setAttribute(PROCESSED_ATTR, 'true');

            const blockBtn = createOneClickBlockButton(caretButton);
            insertTarget.insertBefore(blockBtn, insertTarget.firstChild);
            log.info('button injected into article');
        } catch (err) {
            log.error('processArticle failed:', err.message);
        }
    }

    // ─── Scan a subtree for tweet articles and process each ───────────────────

    function processArticlesIn(root) {
        // Check if root itself is a tweet article
        if (root.matches && root.matches(ARTICLE_SELECTOR)) {
            processArticle(root);
        }
        // Check all descendant tweet articles
        root.querySelectorAll(ARTICLE_SELECTOR).forEach(processArticle);
    }

    // ─── Observe the primaryColumn for dynamic tweet additions ─────────────────

    function observeSection(section) {
        log.info('observing section:', section.id || section.dataset.testid || section.tagName);
        // Process any tweets already present in the section
        processArticlesIn(section);

        const observer = new MutationObserver((mutations) => {
            try {
                for (const mutation of mutations) {
                    for (const node of mutation.addedNodes) {
                        if (node.nodeType !== Node.ELEMENT_NODE) continue;
                        processArticlesIn(node);
                    }
                }
            } catch (err) {
                log.error('observer callback failed:', err.message);
            }
        });

        // childList + subtree to catch deeply nested additions efficiently
        observer.observe(section, { childList: true, subtree: true });
    }

    // ─── Bootstrap: observe #react-root directly (survives SPA navigation) ────
    // #react-root is the permanent React mount point and is never removed,
    // so a single observer on it handles all page transitions automatically.

    function bootstrap() {
        try {
            const reactRoot = document.getElementById(REACT_ROOT_ID);
            if (reactRoot) {
                log.info('react-root found, starting');
                observeSection(reactRoot);
                hookNavigation(reactRoot);
                return;
            }

            log.info('react-root not ready, waiting...');
            // #react-root not yet in DOM — wait for it once
            const bodyObserver = new MutationObserver((mutations, obs) => {
                try {
                    for (const mutation of mutations) {
                        for (const node of mutation.addedNodes) {
                            if (node.nodeType !== Node.ELEMENT_NODE) continue;
                            const found =
                                node.id === REACT_ROOT_ID
                                    ? node
                                    : node.querySelector('#' + REACT_ROOT_ID);
                            if (found) {
                                obs.disconnect();
                                log.info('react-root appeared');
                                observeSection(found);
                                hookNavigation(found);
                                return;
                            }
                        }
                    }
                } catch (err) {
                    log.error('bootstrap observer failed:', err.message);
                }
            });

            bodyObserver.observe(document.body, { childList: true, subtree: true });
        } catch (err) {
            log.error('bootstrap failed:', err.message);
        }
    }

    // ─── Entry point ──────────────────────────────────────────────────────────

    // Intercept SPA navigation (pushState / replaceState + popstate) so that
    // when the user navigates to a status page, any already-rendered articles
    // that the MutationObserver may have skipped get processed immediately.
    function hookNavigation(reactRoot) {
        const onNavigate = () => {
            try {
                if (isStatusPage()) {
                    log.info('navigated to status page, scanning articles');
                    processArticlesIn(reactRoot);
                }
            } catch (err) {
                log.error('onNavigate failed:', err.message);
            }
        };

        window.addEventListener('popstate', onNavigate);

        // Patch history.pushState / replaceState (used by React Router)
        for (const method of ['pushState', 'replaceState']) {
            const original = history[method];
            history[method] = function (...args) {
                try {
                    const result = original.apply(this, args);
                    onNavigate();
                    return result;
                } catch (err) {
                    log.error(`history.${method} patch failed:`, err.message);
                    return original.apply(this, args);
                }
            };
        }
        log.info('navigation hooks installed');
    }

    log.info('script loaded');
    try {
        bootstrap();
    } catch (err) {
        log.error('startup failed:', err.message);
    }

})();