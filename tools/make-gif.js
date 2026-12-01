/**
 * Génère demo/assets/animation.gif : un petit GIF animé pour tester
 * l'arrêt des animations du widget. Aucun paquet externe.
 *
 *   node tools/make-gif.js
 */

const fs = require("fs");
const path = require("path");

const WIDTH = 240;
const HEIGHT = 96;
const FRAMES = 12;
// Palette de 4 couleurs : fond, bleu, rouge, blanc.
const PALETTE = [[244, 246, 250], [11, 61, 145], [225, 0, 15], [255, 255, 255]];

/**
 * Compresse les pixels en LZW sans jamais remplir la table :
 * un code « clear » tous les deux pixels garde des codes de 3 bits.
 */
function lzw(pixels) {
    const clear = 4;
    const end = 5;
    const bytes = [];
    let buffer = 0;
    let bits = 0;
    const write = (code) => {
        buffer |= code << bits;
        bits += 3;
        while (bits >= 8) {
            bytes.push(buffer & 0xff);
            buffer >>= 8;
            bits -= 8;
        }
    };
    for (let i = 0; i < pixels.length; i += 2) {
        write(clear);
        write(pixels[i]);
        if (i + 1 < pixels.length) {
            write(pixels[i + 1]);
        }
    }
    write(end);
    if (bits) {
        bytes.push(buffer & 0xff);
    }
    const blocks = [2];
    for (let i = 0; i < bytes.length; i += 255) {
        const part = bytes.slice(i, i + 255);
        blocks.push(part.length, ...part);
    }
    blocks.push(0);
    return blocks;
}

function frame(index) {
    const pixels = new Array(WIDTH * HEIGHT).fill(0);
    const x0 = Math.round((index / FRAMES) * (WIDTH + 60)) - 60;
    for (let y = 0; y < HEIGHT; y++) {
        for (let x = 0; x < WIDTH; x++) {
            if (y > 30 && y < 66 && x >= x0 && x < x0 + 60) {
                pixels[y * WIDTH + x] = 1;
            }
            if (y > 42 && y < 54 && x >= x0 + 20 && x < x0 + 40) {
                pixels[y * WIDTH + x] = 3;
            }
            if (y > 80 && x < ((index + 1) / FRAMES) * WIDTH) {
                pixels[y * WIDTH + x] = 2;
            }
        }
    }
    return pixels;
}

const u16 = (n) => [n & 0xff, (n >> 8) & 0xff];
const out = [
    ...Buffer.from("GIF89a"),
    ...u16(WIDTH), ...u16(HEIGHT), 0xf1, 0, 0,
    ...PALETTE.flat(),
    0x21, 0xff, 0x0b, ...Buffer.from("NETSCAPE2.0"), 3, 1, 0, 0, 0
];
for (let i = 0; i < FRAMES; i++) {
    out.push(0x21, 0xf9, 4, 0, ...u16(10), 0, 0);
    out.push(0x2c, 0, 0, 0, 0, ...u16(WIDTH), ...u16(HEIGHT), 0);
    out.push(...lzw(frame(i)));
}
out.push(0x3b);

const target = path.join(__dirname, "..", "demo", "assets", "animation.gif");
fs.writeFileSync(target, Buffer.from(out));
console.log(`${target} (${out.length} octets)`);
