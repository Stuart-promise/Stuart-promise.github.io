// Adapted from Angry Birds JS (MIT), Copyright 2025 Valentyn Kolesnikov. See LICENSE.txt.
import {getLevelConfig} from './levels.mjs';
const $ = id => document.getElementById(id);
const canvas = $('field'), ctx = canvas.getContext('2d');
const groundY = canvas.height - 50;
const slingshot = {x: 150, y: groundY - 80};
const gravity = 0.5, friction = 0.99;
const birdTypes = {
    red: {name: '红鸟', label: '普通', color: '#e45548', size: 25, ability: 'none'},
    blue: {name: '蓝鸟', label: '分身', color: '#4789be', size: 20, ability: 'split'},
    yellow: {name: '黄鸟', label: '加速', color: '#efbe43', size: 23, ability: 'speed'},
    black: {name: '黑鸟', label: '爆破', color: '#444653', size: 30, ability: 'explode'},
    white: {name: '白鸟', label: '投蛋', color: '#eee7d6', size: 35, ability: 'egg'}
};
let birds = [], pigs = [], blocks = [], particles = [];
let currentBird = null, lastBird = null, nextShotIn = 0;
let score = 0, currentLevel = 1, birdsRemaining = 5;
let selectedBirdType = 'red', state = 'loading', drag = null;
let storage, progress;
const saveKey = 'pet234:game:angry-birds:main';

class Particle {
    constructor(x, y, vx, vy, color, size) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.color = color;
        this.size = size;
        this.life = 1;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += gravity * 0.3;
        this.life -= 0.02;
        this.size *= 0.98;
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

// Cloud class for background
class Cloud {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * 200;
        this.width = 80 + Math.random() * 120;
        this.height = 40 + Math.random() * 40;
        this.speed = 0.2 + Math.random() * 0.5;
        this.opacity = 0.3 + Math.random() * 0.4;
    }

    update() {
        this.x += this.speed;
        if (this.x > canvas.width + this.width) {
            this.x = -this.width;
        }
    }

    draw() {
        ctx.save();
        ctx.globalAlpha = this.opacity;
        ctx.fillStyle = 'white';

        for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.arc(
                this.x + i * this.width / 3,
                this.y,
                this.height / 2,
                0,
                Math.PI * 2
            );
            ctx.fill();
        }
        ctx.restore();
    }
}

