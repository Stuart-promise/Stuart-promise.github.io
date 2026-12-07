// Adapted from Angry Birds JS (MIT), Copyright 2025 Valentyn Kolesnikov. See LICENSE.txt.

export function getLevelConfig(levelNum, width, groundY) {
    const baseX = width * 0.65;
    const configs = {
        1: {
            pigs: [
                { x: baseX, y: groundY - 30 }
            ],
            blocks: [
                { x: baseX - 50, y: groundY - 40, width: 30, height: 80, type: 'wood' },
                { x: baseX + 50, y: groundY - 40, width: 30, height: 80, type: 'wood' },
                { x: baseX, y: groundY - 90, width: 120, height: 20, type: 'wood' }
            ]
        },
        2: {
            pigs: [
                { x: baseX, y: groundY - 30 },
                { x: baseX + 100, y: groundY - 30 }
            ],
            blocks: [
                { x: baseX - 50, y: groundY - 40, width: 30, height: 80, type: 'stone' },
                { x: baseX + 50, y: groundY - 40, width: 30, height: 80, type: 'wood' },
                { x: baseX + 150, y: groundY - 40, width: 30, height: 80, type: 'stone' },
                { x: baseX, y: groundY - 90, width: 120, height: 20, type: 'wood' },
                { x: baseX + 100, y: groundY - 90, width: 120, height: 20, type: 'wood' }
            ]
        },
        3: {
            pigs: [
                { x: baseX, y: groundY - 110 },
                { x: baseX + 100, y: groundY - 30 },
                { x: baseX - 100, y: groundY - 30 }
            ],
            blocks: [
                { x: baseX - 100, y: groundY - 40, width: 30, height: 80, type: 'stone' },
                { x: baseX + 100, y: groundY - 40, width: 30, height: 80, type: 'stone' },
                { x: baseX, y: groundY - 40, width: 30, height: 80, type: 'glass' },
                { x: baseX - 50, y: groundY - 90, width: 100, height: 20, type: 'wood' },
                { x: baseX + 50, y: groundY - 90, width: 100, height: 20, type: 'wood' },
                { x: baseX, y: groundY - 120, width: 100, height: 20, type: 'stone' }
            ]
        },
        4: {
            pigs: [
                { x: baseX, y: groundY - 200 },
                { x: baseX + 50, y: groundY - 30 },
                { x: baseX - 50, y: groundY - 30 },
                { x: baseX + 100, y: groundY - 110 }
            ],
            blocks: [
                { x: baseX - 50, y: groundY - 20, width: 40, height: 40, type: 'stone' },
                { x: baseX + 50, y: groundY - 20, width: 40, height: 40, type: 'stone' },
                { x: baseX, y: groundY - 50, width: 120, height: 20, type: 'wood' },
                { x: baseX - 50, y: groundY - 80, width: 30, height: 40, type: 'glass' },
                { x: baseX + 50, y: groundY - 80, width: 30, height: 40, type: 'glass' },
                { x: baseX, y: groundY - 110, width: 120, height: 20, type: 'stone' },
                { x: baseX + 100, y: groundY - 90, width: 30, height: 60, type: 'wood' },
                { x: baseX, y: groundY - 180, width: 100, height: 20, type: 'wood' }
            ]
        },
        5: {
            pigs: [
                { x: baseX, y: groundY - 280 },
                { x: baseX - 50, y: groundY - 110 },
                { x: baseX + 50, y: groundY - 110 },
                { x: baseX - 100, y: groundY - 30 },
                { x: baseX + 100, y: groundY - 30 }
            ],
            blocks: [
                { x: baseX - 100, y: groundY - 20, width: 40, height: 40, type: 'stone' },
                { x: baseX + 100, y: groundY - 20, width: 40, height: 40, type: 'stone' },
                { x: baseX - 50, y: groundY - 20, width: 30, height: 40, type: 'wood' },
                { x: baseX + 50, y: groundY - 20, width: 30, height: 40, type: 'wood' },
                { x: baseX, y: groundY - 50, width: 200, height: 20, type: 'stone' },
                { x: baseX - 50, y: groundY - 80, width: 30, height: 40, type: 'glass' },
                { x: baseX + 50, y: groundY - 80, width: 30, height: 40, type: 'glass' },
                { x: baseX, y: groundY - 110, width: 120, height: 20, type: 'wood' },
                { x: baseX - 100, y: groundY - 160, width: 30, height: 80, type: 'stone' },
                { x: baseX + 100, y: groundY - 160, width: 30, height: 80, type: 'stone' },
                { x: baseX, y: groundY - 200, width: 200, height: 20, type: 'stone' },
                { x: baseX, y: groundY - 260, width: 100, height: 20, type: 'wood' }
            ]
        },
        6: {
            pigs: [
                { x: baseX - 50, y: groundY - 30 },
                { x: baseX + 50, y: groundY - 30 },
                { x: baseX, y: groundY - 150 }
            ],
            blocks: [
                { x: baseX - 100, y: groundY - 20, width: 40, height: 40, type: 'stone' },
                { x: baseX - 50, y: groundY - 20, width: 40, height: 40, type: 'stone' },
                { x: baseX, y: groundY - 20, width: 40, height: 40, type: 'stone' },
                { x: baseX + 50, y: groundY - 20, width: 40, height: 40, type: 'stone' },
                { x: baseX + 100, y: groundY - 20, width: 40, height: 40, type: 'stone' },
                { x: baseX - 75, y: groundY - 60, width: 40, height: 40, type: 'wood' },
                { x: baseX - 25, y: groundY - 60, width: 40, height: 40, type: 'wood' },
                { x: baseX + 25, y: groundY - 60, width: 40, height: 40, type: 'wood' },
                { x: baseX + 75, y: groundY - 60, width: 40, height: 40, type: 'wood' },
                { x: baseX - 50, y: groundY - 100, width: 40, height: 40, type: 'glass' },
                { x: baseX, y: groundY - 100, width: 40, height: 40, type: 'glass' },
                { x: baseX + 50, y: groundY - 100, width: 40, height: 40, type: 'glass' },
                { x: baseX, y: groundY - 140, width: 100, height: 20, type: 'wood' }
            ]
        },
        7: {
            pigs: [
                { x: baseX - 100, y: groundY - 30 },
                { x: baseX, y: groundY - 30 },
                { x: baseX + 100, y: groundY - 30 },
                { x: baseX - 50, y: groundY - 180 },
                { x: baseX + 50, y: groundY - 180 }
            ],
            blocks: [
                { x: baseX - 100, y: groundY - 40, width: 30, height: 80, type: 'stone' },
                { x: baseX - 100, y: groundY - 100, width: 30, height: 40, type: 'stone' },
                { x: baseX - 100, y: groundY - 140, width: 30, height: 40, type: 'wood' },
                { x: baseX - 50, y: groundY - 170, width: 80, height: 20, type: 'glass' },
                { x: baseX + 100, y: groundY - 40, width: 30, height: 80, type: 'stone' },
                { x: baseX + 100, y: groundY - 100, width: 30, height: 40, type: 'stone' },
                { x: baseX + 100, y: groundY - 140, width: 30, height: 40, type: 'wood' },
                { x: baseX + 50, y: groundY - 170, width: 80, height: 20, type: 'glass' },
                { x: baseX, y: groundY - 40, width: 60, height: 80, type: 'glass' }
            ]
        },
        8: {
            pigs: [
                { x: baseX, y: groundY - 30 },
                { x: baseX - 50, y: groundY - 130 },
                { x: baseX + 50, y: groundY - 130 },
                { x: baseX, y: groundY - 230 },
                { x: baseX - 100, y: groundY - 30 },
                { x: baseX + 100, y: groundY - 30 }
            ],
            blocks: [
                { x: baseX - 150, y: groundY - 20, width: 30, height: 40, type: 'stone' },
                { x: baseX + 150, y: groundY - 20, width: 30, height: 40, type: 'stone' },
                { x: baseX - 100, y: groundY - 40, width: 40, height: 80, type: 'stone' },
                { x: baseX + 100, y: groundY - 40, width: 40, height: 80, type: 'stone' },
                { x: baseX, y: groundY - 40, width: 140, height: 80, type: 'wood' },
                { x: baseX - 50, y: groundY - 100, width: 30, height: 40, type: 'glass' },
                { x: baseX + 50, y: groundY - 100, width: 30, height: 40, type: 'glass' },
                { x: baseX, y: groundY - 140, width: 120, height: 20, type: 'stone' },
                { x: baseX - 50, y: groundY - 180, width: 30, height: 60, type: 'wood' },
                { x: baseX + 50, y: groundY - 180, width: 30, height: 60, type: 'wood' },
                { x: baseX, y: groundY - 220, width: 100, height: 20, type: 'wood' }
            ]
        },
        9: {
            pigs: [
                { x: baseX - 50, y: groundY - 30 },
                { x: baseX + 50, y: groundY - 30 },
                { x: baseX, y: groundY - 110 },
                { x: baseX - 100, y: groundY - 190 },
                { x: baseX + 100, y: groundY - 190 },
                { x: baseX, y: groundY - 270 }
            ],
            blocks: [
                { x: baseX - 50, y: groundY - 40, width: 40, height: 80, type: 'stone' },
                { x: baseX + 50, y: groundY - 40, width: 40, height: 80, type: 'stone' },
                { x: baseX, y: groundY - 90, width: 120, height: 20, type: 'stone' },
                { x: baseX - 100, y: groundY - 120, width: 30, height: 40, type: 'wood' },
                { x: baseX + 100, y: groundY - 120, width: 30, height: 40, type: 'wood' },
                { x: baseX - 50, y: groundY - 120, width: 30, height: 40, type: 'glass' },
                { x: baseX + 50, y: groundY - 120, width: 30, height: 40, type: 'glass' },
                { x: baseX, y: groundY - 120, width: 30, height: 40, type: 'glass' },
                { x: baseX - 100, y: groundY - 170, width: 100, height: 20, type: 'wood' },
                { x: baseX + 100, y: groundY - 170, width: 100, height: 20, type: 'wood' },
                { x: baseX, y: groundY - 200, width: 200, height: 20, type: 'stone' },
                { x: baseX - 50, y: groundY - 240, width: 30, height: 60, type: 'wood' },
                { x: baseX + 50, y: groundY - 240, width: 30, height: 60, type: 'wood' },
                { x: baseX, y: groundY - 260, width: 100, height: 20, type: 'glass' }
            ]
        },
        10: {
            pigs: [
                { x: baseX - 100, y: groundY - 30 },
                { x: baseX, y: groundY - 30 },
                { x: baseX + 100, y: groundY - 30 },
                { x: baseX - 50, y: groundY - 110 },
                { x: baseX + 50, y: groundY - 110 },
                { x: baseX - 100, y: groundY - 190 },
                { x: baseX + 100, y: groundY - 190 },
                { x: baseX, y: groundY - 270 }
            ],
            blocks: [
                { x: baseX - 150, y: groundY - 20, width: 40, height: 40, type: 'stone' },
                { x: baseX - 100, y: groundY - 20, width: 40, height: 40, type: 'stone' },
                { x: baseX - 50, y: groundY - 20, width: 40, height: 40, type: 'stone' },
                { x: baseX, y: groundY - 20, width: 40, height: 40, type: 'stone' },
                { x: baseX + 50, y: groundY - 20, width: 40, height: 40, type: 'stone' },
                { x: baseX + 100, y: groundY - 20, width: 40, height: 40, type: 'stone' },
                { x: baseX + 150, y: groundY - 20, width: 40, height: 40, type: 'stone' },
                { x: baseX - 100, y: groundY - 60, width: 40, height: 40, type: 'wood' },
                { x: baseX - 50, y: groundY - 60, width: 40, height: 40, type: 'glass' },
                { x: baseX, y: groundY - 60, width: 40, height: 40, type: 'wood' },
                { x: baseX + 50, y: groundY - 60, width: 40, height: 40, type: 'glass' },
                { x: baseX + 100, y: groundY - 60, width: 40, height: 40, type: 'wood' },
                { x: baseX - 50, y: groundY - 100, width: 100, height: 20, type: 'stone' },
                { x: baseX + 50, y: groundY - 100, width: 100, height: 20, type: 'stone' },
                { x: baseX - 100, y: groundY - 140, width: 30, height: 60, type: 'stone' },
                { x: baseX + 100, y: groundY - 140, width: 30, height: 60, type: 'stone' },
                { x: baseX - 50, y: groundY - 140, width: 30, height: 40, type: 'glass' },
                { x: baseX + 50, y: groundY - 140, width: 30, height: 40, type: 'glass' },
                { x: baseX, y: groundY - 180, width: 200, height: 20, type: 'stone' },
                { x: baseX - 50, y: groundY - 220, width: 30, height: 60, type: 'wood' },
                { x: baseX + 50, y: groundY - 220, width: 30, height: 60, type: 'wood' },
                { x: baseX, y: groundY - 260, width: 100, height: 20, type: 'stone' }
            ]
        },
        11: {
            pigs: [
                { x: baseX - 50, y: groundY - 30 },
                { x: baseX + 50, y: groundY - 30 },
                { x: baseX, y: groundY - 110 },
                { x: baseX - 150, y: groundY - 30 }
            ],
            blocks: [
                { x: baseX - 150, y: groundY - 40, width: 30, height: 80, type: 'glass' },
                { x: baseX - 50, y: groundY - 40, width: 30, height: 80, type: 'wood' },
                { x: baseX + 50, y: groundY - 40, width: 30, height: 80, type: 'wood' },
                { x: baseX - 100, y: groundY - 90, width: 100, height: 20, type: 'stone' },
                { x: baseX, y: groundY - 90, width: 100, height: 20, type: 'stone' },
                { x: baseX - 50, y: groundY - 120, width: 100, height: 20, type: 'wood' }
            ]
        },
        12: {
            pigs: [
                { x: baseX, y: groundY - 30 },
                { x: baseX - 100, y: groundY - 110 },
                { x: baseX + 100, y: groundY - 110 },
                { x: baseX, y: groundY - 190 },
                { x: baseX - 50, y: groundY - 270 },
                { x: baseX + 50, y: groundY - 270 }
            ],
            blocks: [
                { x: baseX - 100, y: groundY - 40, width: 30, height: 80, type: 'stone' },
                { x: baseX + 100, y: groundY - 40, width: 30, height: 80, type: 'stone' },
                { x: baseX, y: groundY - 70, width: 180, height: 20, type: 'wood' },
                { x: baseX - 100, y: groundY - 100, width: 30, height: 40, type: 'glass' },
                { x: baseX + 100, y: groundY - 100, width: 30, height: 40, type: 'glass' },
                { x: baseX, y: groundY - 130, width: 180, height: 20, type: 'stone' },
                { x: baseX - 50, y: groundY - 170, width: 30, height: 60, type: 'wood' },
                { x: baseX + 50, y: groundY - 170, width: 30, height: 60, type: 'wood' },
                { x: baseX, y: groundY - 200, width: 100, height: 20, type: 'glass' },
                { x: baseX - 50, y: groundY - 240, width: 30, height: 60, type: 'stone' },
                { x: baseX + 50, y: groundY - 240, width: 30, height: 60, type: 'stone' },
                { x: baseX, y: groundY - 280, width: 100, height: 20, type: 'wood' }
            ]
        },
        13: {
            pigs: [
                { x: baseX - 150, y: groundY - 30 },
                { x: baseX - 50, y: groundY - 30 },
                { x: baseX + 50, y: groundY - 30 },
                { x: baseX + 150, y: groundY - 30 },
                { x: baseX, y: groundY - 150 }
            ],
            blocks: [
                { x: baseX - 150, y: groundY - 40, width: 30, height: 80, type: 'stone' },
                { x: baseX - 50, y: groundY - 40, width: 30, height: 80, type: 'glass' },
                { x: baseX + 50, y: groundY - 40, width: 30, height: 80, type: 'glass' },
                { x: baseX + 150, y: groundY - 40, width: 30, height: 80, type: 'stone' },
                { x: baseX, y: groundY - 90, width: 320, height: 20, type: 'wood' },
                { x: baseX - 100, y: groundY - 120, width: 30, height: 40, type: 'wood' },
                { x: baseX + 100, y: groundY - 120, width: 30, height: 40, type: 'wood' },
                { x: baseX, y: groundY - 140, width: 180, height: 20, type: 'stone' }
            ]
        },
        14: {
            pigs: [
                { x: baseX, y: groundY - 30 },
                { x: baseX - 100, y: groundY - 30 },
                { x: baseX + 100, y: groundY - 30 },
                { x: baseX - 50, y: groundY - 150 },
                { x: baseX + 50, y: groundY - 150 },
                { x: baseX, y: groundY - 250 }
            ],
            blocks: [
                { x: baseX, y: groundY - 40, width: 30, height: 80, type: 'stone' },
                { x: baseX - 100, y: groundY - 40, width: 30, height: 80, type: 'wood' },
                { x: baseX + 100, y: groundY - 40, width: 30, height: 80, type: 'wood' },
                { x: baseX - 50, y: groundY - 90, width: 30, height: 40, type: 'glass' },
                { x: baseX + 50, y: groundY - 90, width: 30, height: 40, type: 'glass' },
                { x: baseX - 100, y: groundY - 120, width: 30, height: 40, type: 'stone' },
                { x: baseX + 100, y: groundY - 120, width: 30, height: 40, type: 'stone' },
                { x: baseX - 50, y: groundY - 140, width: 100, height: 20, type: 'wood' },
                { x: baseX + 50, y: groundY - 140, width: 100, height: 20, type: 'wood' },
                { x: baseX, y: groundY - 180, width: 30, height: 80, type: 'glass' },
                { x: baseX - 50, y: groundY - 220, width: 30, height: 40, type: 'wood' },
                { x: baseX + 50, y: groundY - 220, width: 30, height: 40, type: 'wood' },
                { x: baseX, y: groundY - 240, width: 100, height: 20, type: 'stone' }
            ]
        },
        15: {
            pigs: [
                { x: baseX - 100, y: groundY - 30 },
                { x: baseX, y: groundY - 30 },
                { x: baseX + 100, y: groundY - 30 },
                { x: baseX - 150, y: groundY - 110 },
                { x: baseX + 150, y: groundY - 110 },
                { x: baseX - 50, y: groundY - 190 },
                { x: baseX + 50, y: groundY - 190 }
            ],
            blocks: [
                { x: baseX - 100, y: groundY - 40, width: 40, height: 80, type: 'stone' },
                { x: baseX, y: groundY - 40, width: 40, height: 80, type: 'glass' },
                { x: baseX + 100, y: groundY - 40, width: 40, height: 80, type: 'stone' },
                { x: baseX - 150, y: groundY - 90, width: 30, height: 40, type: 'wood' },
                { x: baseX + 150, y: groundY - 90, width: 30, height: 40, type: 'wood' },
                { x: baseX - 50, y: groundY - 90, width: 100, height: 20, type: 'stone' },
                { x: baseX + 50, y: groundY - 90, width: 100, height: 20, type: 'stone' },
                { x: baseX - 100, y: groundY - 130, width: 30, height: 60, type: 'glass' },
                { x: baseX + 100, y: groundY - 130, width: 30, height: 60, type: 'glass' },
                { x: baseX - 50, y: groundY - 170, width: 30, height: 40, type: 'wood' },
                { x: baseX + 50, y: groundY - 170, width: 30, height: 40, type: 'wood' },
                { x: baseX, y: groundY - 200, width: 100, height: 20, type: 'stone' }
            ]
        },
        16: {
            pigs: [
                { x: baseX - 50, y: groundY - 30 },
                { x: baseX + 50, y: groundY - 30 },
                { x: baseX - 100, y: groundY - 110 },
                { x: baseX + 100, y: groundY - 110 },
                { x: baseX, y: groundY - 190 },
                { x: baseX - 50, y: groundY - 270 },
                { x: baseX + 50, y: groundY - 270 },
                { x: baseX, y: groundY - 350 }
            ],
            blocks: [
                { x: baseX - 50, y: groundY - 40, width: 40, height: 80, type: 'stone' },
                { x: baseX + 50, y: groundY - 40, width: 40, height: 80, type: 'stone' },
                { x: baseX - 100, y: groundY - 90, width: 30, height: 40, type: 'wood' },
                { x: baseX + 100, y: groundY - 90, width: 30, height: 40, type: 'wood' },
                { x: baseX, y: groundY - 110, width: 140, height: 20, type: 'stone' },
                { x: baseX - 50, y: groundY - 150, width: 30, height: 60, type: 'glass' },
                { x: baseX + 50, y: groundY - 150, width: 30, height: 60, type: 'glass' },
                { x: baseX, y: groundY - 190, width: 100, height: 20, type: 'wood' },
                { x: baseX - 50, y: groundY - 230, width: 30, height: 60, type: 'stone' },
                { x: baseX + 50, y: groundY - 230, width: 30, height: 60, type: 'stone' },
                { x: baseX, y: groundY - 270, width: 100, height: 20, type: 'glass' },
                { x: baseX - 50, y: groundY - 310, width: 30, height: 60, type: 'wood' },
                { x: baseX + 50, y: groundY - 310, width: 30, height: 60, type: 'wood' },
                { x: baseX, y: groundY - 350, width: 100, height: 20, type: 'stone' }
            ]
        },
        17: {
            pigs: [
                { x: baseX - 150, y: groundY - 30 },
                { x: baseX - 50, y: groundY - 30 },
                { x: baseX + 50, y: groundY - 30 },
                { x: baseX + 150, y: groundY - 30 },
                { x: baseX - 100, y: groundY - 110 },
                { x: baseX + 100, y: groundY - 110 },
                { x: baseX, y: groundY - 190 }
            ],
            blocks: [
                { x: baseX - 150, y: groundY - 40, width: 30, height: 80, type: 'stone' },
                { x: baseX - 50, y: groundY - 40, width: 30, height: 80, type: 'glass' },
                { x: baseX + 50, y: groundY - 40, width: 30, height: 80, type: 'glass' },
                { x: baseX + 150, y: groundY - 40, width: 30, height: 80, type: 'stone' },
                { x: baseX - 100, y: groundY - 90, width: 30, height: 40, type: 'wood' },
                { x: baseX + 100, y: groundY - 90, width: 30, height: 40, type: 'wood' },
                { x: baseX, y: groundY - 110, width: 200, height: 20, type: 'stone' },
                { x: baseX - 50, y: groundY - 150, width: 30, height: 60, type: 'glass' },
                { x: baseX + 50, y: groundY - 150, width: 30, height: 60, type: 'glass' },
                { x: baseX, y: groundY - 190, width: 100, height: 20, type: 'wood' }
            ]
        },
        18: {
            pigs: [
                { x: baseX - 100, y: groundY - 30 },
                { x: baseX, y: groundY - 30 },
                { x: baseX + 100, y: groundY - 30 },
                { x: baseX - 50, y: groundY - 110 },
                { x: baseX + 50, y: groundY - 110 },
                { x: baseX - 100, y: groundY - 190 },
                { x: baseX + 100, y: groundY - 190 },
                { x: baseX, y: groundY - 270 },
                { x: baseX - 50, y: groundY - 350 },
                { x: baseX + 50, y: groundY - 350 }
            ],
            blocks: [
                { x: baseX - 100, y: groundY - 40, width: 40, height: 80, type: 'stone' },
                { x: baseX, y: groundY - 40, width: 40, height: 80, type: 'wood' },
                { x: baseX + 100, y: groundY - 40, width: 40, height: 80, type: 'stone' },
                { x: baseX - 50, y: groundY - 90, width: 30, height: 40, type: 'glass' },
                { x: baseX + 50, y: groundY - 90, width: 30, height: 40, type: 'glass' },
                { x: baseX, y: groundY - 120, width: 140, height: 20, type: 'stone' },
                { x: baseX - 100, y: groundY - 160, width: 30, height: 60, type: 'wood' },
                { x: baseX + 100, y: groundY - 160, width: 30, height: 60, type: 'wood' },
                { x: baseX, y: groundY - 200, width: 200, height: 20, type: 'glass' },
                { x: baseX - 50, y: groundY - 240, width: 30, height: 60, type: 'stone' },
                { x: baseX + 50, y: groundY - 240, width: 30, height: 60, type: 'stone' },
                { x: baseX, y: groundY - 280, width: 100, height: 20, type: 'wood' },
                { x: baseX - 50, y: groundY - 320, width: 30, height: 60, type: 'glass' },
                { x: baseX + 50, y: groundY - 320, width: 30, height: 60, type: 'glass' },
                { x: baseX, y: groundY - 360, width: 100, height: 20, type: 'stone' }
            ]
        },
        19: {
            pigs: [
                { x: baseX - 150, y: groundY - 30 },
                { x: baseX - 50, y: groundY - 30 },
                { x: baseX + 50, y: groundY - 30 },
                { x: baseX + 150, y: groundY - 30 },
                { x: baseX - 100, y: groundY - 110 },
                { x: baseX, y: groundY - 110 },
                { x: baseX + 100, y: groundY - 110 },
                { x: baseX - 50, y: groundY - 190 },
                { x: baseX + 50, y: groundY - 190 }
            ],
            blocks: [
                { x: baseX - 150, y: groundY - 40, width: 30, height: 80, type: 'stone' },
                { x: baseX - 100, y: groundY - 40, width: 30, height: 80, type: 'glass' },
                { x: baseX - 50, y: groundY - 40, width: 30, height: 80, type: 'wood' },
                { x: baseX, y: groundY - 40, width: 30, height: 80, type: 'glass' },
                { x: baseX + 50, y: groundY - 40, width: 30, height: 80, type: 'wood' },
                { x: baseX + 100, y: groundY - 40, width: 30, height: 80, type: 'glass' },
                { x: baseX + 150, y: groundY - 40, width: 30, height: 80, type: 'stone' },
                { x: baseX - 100, y: groundY - 90, width: 30, height: 40, type: 'stone' },
                { x: baseX, y: groundY - 90, width: 30, height: 40, type: 'stone' },
                { x: baseX + 100, y: groundY - 90, width: 30, height: 40, type: 'stone' },
                { x: baseX - 50, y: groundY - 130, width: 100, height: 20, type: 'wood' },
                { x: baseX + 50, y: groundY - 130, width: 100, height: 20, type: 'wood' },
                { x: baseX - 50, y: groundY - 170, width: 30, height: 40, type: 'glass' },
                { x: baseX + 50, y: groundY - 170, width: 30, height: 40, type: 'glass' },
                { x: baseX, y: groundY - 200, width: 100, height: 20, type: 'stone' }
            ]
        },
        20: {
            pigs: [
                { x: baseX - 150, y: groundY - 30 },
                { x: baseX - 100, y: groundY - 30 },
                { x: baseX - 50, y: groundY - 30 },
                { x: baseX, y: groundY - 30 },
                { x: baseX + 50, y: groundY - 30 },
                { x: baseX + 100, y: groundY - 30 },
                { x: baseX + 150, y: groundY - 30 },
                { x: baseX - 100, y: groundY - 110 },
                { x: baseX + 100, y: groundY - 110 },
                { x: baseX - 50, y: groundY - 190 },
                { x: baseX + 50, y: groundY - 190 },
                { x: baseX, y: groundY - 270 }
            ],
            blocks: [
                { x: baseX - 150, y: groundY - 40, width: 30, height: 80, type: 'stone' },
                { x: baseX - 100, y: groundY - 40, width: 30, height: 80, type: 'stone' },
                { x: baseX - 50, y: groundY - 40, width: 30, height: 80, type: 'glass' },
                { x: baseX, y: groundY - 40, width: 30, height: 80, type: 'wood' },
                { x: baseX + 50, y: groundY - 40, width: 30, height: 80, type: 'glass' },
                { x: baseX + 100, y: groundY - 40, width: 30, height: 80, type: 'stone' },
                { x: baseX + 150, y: groundY - 40, width: 30, height: 80, type: 'stone' },
                { x: baseX - 100, y: groundY - 90, width: 30, height: 40, type: 'wood' },
                { x: baseX + 100, y: groundY - 90, width: 30, height: 40, type: 'wood' },
                { x: baseX, y: groundY - 110, width: 140, height: 20, type: 'stone' },
                { x: baseX - 50, y: groundY - 150, width: 30, height: 60, type: 'glass' },
                { x: baseX + 50, y: groundY - 150, width: 30, height: 60, type: 'glass' },
                { x: baseX, y: groundY - 190, width: 100, height: 20, type: 'wood' },
                { x: baseX - 50, y: groundY - 230, width: 30, height: 60, type: 'stone' },
                { x: baseX + 50, y: groundY - 230, width: 30, height: 60, type: 'stone' },
                { x: baseX, y: groundY - 270, width: 100, height: 20, type: 'glass' },
                { x: baseX - 100, y: groundY - 150, width: 30, height: 80, type: 'stone' },
                { x: baseX + 100, y: groundY - 150, width: 30, height: 80, type: 'stone' }
            ]
        }
    };

    return configs[levelNum] || configs[1];
}
