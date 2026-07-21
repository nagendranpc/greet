/**
 * ANIMATION-ENGINE.JS
 * Handles Canvas Particle Systems (Confetti, Hearts, Stars, Snow, Fireworks)
 * and Scene Transitions + Text entrance animations.
 */

class GretAnimationEngine {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    this.particles = [];
    this.animId = null;
    this.activeType = 'none';
  }

  setCanvas(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
  }

  startParticles(type) {
    this.stopParticles();
    this.activeType = type;
    if (!this.canvas || type === 'none') return;

    this.resizeCanvas();
    this.particles = [];

    const numParticles = type === 'fireworks' ? 80 : 50;
    for (let i = 0; i < numParticles; i++) {
      this.particles.push(this.createParticle(type));
    }

    this.loop();
  }

  stopParticles() {
    if (this.animId) {
      cancelAnimationFrame(this.animId);
      this.animId = null;
    }
    if (this.ctx && this.canvas) {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
    this.particles = [];
  }

  resizeCanvas() {
    if (!this.canvas) return;
    this.canvas.width = this.canvas.parentElement.clientWidth || 320;
    this.canvas.height = this.canvas.parentElement.clientHeight || 568;
  }

  createParticle(type) {
    const w = this.canvas.width;
    const h = this.canvas.height;

    switch (type) {
      case 'confetti':
        return {
          x: Math.random() * w,
          y: Math.random() * h - h,
          size: Math.random() * 8 + 4,
          color: ['#ff2a6d', '#00e5ff', '#7c4dff', '#ffbe0b', '#ff006e'][Math.floor(Math.random() * 5)],
          vx: Math.random() * 2 - 1,
          vy: Math.random() * 3 + 2,
          rotation: Math.random() * 360,
          vRot: Math.random() * 6 - 3
        };

      case 'hearts':
        return {
          x: Math.random() * w,
          y: h + Math.random() * 100,
          size: Math.random() * 16 + 12,
          color: ['#ff2a6d', '#ff758c', '#ff7eb3'][Math.floor(Math.random() * 3)],
          vx: Math.sin(Math.random() * Math.PI) * 0.8,
          vy: -(Math.random() * 2 + 1),
          alpha: Math.random() * 0.8 + 0.2
        };

      case 'stars':
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          size: Math.random() * 3 + 1,
          color: '#ffd700',
          alpha: Math.random(),
          vAlpha: (Math.random() - 0.5) * 0.04
        };

      case 'snow':
        return {
          x: Math.random() * w,
          y: Math.random() * h - h,
          size: Math.random() * 4 + 2,
          color: '#ffffff',
          vx: Math.sin(Math.random() * Math.PI) * 0.5,
          vy: Math.random() * 1.5 + 1
        };

      case 'fireworks':
        return {
          x: w / 2 + (Math.random() * 160 - 80),
          y: h / 2 + (Math.random() * 160 - 80),
          size: Math.random() * 4 + 2,
          color: ['#00e5ff', '#ff2a6d', '#ffbe0b', '#7c4dff'][Math.floor(Math.random() * 4)],
          vx: (Math.random() - 0.5) * 8,
          vy: (Math.random() - 0.5) * 8,
          alpha: 1,
          life: 1
        };

      default:
        return {};
    }
  }

  loop() {
    if (!this.ctx || !this.canvas) return;

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    const w = this.canvas.width;
    const h = this.canvas.height;

    for (let p of this.particles) {
      if (this.activeType === 'confetti') {
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vRot;
        if (p.y > h) p.y = -10;

        this.ctx.save();
        this.ctx.translate(p.x, p.y);
        this.ctx.rotate((p.rotation * Math.PI) / 180);
        this.ctx.fillStyle = p.color;
        this.ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        this.ctx.restore();
      } else if (this.activeType === 'hearts') {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -30) p.y = h + 20;

        this.ctx.save();
        this.ctx.globalAlpha = p.alpha;
        this.ctx.fillStyle = p.color;
        this.ctx.font = `${p.size}px sans-serif`;
        this.ctx.fillText('❤️', p.x, p.y);
        this.ctx.restore();
      } else if (this.activeType === 'stars') {
        p.alpha += p.vAlpha;
        if (p.alpha <= 0.1 || p.alpha >= 1) p.vAlpha *= -1;

        this.ctx.save();
        this.ctx.globalAlpha = Math.max(0.1, Math.min(1, p.alpha));
        this.ctx.fillStyle = p.color;
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.restore();
      } else if (this.activeType === 'snow') {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y > h) p.y = -10;

        this.ctx.save();
        this.ctx.fillStyle = p.color;
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.restore();
      } else if (this.activeType === 'fireworks') {
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= 0.015;
        if (p.alpha <= 0) {
          Object.assign(p, this.createParticle('fireworks'));
        }

        this.ctx.save();
        this.ctx.globalAlpha = Math.max(0, p.alpha);
        this.ctx.fillStyle = p.color;
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        this.ctx.fill();
        this.ctx.restore();
      }
    }

    this.animId = requestAnimationFrame(() => this.loop());
  }

  /**
   * Apply CSS Entrance Animation to Text Element
   */
  static applyTextAnimation(headingEl, subtitleEl, animType) {
    if (!headingEl || !subtitleEl) return;

    headingEl.style.animation = 'none';
    subtitleEl.style.animation = 'none';
    headingEl.offsetHeight; // trigger reflow

    switch (animType) {
      case 'bounce':
        headingEl.style.animation = 'bounceIn 0.8s cubic-bezier(0.68, -0.55, 0.27, 1.55) forwards';
        subtitleEl.style.animation = 'fadeIn 1s ease 0.3s forwards';
        break;
      case 'glow':
        headingEl.style.animation = 'neonGlow 1.5s ease-in-out infinite alternate';
        subtitleEl.style.animation = 'slideUp 0.8s ease forwards';
        break;
      case 'slide-up':
        headingEl.style.animation = 'slideUp 0.7s ease forwards';
        subtitleEl.style.animation = 'slideUp 0.7s ease 0.2s forwards';
        break;
      case 'zoom-in':
        headingEl.style.animation = 'zoomIn 0.6s ease forwards';
        subtitleEl.style.animation = 'zoomIn 0.6s ease 0.2s forwards';
        break;
      case 'typewriter':
      default:
        headingEl.style.animation = 'fadeIn 0.8s ease forwards';
        subtitleEl.style.animation = 'fadeIn 0.8s ease 0.3s forwards';
        break;
    }
  }

  /**
   * Apply Scene Transition Effect CSS to Stage Container
   */
  static applySceneTransition(stageEl, transitionType) {
    if (!stageEl) return;
    stageEl.style.transition = 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.6s ease';

    switch (transitionType) {
      case 'slide-left':
        stageEl.style.transform = 'translateX(100%)';
        stageEl.style.opacity = '0';
        setTimeout(() => {
          stageEl.style.transform = 'translateX(0)';
          stageEl.style.opacity = '1';
        }, 50);
        break;

      case 'zoom':
        stageEl.style.transform = 'scale(0.5)';
        stageEl.style.opacity = '0';
        setTimeout(() => {
          stageEl.style.transform = 'scale(1)';
          stageEl.style.opacity = '1';
        }, 50);
        break;

      case 'flip':
        stageEl.style.transform = 'rotateY(90deg)';
        stageEl.style.opacity = '0';
        setTimeout(() => {
          stageEl.style.transform = 'rotateY(0deg)';
          stageEl.style.opacity = '1';
        }, 50);
        break;

      case 'heart-pulse':
        stageEl.style.transform = 'scale(1.1)';
        stageEl.style.opacity = '0';
        setTimeout(() => {
          stageEl.style.transform = 'scale(1)';
          stageEl.style.opacity = '1';
        }, 50);
        break;

      case 'fade':
      default:
        stageEl.style.opacity = '0';
        setTimeout(() => {
          stageEl.style.opacity = '1';
        }, 50);
        break;
    }
  }
}

window.GretAnimationEngine = GretAnimationEngine;