// Bird class
class Bird {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.type = type;
        this.properties = birdTypes[type];
        this.size = this.properties.size;
        this.launched = false;
        this.abilityUsed = false;
        this.trail = [];
        this.stopped = false;
    }

    update() {
        if (this.launched) {
            this.vx *= friction;
            this.vy += gravity;
            this.x += this.vx;
            this.y += this.vy;

            this.trail.push({ x: this.x, y: this.y });
            if (this.trail.length > 20) {
                this.trail.shift();
            }

            if (this.y > groundY - this.size) {
                this.vy *= -0.6;
                this.y = groundY - this.size;
                this.vx *= 0.8;
            }

            if (Math.abs(this.vx) < 0.5 && Math.abs(this.vy) < 0.5 && this.y >= groundY - this.size - 5) {
                this.stopped = true;
            }

            if (this.x < -100 || this.x > canvas.width + 100) {
                this.stopped = true;
            }
        }
    }

    draw() {
        // Draw trail
        ctx.strokeStyle = this.properties.color + '40';
        ctx.lineWidth = this.size;
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let i = 0; i < this.trail.length; i++) {
            if (i === 0) {
                ctx.moveTo(this.trail[i].x, this.trail[i].y);
            } else {
                ctx.lineTo(this.trail[i].x, this.trail[i].y);
            }
            ctx.lineWidth = this.size * (i / this.trail.length);
        }
        ctx.stroke();

        // Tail feathers, folded wing and crest stay legible on a small screen.
        const r = this.size, x = this.x, y = this.y;
        ctx.save();
        ctx.translate(x, y);
        ctx.fillStyle = '#534b43';
        ctx.beginPath();
        ctx.moveTo(-r*.63, r*.1); ctx.lineTo(-r*1.45, -r*.36);
        ctx.lineTo(-r*1.18, r*.08); ctx.lineTo(-r*1.5, r*.18);
        ctx.lineTo(-r*.63, r*.46); ctx.fill();
        ctx.fillStyle = this.properties.color;
        ctx.beginPath(); ctx.ellipse(-r*.26,-r*.88,r*.52,r*.16,.66,0,Math.PI*2); ctx.fill();
        ctx.restore();
        ctx.fillStyle = this.properties.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#403e37'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#ffffff63';
        ctx.beginPath(); ctx.ellipse(x-r*.38,y+r*.32,r*.40,r*.19,.35,0,Math.PI*2); ctx.fill();
        // Draw bird details
        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(this.x - this.size/3, this.y - this.size/3, this.size/3, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + this.size/3, this.y - this.size/3, this.size/3, 0, Math.PI * 2);
        ctx.fill();

        // Draw eyes
        ctx.fillStyle = 'black';
        ctx.beginPath();
        ctx.arc(this.x - this.size/3, this.y - this.size/3, this.size/6, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + this.size/3, this.y - this.size/3, this.size/6, 0, Math.PI * 2);
        ctx.fill();

        // Draw beak
        ctx.fillStyle = '#e79a3a';
        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x + this.size*.72, this.y + this.size*.09);
        ctx.lineTo(this.x + this.size*.12, this.y + this.size*.32);
        ctx.closePath();
        ctx.fill();
    }

    useAbility() {
        if (this.abilityUsed || !this.launched) return;
        this.abilityUsed = true;

        switch (this.properties.ability) {
            case 'split':
                for (let i = -1; i <= 1; i++) {
                    if (i !== 0) {
                        let newBird = new Bird(this.x, this.y, 'blue');
                        newBird.vx = this.vx + i * 3;
                        newBird.vy = this.vy + i * 2;
                        newBird.launched = true;
                        newBird.size = 15;
                        newBird.abilityUsed = true;
                        birds.push(newBird);
                    }
                }
                break;
            case 'speed':
                this.vx *= 2;
                this.vy *= 1.5;
                for (let i = 0; i < 10; i++) {
                    particles.push(new Particle(
                        this.x - this.vx * i/10,
                        this.y - this.vy * i/10,
                        Math.random() * 2 - 1,
                        Math.random() * 2 - 1,
                        '#FFD700',
                        5
                    ));
                }
                break;
            case 'explode':
                for (let i = 0; i < 30; i++) {
                    let angle = (Math.PI * 2 * i) / 30;
                    particles.push(new Particle(
                        this.x,
                        this.y,
                        Math.cos(angle) * 10,
                        Math.sin(angle) * 10,
                        '#FF4500',
                        10
                    ));
                }
                [...pigs, ...blocks].forEach(obj => {
                    let dist = Math.hypot(obj.x - this.x, obj.y - this.y);
                    if (dist < 150) {
                        obj.takeDamage(160 * (1 - dist/150));
                        obj.isStable = false;
                    }
                });
                break;
            case 'egg':
                let egg = new Bird(this.x, this.y + this.size, 'white');
                egg.vx = 0;
                egg.vy = 10;
                egg.launched = true;
                egg.size = 20;
                egg.abilityUsed = true;
                birds.push(egg);
                this.vy = -10;
                break;
        }
    }
}

// Pig class
class Pig {
    constructor(x, y, size = 30) {
        this.x = x;
        this.y = y;
        this.size = size;
        this.health = 100;
        this.vx = 0;
        this.vy = 0;
        this.groundY = groundY - this.size;
        this.isStable = false;
    }

