// ==UserScript==
// @name         YouTube Fixed Volume Controls with Arrow Keys
// @namespace    https://github.com/davidegroup
// @version      1.7
// @description  固定上下鍵調整 YouTube 音量 / Fixed Up and Down Arrow Keys for YouTube Volume Control
// @author       ChatGPT
// @license      MIT
// @homepageURL  https://github.com/davidegroup/YouTube-Fixed-Volume-Controls-with-Arrow-Keys
// @supportURL   https://github.com/davidegroup/YouTube-Fixed-Volume-Controls-with-Arrow-Keys/issues
// @match        https://www.youtube.com/*
// @match        https://youtube.com/*
// @match        https://m.youtube.com/*
// @grant        GM_registerMenuCommand
// @run-at       document-start
// ==/UserScript==

(function () {
    'use strict';

    // ==========================================
    // 鍵盤控制 / Keyboard Controls
    // ==========================================

    // 標記由腳本轉送的鍵盤事件，避免重複攔截
    // Mark forwarded keyboard events to prevent duplicate interception
    const forwardedEvents = new WeakSet();

    // 判斷是否正在輸入文字 / Check whether user is typing
    function isTyping(target) {
        if (!target) return false;

        const element = target.nodeType === 1
            ? target
            : target.parentElement;

        if (!element) return false;

        return !!element.closest(
            'input, textarea, select, ' +
            '[contenteditable="true"], ' +
            '[contenteditable=""], ' +
            '[role="textbox"]'
        );
    }

    // 取得 YouTube 播放器 / Get YouTube player
    function getPlayer() {
        return document.getElementById('movie_player');
    }

    // 處理鍵盤事件 / Handle keyboard events
    function handleKeydown(e) {

        // 已轉送的事件直接放行
        // Allow forwarded events
        if (forwardedEvents.has(e)) return;

        // 只處理上下鍵 / Only handle Up and Down arrows
        if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;

        // 不干擾組合鍵 / Ignore modifier keys
        if (e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;

        // 不干擾文字輸入 / Do not interfere with text input
        if (isTyping(e.target)) return;

        const player = getPlayer();
        if (!player) return;

        // 阻止原始事件繼續執行
        // Prevent the original event from propagating
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();

        // 將焦點移至 YouTube 播放器
        // Move focus to the YouTube player
        if (typeof player.focus === 'function') {
            player.focus({ preventScroll: true });
        }

        // 建立新的原生方向鍵事件
        // Create a new native arrow key event
        const keyCode = e.key === 'ArrowUp' ? 38 : 40;

        const newEvent = new KeyboardEvent('keydown', {
            key: e.key,
            code: e.key,
            keyCode: keyCode,
            which: keyCode,
            bubbles: true,
            cancelable: true,
            composed: true,
            repeat: e.repeat
        });

        // 標記事件，避免再次攔截
        // Mark event to prevent re-interception
        forwardedEvents.add(newEvent);

        // 交由 YouTube 原生播放器處理
        // Let YouTube's native player handle the event
        player.dispatchEvent(newEvent);
    }

    // 使用捕獲階段攔截
    // Intercept during the capture phase
    window.addEventListener(
        'keydown',
        handleKeydown,
        true
    );

    // ==========================================
    // 腳本說明 / Script Information
    // ==========================================

    function openHelpWindow() {

        // 使用單一原生 alert 顯示雙語說明
        // Display bilingual information in one native alert

        alert(
            'YouTube Fixed Volume Controls with Arrow Keys\n' +
            'Version 1.7\n\n' +

            'Keyboard Shortcuts:\n' +
            '↑ Up Arrow: Increase volume by 5%\n' +
            '↓ Down Arrow: Decrease volume by 5%\n\n' +
            'Use PgUp / PgDn to scroll the page.\n\n' +

            '================================\n\n' +

            '鍵盤操作：\n' +
            '↑ 上方向鍵：增加音量 5%\n' +
            '↓ 下方向鍵：降低音量 5%\n\n' +
            '使用 PgUp / PgDn 捲動頁面。'
        );
    }

    // ==========================================
    // Tampermonkey 選單 / Tampermonkey Menu
    // ==========================================

    // 主選單只保留一個項目
    // Keep only one item in the main menu
    GM_registerMenuCommand(
        'ℹ️ 腳本說明 / Script Information',
        openHelpWindow
    );

})();
