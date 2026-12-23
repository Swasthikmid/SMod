(() => {
    const getVM = () => {
        if (window.vm) return window.vm;
        const root = document.getElementById('app');
        const key = root && Object.keys(root).find(k => k.startsWith('__react'));
        for (let f = root?.[key]; f; f = f.child) {
            const vm = f.memoizedProps?.store?.getState()?.scratchGui?.vm;
            if (vm) return (window.vm = vm);
        }
    };

    const SHIM = `self.Scratch=self.Scratch||{};Scratch.extensions=Scratch.extensions||{};Scratch.Cast={toString:v=>String(v??''),toNumber:v=>Number(v)||0,toBoolean:v=>Boolean(v&&v!=='false'&&v!=='0'),compare:(a,b)=>a===b?0:a<b?-1:1};Scratch.translate=Object.assign(s=>s,{setup:()=>{}});`;

    const loadCode = async (code, unsandboxed) => {
        const vm = getVM();
        if (!vm) throw new Error('Scratch VM not found.');

        if (!unsandboxed) {
            const blob = new Blob([
                `self.window=self;${SHIM}Scratch.extensions.unsandboxed=false;\n${code}`
            ], { type: 'application/javascript' });
            try {
                return await vm.extensionManager.loadExtensionURL(URL.createObjectURL(blob));
            } finally {
                // Keep the object URL alive for extensions that load additional resources.
                // It is revoked when the page is refreshed.
            }
        }

        window.Scratch = Object.assign(window.Scratch || {}, {
            vm,
            renderer: vm.runtime.renderer,
            BlockType: {
                COMMAND: 'command', REPORTER: 'reporter', BOOLEAN: 'Boolean',
                HAT: 'hat', LOOP: 'loop', CONDITIONAL: 'conditional',
                EVENT: 'event', BUTTON: 'button', LABEL: 'label'
            },
            ArgumentType: {
                STRING: 'string', NUMBER: 'number', BOOLEAN: 'Boolean',
                ANGLE: 'angle', COLOR: 'color', MATRIX: 'matrix',
                NOTE: 'note', IMAGE: 'image'
            },
            TargetType: { SPRITE: 'sprite', STAGE: 'stage' }
        });

        new Function(SHIM)();
        window.Scratch.extensions.unsandboxed = true;
        window.Scratch.extensions.register = ext => {
            const info = ext.getInfo();
            vm.runtime[`ext_${info.id}`] = ext;
            vm.runtime._registerExtensionPrimitives(info);
            vm.extensionManager._loadedExtensions.set(info.id, `unsandboxed_${info.id}`);
        };

        document.body.appendChild(Object.assign(document.createElement('script'), {
            textContent: code
        }));
    };

    const openModal = () => {
        if (document.getElementById('smod-ext-m')) return;

        const accent = '#4c97ff';
        const overlay = Object.assign(document.createElement('div'), { id: 'smod-ext-m' });
        Object.assign(overlay.style, {
            position: 'fixed', inset: '0', background: 'rgba(0,0,0,.55)',
            display: 'grid', placeItems: 'center', zIndex: '10000',
            padding: '16px', boxSizing: 'border-box',
            fontFamily: '"Helvetica Neue", Helvetica, Arial, sans-serif'
        });

        overlay.innerHTML = `
            <style>
                #smod-ext-m * { box-sizing: border-box; }
                #smod-ext-m .smod-dialog {
                    width: 460px; max-width: 94vw; max-height: 90vh; overflow: auto;
                    background: #fff; color: #575e75; border: 1px solid #e5e5e5;
                    border-radius: 12px; box-shadow: 0 8px 28px rgba(0,0,0,.22);
                }
                #smod-ext-m .smod-header {
                    min-height: 52px; padding: 12px 16px; background: #4c97ff;
                    color: #fff; display: flex; align-items: center;
                    justify-content: space-between; font-size: 16px; font-weight: 700;
                }
                #smod-ext-m .smod-close {
                    border: 0; background: rgba(255,255,255,.18); color: #fff;
                    border-radius: 8px; width: 30px; height: 30px;
                    font-size: 18px; cursor: pointer;
                }
                #smod-ext-m .smod-body { padding: 18px; display: grid; gap: 12px; }
                #smod-ext-m .smod-label { font-size: 12px; font-weight: 700; color: #575e75; }
                #smod-ext-m .smod-input, #smod-ext-m .smod-textarea {
                    width: 100%; border: 1px solid #d9d9d9; border-radius: 8px;
                    padding: 10px 12px; color: #575e75; background: #fff;
                    font: 13px "Helvetica Neue", Helvetica, Arial, sans-serif;
                    outline: none;
                }
                #smod-ext-m .smod-input:focus, #smod-ext-m .smod-textarea:focus {
                    border-color: #4c97ff; box-shadow: 0 0 0 2px rgba(76,151,255,.18);
                }
                #smod-ext-m .smod-textarea { resize: vertical; font-family: monospace; }
                #smod-ext-m .smod-filebox {
                    border: 1px solid #e5e5e5; border-radius: 8px; padding: 10px;
                    background: #f8f8f8; display: grid; gap: 7px;
                }
                #smod-ext-m input[type=file] { width: 100%; color: #575e75; font-size: 12px; }
                #smod-ext-m .smod-hint { font-size: 11px; color: #888; line-height: 1.4; }
                #smod-ext-m .smod-check { display: flex; align-items: center; gap: 8px; font-size: 12px; }
                #smod-ext-m .smod-check input { accent-color: #4c97ff; }
                #smod-ext-m .smod-load {
                    border: 0; border-radius: 24px; padding: 11px 18px;
                    background: #4c97ff; color: #fff; font-size: 13px;
                    font-weight: 700; cursor: pointer; box-shadow: 0 2px 0 #3373cc;
                }
                #smod-ext-m .smod-load:hover { background: #4389e8; }
                #smod-ext-m .smod-load:active { transform: translateY(1px); box-shadow: 0 1px 0 #3373cc; }
                #smod-ext-m .smod-footer { padding: 0 18px 18px; }
            </style>
            <section class="smod-dialog" role="dialog" aria-modal="true" aria-labelledby="smod-title">
                <header class="smod-header">
                    <span id="smod-title">Add a Custom Extension</span>
                    <button class="smod-close" id="smod-x" type="button" aria-label="Close">×</button>
                </header>
                <div class="smod-body">
                    <label class="smod-label" for="smod-u">Extension URL</label>
                    <input class="smod-input" id="smod-u" placeholder="https://example.com/extension.js">

                    <label class="smod-label" for="smod-t">Or paste JavaScript code</label>
                    <textarea class="smod-textarea" id="smod-t" rows="4" placeholder="Paste your extension code here..."></textarea>

                    <div class="smod-filebox">
                        <label class="smod-label" for="smod-f">Choose a JavaScript file</label>
                        <input id="smod-f" type="file" accept=".js,application/javascript,text/javascript">
                        <span class="smod-hint" id="smod-fn">No file chosen. You can also paste code or enter a URL above.</span>
                    </div>

                    <label class="smod-check">
                        <input id="smod-un" type="checkbox" checked>
                        <span>Run Unsandboxed</span>
                    </label>
                    <span class="smod-hint">Only load code from sources you trust. Unsandboxed extensions can access the editor page.</span>
                </div>
                <div class="smod-footer">
                    <button class="smod-load" id="smod-go" type="button">Load Extension</button>
                </div>
            </section>
        `;
        document.body.appendChild(overlay);

        let fileCode = '';
        const close = () => overlay.remove();
        overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
        overlay.querySelector('#smod-x').addEventListener('click', close);

        const fi = overlay.querySelector('#smod-f');
        fi.addEventListener('change', async e => {
            const file = e.target.files && e.target.files[0];
            if (!file) return;
            overlay.querySelector('#smod-fn').textContent = file.name;
            fileCode = await file.text();
        });

        overlay.querySelector('#smod-go').addEventListener('click', async () => {
            const loadButton = overlay.querySelector('#smod-go');
            try {
                const url = overlay.querySelector('#smod-u').value.trim();
                const pastedCode = overlay.querySelector('#smod-t').value.trim();
                const unsandboxed = overlay.querySelector('#smod-un').checked;
                loadButton.disabled = true;
                loadButton.textContent = 'Loading…';

                if (url) {
                    const response = await fetch(url);
                    if (!response.ok) throw new Error(`HTTP ${response.status}`);
                    await loadCode(await response.text(), unsandboxed);
                } else if (pastedCode) {
                    await loadCode(pastedCode, unsandboxed);
                } else if (fileCode) {
                    await loadCode(fileCode, unsandboxed);
                } else {
                    throw new Error('Choose a file or enter code or a URL.');
                }
                close();
            } catch (err) {
                loadButton.disabled = false;
                loadButton.textContent = 'Load Extension';
                alert('Failed to load extension: ' + err.message);
            }
        });
    };

    const injectUI = () => {
        const menu = document.querySelector('[class*="menu-bar_main-menu_"]');
        if (menu) {
            const ex = [...menu.children].find(el => /extension/i.test(el.textContent));
            if (ex && !ex.dataset.smod) {
                ex.dataset.smod = '1';
                ex.addEventListener('click', e => {
                    e.preventDefault();
                    e.stopImmediatePropagation();
                    openModal();
                }, true);
            } else if (!ex && !document.getElementById('smod-ext-b')) {
                const b = Object.assign(document.createElement('div'), {
                    id: 'smod-ext-b',
                    className: menu.querySelector('[class*="menu-bar_menu-bar-item_"]')?.className || '',
                    innerHTML: '<span>Add Extension</span>'
                });
                b.style.cursor = 'pointer';
                b.addEventListener('click', openModal);
                menu.appendChild(b);
            }
        }

        const grid = document.querySelector('[class*="library_library-scroll-grid_"]');
        if (grid && !document.getElementById('smod-lib-card')) {
            const sample = grid.querySelector('[class*="library-item_library-item_"]');
            if (sample) {
                const card = sample.cloneNode(true);
                card.id = 'smod-lib-card';
                const t = card.querySelector('[class*="library-item_library-item-name_"]');
                const d = card.querySelector('[class*="library-item_library-item-description_"]');
                const img = card.querySelector('img');
                if (t) t.textContent = 'Custom Extension';
                if (d) d.textContent = 'Load a custom JavaScript extension from URL, file, or code.';
                if (img) img.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(
                    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 180"><rect width="300" height="180" rx="12" fill="#4c97ff"/><text x="150" y="108" font-size="64" font-family="sans-serif" font-weight="bold" fill="#fff" text-anchor="middle">&lt;/&gt;</text></svg>'
                );
                card.addEventListener('click', e => {
                    e.stopImmediatePropagation();
                    document.querySelector('[class*="modal_back-button_"],[class*="close-button_close-button_"]')?.click();
                    openModal();
                }, true);
                grid.prepend(card);
            }
        }
    };

    new MutationObserver(injectUI).observe(document.body, { childList: true, subtree: true });
    injectUI();
})();