    update() {
        if (!this.isStable) {
            this.vy += gravity * 0.3;
            this.x += this.vx;
            this.y += this.vy;
            this.vx *= 0.95;

            if (this.y >= this.groundY) {
                this.y = this.groundY;
                this.vy = 0;
                if (Math.abs(this.vx) < 0.1 && Math.abs(this.vy) < 0.1) {
                    this.isStable = true;
                }
            }
        }
    }

    draw() {
        let alpha = Math.max(0.35, this.health / 100);
        ctx.save();
        ctx.globalAlpha = alpha;

        ctx.fillStyle = '#759f54';
        for (const side of [-1,1]) {
            ctx.beginPath();
            ctx.ellipse(this.x+side*this.size*.61,this.y-this.size*.77,this.size*.23,this.size*.33,side*.45,0,Math.PI*2);
            ctx.fill();
        }
        ctx.fillStyle = '#abcb77';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#486443'; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = '#8eb262';
        ctx.beginPath();
        ctx.ellipse(this.x, this.y + this.size/3, this.size/2, this.size/3, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'white';
        ctx.beginPath();
        ctx.arc(this.x - this.size/3, this.y - this.size/4, this.size/4, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + this.size/3, this.y - this.size/4, this.size/4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'black';
        ctx.beginPath();
        ctx.arc(this.x - this.size/3, this.y - this.size/4, this.size/8, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + this.size/3, this.y - this.size/4, this.size/8, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#4c7045';
        ctx.beginPath();
        ctx.arc(this.x - this.size/6, this.y + this.size/3, this.size/10, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(this.x + this.size/6, this.y + this.size/3, this.size/10, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    takeDamage(amount) {
        if (this.health <= 0) return;
        this.health -= amount;
        this.isStable = false;
        if (this.health <= 0) {
            score += 5000;
            for (let i = 0; i < 20; i++) {
                particles.push(new Particle(
                    this.x,
                    this.y,
                    Math.random() * 10 - 5,
                    Math.random() * 10 - 5,
                    '#90EE90',
                    5
                ));
            }
        }
    }
}

// Block class
class Block {
    constructor(x, y, width, height, type = 'wood') {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.type = type;
        this.health = type === 'wood' ? 50 : type === 'stone' ? 100 : 30;
        this.maxHealth = this.health;
        this.vx = 0;
        this.vy = 0;
        this.rotation = 0;
        this.groundY = groundY - this.height/2;
        this.isStable = false;
        this.colors = {
            wood: '#bc7851',
            stone: '#7a8996',
            glass: '#79cdce'
        };
    }

    update() {
        if (!this.isStable) {
            this.vy += gravity * 0.3;
            this.x += this.vx;
            this.y += this.vy;
            this.vx *= 0.95;
            this.rotation += this.vx * 0.01;

            if (this.y + this.height/2 >= groundY) {
                this.y = groundY - this.height/2;
                this.vy = 0;
                if (Math.abs(this.vx) < 0.1 && Math.abs(this.vy) < 0.1) {
                    this.isStable = true;
                    this.rotation = 0;
                }
            }
        }
    }

    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);

        let alpha = Math.max(0.35, this.health / this.maxHealth);
        ctx.globalAlpha = alpha;

        ctx.fillStyle = this.colors[this.type];
        ctx.fillRect(-this.width/2, -this.height/2, this.width, this.height);

        ctx.strokeStyle = 'rgba(0,0,0,0.2)';
        ctx.lineWidth = 2;
        ctx.strokeRect(-this.width/2, -this.height/2, this.width, this.height);

        if (this.type === 'wood') {
            ctx.strokeStyle = 'rgba(0,0,0,0.1)';
            for (let i = -this.width/2; i < this.width/2; i += 5) {
                ctx.beginPath();
                ctx.moveTo(i, -this.height/2);
                ctx.lineTo(i, this.height/2);
                ctx.stroke();
            }
        }

        ctx.restore();
    }

    takeDamage(amount) {
        if (this.health <= 0) return;
        this.health -= amount;
        this.isStable = false;
        if (this.health <= 0) {
            score += 500;
            for (let i = 0; i < 10; i++) {
                particles.push(new Particle(
                    this.x,
                    this.y,
                    Math.random() * 8 - 4,
                    Math.random() * 8 - 4,
                    this.colors[this.type],
                    3
                ));
            }
        }
    }
}

function checkCollisions() {
    birds.forEach(bird => {
        if (bird.stopped) return;
        if (!bird.launched) return;

        pigs.forEach(pig => {
            let dist = Math.hypot(bird.x - pig.x, bird.y - pig.y);
            if (dist < bird.size + pig.size) {
                let damage = Math.sqrt(bird.vx * bird.vx + bird.vy * bird.vy) * 5;
                pig.takeDamage(damage);
                pig.vx = bird.vx * 0.5;
                pig.vy = bird.vy * 0.5;
                bird.vx *= 0.5;
                bird.vy *= 0.5;
            }
        });

        blocks.forEach(block => {
            if (bird.x + bird.size > block.x - block.width/2 &&
                bird.x - bird.size < block.x + block.width/2 &&
                bird.y + bird.size > block.y - block.height/2 &&
                bird.y - bird.size < block.y + block.height/2) {

                let damage = Math.sqrt(bird.vx * bird.vx + bird.vy * bird.vy) * 3;
                block.takeDamage(damage);
                block.vx = bird.vx * 0.3;
                block.vy = bird.vy * 0.3;
                bird.vx *= 0.7;
                bird.vy *= 0.7;
            }
        });
    });

    blocks.forEach(block => {
        pigs.forEach(pig => {
            if (Math.abs(block.x - pig.x) < block.width/2 + pig.size &&
                Math.abs(block.y - pig.y) < block.height/2 + pig.size) {
                let damage = Math.sqrt(block.vx * block.vx + block.vy * block.vy) * 2;
                if (damage > 1) {
                    pig.takeDamage(damage);
                }
            }
        });
    });
}

const clouds = Array.from({length: 5}, () => new Cloud());
const backdrop = document.createElement('canvas');
backdrop.width = canvas.width;
backdrop.height = canvas.height;

function prepareLandscape() {
    const g = backdrop.getContext('2d');
    const sky = g.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, '#86bfc7');
    sky.addColorStop(.72, '#e0e9cd');
    sky.addColorStop(1, '#f1d89c');
    g.fillStyle = sky;
    g.fillRect(0, 0, 1200, 540);
    g.fillStyle = '#fff0af';
    g.beginPath(); g.arc(972, 94, 42, 0, Math.PI * 2); g.fill();
    for (const [height, amplitude, shift, color] of [
        [265, 53, 1.4, '#a8c2ab'], [318, 63, 2.5, '#82a58a'], [390, 55, .3, '#668b6d']
    ]) {
        g.fillStyle = color;
        g.beginPath(); g.moveTo(0, 540);
        for (let x = 0; x <= 1200; x += 5) {
            const y = height + Math.sin(x / 190 + shift) * amplitude + Math.sin(x / 70 + shift) * amplitude * .22;
            g.lineTo(x, y);
        }
        g.lineTo(1200, 540); g.fill();
    }
    for (let i = 0; i < 44; i++) {
        const x = (i * 93) % 1290 - 40;
        const foot = 443 + Math.sin(i * 1.72) * 24;
        const h = 17 + (i * 37 % 44);
        g.fillStyle = i % 2 ? '#527e65' : '#638b6c';
        g.beginPath(); g.moveTo(x, foot-h); g.lineTo(x-h*.30, foot); g.lineTo(x+h*.30, foot); g.fill();
        g.fillRect(x-2, foot, 4, 6);
    }
    g.fillStyle = '#5c804a'; g.fillRect(0, groundY, 1200, 50);
    g.fillStyle = '#94ae62'; g.fillRect(0, groundY, 1200, 7);
    g.fillStyle = '#90724a'; g.fillRect(0, groundY + 25, 1200, 25);
    for (let x = 2; x < 1200; x += 17) {
        g.fillStyle = x % 3 ? '#b1bf6c' : '#53783c';
        g.beginPath(); g.moveTo(x-5, groundY+4); g.lineTo(x+1, groundY-4-(x%6)); g.lineTo(x+1, groundY+4); g.fill();
    }
}

function drawSling() {
    ctx.lineCap = 'round';
    const x = slingshot.x, y = slingshot.y;
    function limb(points, width, color) {
        ctx.beginPath();
        points.forEach(([px,py], i) => i ? ctx.lineTo(x+px,y+py) : ctx.moveTo(x+px,y+py));
        ctx.lineWidth = width; ctx.strokeStyle = color; ctx.stroke();
    }
    limb([[-5,77],[1,19],[-19,-18]], 16, '#634a35');
    limb([[1,19],[19,-21]], 14, '#79553b');
    limb([[-5,70],[1,20],[-16,-13]], 4, '#b98a53');
    const pouch = currentBird || slingshot;
    limb([[-19,-18],[pouch.x-x,pouch.y-y],[19,-21]], 5, '#443a38');
}

function trajectory() {
    if (!drag || !currentBird) return;
    const v = launchVelocity();
    let {x,y} = currentBird, {vx,vy} = v;
    ctx.fillStyle = '#fff9d6';
    for (let i = 0; i < 60; i++) {
        vx *= friction; vy += gravity; x += vx; y += vy;
        if (y >= groundY || x > canvas.width || x < 0) break;
        if (i % 3 === 0) {
            ctx.beginPath(); ctx.arc(x, y, Math.max(2.2, 5-i/22), 0, Math.PI*2); ctx.fill();
        }
    }
}

function paint() {
    ctx.drawImage(backdrop, 0, 0);
    for (const cloud of clouds) cloud.draw();
    drawSling(); trajectory();
    for (const object of [...blocks, ...pigs, ...birds, ...particles]) object.draw();
}

function launchVelocity() {
    const dx = slingshot.x-currentBird.x, dy = slingshot.y-currentBird.y;
    const power = Math.min(1, Math.hypot(dx,dy) / 150);
    return {vx: dx*.25*(1+power), vy: dy*.25*(1+power)};
}

function loadBird() {
    currentBird = new Bird(slingshot.x, slingshot.y, selectedBirdType);
    birds.push(currentBird);
}

function board(n) {
    currentLevel = n; score = 0; birdsRemaining = 5;
    lastBird = null; drag = null; nextShotIn = 0;
    birds = []; particles = [];
    const level = getLevelConfig(n, canvas.width, groundY);
    pigs = level.pigs.map(data => {
        const pig = new Pig(data.x, data.y); pig.isStable = true; return pig;
    });
    blocks = level.blocks.map(data => {
        const block = new Block(data.x,data.y,data.width,data.height,data.type); block.isStable = true; return block;
    });
    loadBird();
    state = 'playing'; updateHUD(); refreshTypes();
}

function updateHUD() {
    for (const [id, value] of [['level', currentLevel],['score',score],['birds',birdsRemaining]]) {
        const text = value.toLocaleString('zh-CN');
        if ($(id).textContent !== text) $(id).textContent = text;
    }
}

function readProgress() {
    const raw = storage.getItem(saveKey);
    const saved = raw ? JSON.parse(raw) : {};
    const levels = {};
    for (let i = 1; i <= 20; i++) {
        const entry = saved.levels?.[i];
        if (Number.isSafeInteger(entry?.score) && entry.score >= 0 && [1,2,3].includes(entry.stars)) {
            levels[i] = {score:entry.score, stars:entry.stars};
        }
    }
    let unlocked = 1;
    while (unlocked < 20 && levels[unlocked]) unlocked++;
    return {levels, unlocked};
}

function finish(won) {
    state = won ? 'won' : 'lost';
    const stars = birdsRemaining >= 3 ? 3 : birdsRemaining >= 1 ? 2 : 1;
    if (won) {
        try {
            if (PetAccount.syncState('angry-birds') === 'conflict') throw Error('存档有冲突，请在个人中心选择要保留的记录。');
            progress = readProgress();
            const prev = progress.levels[currentLevel];
            progress.levels[currentLevel] = {score:Math.max(score,prev?.score??0),stars:Math.max(stars,prev?.stars??0)};
            progress.unlocked = Math.max(progress.unlocked,Math.min(20,currentLevel+1));
            storage.setItem(saveKey, JSON.stringify({levels:progress.levels}));
        } catch (err) {
            $('notice').textContent = '保存进度时遇到问题。' + err.message;
        }
    }
    $('result-title').textContent = won ? '第 ' + currentLevel + ' 关通过' : '小鸟用完了';
    $('stars').textContent = won ? '★'.repeat(stars) + '☆'.repeat(3-stars) : '';
    $('result-text').textContent = won ? '本关得分 ' + score.toLocaleString('zh-CN') : '还有 ' + pigs.length + ' 只小猪。换个角度，再试一次。';
    $('advance').textContent = won && currentLevel < 20 ? '下一关' : '选择关卡';
    $('result').showModal();
}

function update() {
    if (state !== 'playing' || $('picker').open) return;
    for (const cloud of clouds) cloud.update();
    for (const item of [...blocks,...pigs,...birds,...particles]) item.update();
    checkCollisions();
    const falling = blocks.filter(item => item.health <= 0 || !item.isStable);
    if (falling.length) {
        for (const item of [...blocks, ...pigs]) {
            if (!item.isStable || item.y >= groundY - (item.height ?? item.size*2)/2 - 1) continue;
            const bottom = item.y + (item.height ?? item.size*2)/2;
            if (falling.some(support => support !== item && Math.abs(bottom-(support.y-support.height/2)) < 12 &&
                Math.abs(item.x-support.x) < (item.width ?? item.size*2)/2 + support.width/2)) item.isStable = false;
        }
    }
    for (const pig of pigs) if (pig.x < -pig.size || pig.x > canvas.width+pig.size) pig.takeDamage(100);
    pigs = pigs.filter(pig => pig.health > 0);
    blocks = blocks.filter(block => block.health > 0);
    birds = birds.filter(bird => !bird.stopped);
    particles = particles.filter(particle => particle.life > 0);
    if (nextShotIn > 0 && --nextShotIn === 0 && birdsRemaining > 0) {
        loadBird(); refreshTypes();
    }
    updateHUD();
    if (!pigs.length) finish(true);
    else if (!birdsRemaining && !birds.length && !blocks.some(block => Math.abs(block.vx)+Math.abs(block.vy)>1)) finish(false);
}

prepareLandscape();
let lastTime = 0, elapsed = 0;
function frame(time) {
    elapsed += Math.min(80,time - (lastTime || time));
    lastTime = time;
    while (elapsed >= 1000/60) {update(); elapsed -= 1000/60;}
    paint();
    requestAnimationFrame(frame);
}

function pointerPosition(e) {
    const r = canvas.getBoundingClientRect();
    return {x:(e.clientX-r.left)*canvas.width/r.width, y:(e.clientY-r.top)*canvas.height/r.height};
}
function aim(x,y) {
    let dx=x-slingshot.x, dy=y-slingshot.y;
    const factor = Math.min(1,150 / (Math.hypot(dx,dy) || 1));
    currentBird.x=slingshot.x+dx*factor; currentBird.y=slingshot.y+dy*factor;
}
function cancelAim() {
    if (drag && currentBird) aim(slingshot.x,slingshot.y);
    drag = null;
}
function launch() {
    if (!currentBird || Math.hypot(currentBird.x-slingshot.x, currentBird.y-slingshot.y) < 8) {
        cancelAim(); return;
    }
    Object.assign(currentBird, launchVelocity(), {launched:true});
    lastBird = currentBird; currentBird = null; drag = null;
    birdsRemaining--; nextShotIn = 85; updateHUD(); refreshTypes();
}
canvas.addEventListener('pointerdown', e => {
    if (state !== 'playing' || !e.isPrimary || e.button !== 0) return;
    const pos=pointerPosition(e);
    if (currentBird && Math.hypot(pos.x-currentBird.x,pos.y-currentBird.y) <= Math.max(50,24*canvas.width/canvas.clientWidth)) {
        drag={id:e.pointerId}; canvas.setPointerCapture(e.pointerId);
    } else if (lastBird && !lastBird.stopped) lastBird.useAbility();
});
canvas.addEventListener('pointermove', e => {
    if (drag?.id !== e.pointerId) return;
    const pos=pointerPosition(e); aim(pos.x,pos.y);
});
canvas.addEventListener('pointerup', e => {
    if (drag?.id !== e.pointerId) return;
    const pos=pointerPosition(e); aim(pos.x,pos.y); launch();
});
canvas.addEventListener('lostpointercapture',cancelAim);

function refreshTypes() {
    for (const btn of $('types').children) {
        btn.setAttribute('aria-pressed', String(btn.dataset.type === selectedBirdType));
        btn.disabled = !currentBird;
    }
}
for (const [type,data] of Object.entries(birdTypes)) {
    const btn = document.createElement('game-key');
    const dot = document.createElement('span');
    dot.className='swatch'; dot.style.backgroundColor=data.color;
    btn.dataset.type=type; btn.setAttribute('aria-label',data.name+' · '+data.label);
    btn.append(dot, data.label);
    btn.addEventListener('click', () => {
        if (!currentBird) return;
        selectedBirdType=type;
        Object.assign(currentBird,{type,properties:data,size:data.size});
        refreshTypes();
    });
    $('types').append(btn);
}

function pick() {
    cancelAim();
    const grid=$('level-grid');
    grid.replaceChildren();
    for (let i=1;i<=20;i++) {
        const btn=document.createElement('game-key');
        btn.textContent=String(i); btn.disabled=i>progress.unlocked;
        btn.setAttribute('aria-label','第 '+i+' 关');
        if (progress.levels[i]) {
            const stars=document.createElement('small');
            stars.textContent='★'.repeat(progress.levels[i].stars); btn.append(stars);
        }
        btn.addEventListener('click',()=>{ $('picker').close(); board(i); });
        grid.append(btn);
    }
    $('picker').showModal();
}
$('levels').onclick=pick;
$('close-levels').onclick=()=>{$('picker').close(); if (state!=='playing') board(currentLevel);};
$('picker').addEventListener('cancel',()=>{if(state!=='playing') board(currentLevel);});
$('retry').onclick=()=>board(currentLevel);
$('result').addEventListener('cancel',e=>{e.preventDefault(); $('result').close(); pick();});
$('again').onclick=()=>{$('result').close(); board(currentLevel);};
$('advance').onclick=()=>{
    $('result').close();
    if (state==='won' && currentLevel<20 && progress.unlocked>currentLevel) board(currentLevel+1);
    else pick();
};
document.addEventListener('visibilitychange',()=>{
    if (document.hidden) {cancelAim(); if (storage) PetAccount.flushBeforeExit('angry-birds');}
});
window.addEventListener('pagehide',()=>{if(storage)PetAccount.flushBeforeExit('angry-birds');});
window.addEventListener('pageshow',e=>{if(e.persisted) location.reload();});

try {
    storage=await PetAccount.open('angry-birds');
    if(PetAccount.syncState('angry-birds')==='conflict') throw Error('存档有冲突，请在个人中心选择要保留的记录。');
    progress=readProgress(); board(progress.unlocked);
    $('retry').disabled=$('levels').disabled=false;
    $('notice').textContent='';
    requestAnimationFrame(frame);
} catch(err) {
    $('notice').textContent='关卡载入失败。'+err.message;
}
