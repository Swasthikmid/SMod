(function () {
    'use strict';

    // Perms Manager is a read-only browser-permission inspector.
    // Browsers decide whether a permission can be requested or changed.
    class PermsManager {
        getInfo() {
            return {
                id: 'permsManager',
                name: 'Perms Manager',
                color1: '#4c97ff',
                color2: '#3373cc',
                color3: '#245a9b',
                blocks: [
                    {
                        opcode: 'getStatus',
                        blockType: Scratch.BlockType.REPORTER,
                        text: 'permission [PERMISSION] status',
                        arguments: {
                            PERMISSION: {
                                type: Scratch.ArgumentType.STRING,
                                menu: 'permissions',
                                defaultValue: 'geolocation'
                            }
                        }
                    },
                    {
                        opcode: 'isSecureContext',
                        blockType: Scratch.BlockType.BOOLEAN,
                        text: 'secure context?'
                    },
                    {
                        opcode: 'apiAvailable',
                        blockType: Scratch.BlockType.BOOLEAN,
                        text: 'Permissions API available?'
                    },
                    {
                        opcode: 'getPermissionList',
                        blockType: Scratch.BlockType.REPORTER,
                        text: 'permission names supported by this extension'
                    }
                ],
                menus: {
                    permissions: {
                        acceptReporters: false,
                        items: [
                            { text: 'geolocation', value: 'geolocation' },
                            { text: 'notifications', value: 'notifications' },
                            { text: 'camera', value: 'camera' },
                            { text: 'microphone', value: 'microphone' },
                            { text: 'clipboard-read', value: 'clipboard-read' },
                            { text: 'clipboard-write', value: 'clipboard-write' },
                            { text: 'midi', value: 'midi' },
                            { text: 'persistent-storage', value: 'persistent-storage' }
                        ]
                    }
                }
            };
        }

        async getStatus(args) {
            const name = String(args.PERMISSION || '').trim().toLowerCase();
            if (!name) return 'unknown';
            if (!navigator.permissions || typeof navigator.permissions.query !== 'function') {
                return 'unsupported';
            }

            try {
                const result = await navigator.permissions.query({ name });
                return result.state; // 'granted', 'denied', or 'prompt'
            } catch (error) {
                // Permission names vary between browsers; unsupported names reject.
                return 'unsupported';
            }
        }

        isSecureContext() {
            return Boolean(window.isSecureContext);
        }

        apiAvailable() {
            return Boolean(
                navigator.permissions &&
                typeof navigator.permissions.query === 'function'
            );
        }

        getPermissionList() {
            return [
                'geolocation',
                'notifications',
                'camera',
                'microphone',
                'clipboard-read',
                'clipboard-write',
                'midi',
                'persistent-storage'
            ].join(', ');
        }
    }

    Scratch.extensions.register(new PermsManager());
})();
