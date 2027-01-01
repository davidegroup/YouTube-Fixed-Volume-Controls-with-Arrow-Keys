// ==UserScript==
// @name         YouTube 固定上下鍵調整音量
// @namespace    https://github.com/davidegroup
// @version      1.3
// @description  Control YouTube volume with the Up and Down arrow keys while preserving the native volume percentage indicator.
// @author       ChatGPT
// @license      MIT
// @match        https://www.youtube.com/*
// @match        https://youtube.com/*
// @match        https://m.youtube.com/*
// @grant        GM_registerMenuCommand
// @run-at       document-start
// ==/UserScript==

(function () {
    'use strict';

    // 標記由腳本轉送的鍵盤事件，避免重複攔截
    const forwardedEvents = new WeakSet();

    // 判斷是否正在輸入文字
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

    // 取得 YouTube 播放器
    function getPlayer() {
        return document.getElementById('movie_player');
    }

    // 將方向鍵交給 YouTube 原生播放器處理
    function handleKeydown(e) {

        // 已轉送的事件直接放行
        if (forwardedEvents.has(e)) return;

        // 只處理上下鍵
        if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;

        // 不干擾組合鍵
        if (e.ctrlKey || e.altKey || e.metaKey || e.shiftKey) return;

        // 不干擾文字輸入
        if (isTyping(e.target)) return;

        const player = getPlayer();
        if (!player) return;

        // 阻止原始事件繼續執行
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();

        // 將焦點移至 YouTube 播放器
        if (typeof player.focus === 'function') {
            player.focus({ preventScroll: true });
        }

        // 建立新的原生方向鍵事件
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

        // 標記事件，避免被本腳本再次攔截
        forwardedEvents.add(newEvent);

        // 交由 YouTube 原生播放器處理
        player.dispatchEvent(newEvent);
    }

    // 使用捕獲階段攔截
    window.addEventListener(
        'keydown',
        handleKeydown,
        true
    );

    // Tampermonkey 選單
    GM_registerMenuCommand(
        '🔊 YouTube 音量控制：腳本運作中',
        function () {
            alert(
                'YouTube 固定上下鍵調整音量 v1.3\n\n' +
                '腳本已載入！\n\n' +
                '↑ 上鍵：增加音量 5%\n' +
                '↓ 下鍵：降低音量 5%\n\n' +
                '使用 YouTube 原生鍵盤事件處理音量。\n'+
                '想要捲動頁面請使用 PgUp / PgDn。'
            );
        }
    );

})();
