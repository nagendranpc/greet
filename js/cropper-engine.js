/**
 * CROPPER-ENGINE.JS
 * Interactive HTML5 Canvas Photo Cropper with pan, zoom, rotate,
 * aspect ratio presets (9:16, 16:9, 1:1, Freeform), and compressed export.
 */

class GretPhotoCropper {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    this.image = new Image();
    this.isLoaded = false;
    this.zoom = 1;
    this.rotation = 0; // 0, 90, 180, 270
    this.panX = 0;
    this.panY = 0;
    this.aspectRatio = 9 / 16; // default 9:16 portrait
    this.isDragging = false;
    this.dragStartX = 0;
    this.dragStartY = 0;

    this.bindEvents();
  }

  loadImage(src) {
    return new Promise((resolve, reject) => {
      this.image = new Image();
      this.image.onload = () => {
        this.isLoaded = true;
        this.zoom = 1;
        this.rotation = 0;
        this.panX = 0;
        this.panY = 0;
        this.render();
        resolve();
      };
      this.image.onerror = reject;
      this.image.src = src;
    });
  }

  setAspectRatio(ratio) {
    this.aspectRatio = ratio; // ratio or null for freeform
    this.render();
  }

  setZoom(zoomVal) {
    this.zoom = parseFloat(zoomVal) || 1;
    this.render();
  }

  rotate() {
    this.rotation = (this.rotation + 90) % 360;
    this.render();
  }

  reset() {
    this.zoom = 1;
    this.rotation = 0;
    this.panX = 0;
    this.panY = 0;
    this.render();
  }

  bindEvents() {
    if (!this.canvas) return;

    this.canvas.addEventListener('mousedown', (e) => {
      if (!this.isLoaded) return;
      this.isDragging = true;
      this.dragStartX = e.clientX - this.panX;
      this.dragStartY = e.clientY - this.panY;
    });

    window.addEventListener('mousemove', (e) => {
      if (!this.isDragging) return;
      this.panX = e.clientX - this.dragStartX;
      this.panY = e.clientY - this.dragStartY;
      this.render();
    });

    window.addEventListener('mouseup', () => {
      this.isDragging = false;
    });

    // Touch support for Android / iOS
    this.canvas.addEventListener('touchstart', (e) => {
      if (!this.isLoaded || !e.touches[0]) return;
      this.isDragging = true;
      this.dragStartX = e.touches[0].clientX - this.panX;
      this.dragStartY = e.touches[0].clientY - this.panY;
    });

    window.addEventListener('touchmove', (e) => {
      if (!this.isDragging || !e.touches[0]) return;
      this.panX = e.touches[0].clientX - this.dragStartX;
      this.panY = e.touches[0].clientY - this.dragStartY;
      this.render();
    });

    window.addEventListener('touchend', () => {
      this.isDragging = false;
    });
  }

  render() {
    if (!this.ctx || !this.canvas || !this.isLoaded) return;

    const width = (this.canvas.width = this.canvas.parentElement.clientWidth || 360);
    const height = (this.canvas.height = 440);

    this.ctx.clearRect(0, 0, width, height);

    // Fill dark canvas background
    this.ctx.fillStyle = '#0b0c10';
    this.ctx.fillRect(0, 0, width, height);

    // Calculate crop frame box dimensions
    let cropWidth = width * 0.8;
    let cropHeight = cropWidth / (this.aspectRatio || 1);

    if (cropHeight > height * 0.8) {
      cropHeight = height * 0.8;
      cropWidth = cropHeight * (this.aspectRatio || 1);
    }

    const cropX = (width - cropWidth) / 2;
    const cropY = (height - cropHeight) / 2;

    // Draw transformed image
    this.ctx.save();
    this.ctx.translate(width / 2 + this.panX, height / 2 + this.panY);
    this.ctx.rotate((this.rotation * Math.PI) / 180);
    this.ctx.scale(this.zoom, this.zoom);

    const imgW = this.image.width;
    const imgH = this.image.height;
    this.ctx.drawImage(this.image, -imgW / 2, -imgH / 2, imgW, imgH);
    this.ctx.restore();

    // Draw Overlay Dark Mask outside Crop Box
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
    this.ctx.fillRect(0, 0, width, cropY); // Top
    this.ctx.fillRect(0, cropY + cropHeight, width, height - (cropY + cropHeight)); // Bottom
    this.ctx.fillRect(0, cropY, cropX, cropHeight); // Left
    this.ctx.fillRect(cropX + cropWidth, cropY, width - (cropX + cropWidth), cropHeight); // Right

    // Draw Crop Box Border
    this.ctx.strokeStyle = '#00e5ff';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(cropX, cropY, cropWidth, cropHeight);

    // Grid lines
    this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
    this.ctx.lineWidth = 1;
    this.ctx.beginPath();
    this.ctx.moveTo(cropX + cropWidth / 3, cropY);
    this.ctx.lineTo(cropX + cropWidth / 3, cropY + cropHeight);
    this.ctx.moveTo(cropX + (2 * cropWidth) / 3, cropY);
    this.ctx.lineTo(cropX + (2 * cropWidth) / 3, cropY + cropHeight);
    this.ctx.moveTo(cropX, cropY + cropHeight / 3);
    this.ctx.lineTo(cropX + cropWidth, cropY + cropHeight / 3);
    this.ctx.moveTo(cropX, cropY + (2 * cropHeight) / 3);
    this.ctx.lineTo(cropX + cropWidth, cropY + (2 * cropHeight) / 3);
    this.ctx.stroke();

    this.cropFrame = { cropX, cropY, cropWidth, cropHeight };
  }

  /**
   * Export Cropped Image as Compressed Data URL
   */
  getCroppedDataUrl(maxDimension = 1280, quality = 0.8) {
    if (!this.isLoaded || !this.cropFrame) return null;

    const exportCanvas = document.createElement('canvas');
    const targetW = 720;
    const targetH = Math.round(targetW / (this.aspectRatio || 1));

    exportCanvas.width = targetW;
    exportCanvas.height = targetH;
    const expCtx = exportCanvas.getContext('2d');

    expCtx.fillStyle = '#1a1c2e';
    expCtx.fillRect(0, 0, targetW, targetH);

    // Scale mapping from screen crop box to export canvas
    const scale = targetW / this.cropFrame.cropWidth;

    expCtx.save();
    expCtx.translate(targetW / 2 + this.panX * scale, targetH / 2 + this.panY * scale);
    expCtx.rotate((this.rotation * Math.PI) / 180);
    expCtx.scale(this.zoom * scale * (this.cropFrame.cropWidth / (this.canvas.width * 0.8)), this.zoom * scale * (this.cropFrame.cropWidth / (this.canvas.width * 0.8)));

    expCtx.drawImage(this.image, -this.image.width / 2, -this.image.height / 2, this.image.width, this.image.height);
    expCtx.restore();

    return exportCanvas.toDataURL('image/webp', quality);
  }
}

window.GretPhotoCropper = GretPhotoCropper;
