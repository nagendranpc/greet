/**
 * GRET-CORE.JS (WITH TEXT & EMOJI REPOSITIONING SUPPORT)
 * Container format library for .gret archives.
 * Preserves custom x,y text positions, text alignment, and emoji sticker coordinates in manifest.json.
 */

class GretContainer {

  /**
   * Pack card data into a compressed .gret ZIP file blob
   */
  static async pack(cardData) {
    if (typeof JSZip === 'undefined') {
      throw new Error("JSZip library is required to pack .gret containers.");
    }

    const maxSizeBytes = 5 * 1024 * 1024; // 5 MB Limit
    let imageMaxDimension = 1280;
    let imageQuality = 0.75;

    let zipBlob = await this._attemptPack(cardData, imageMaxDimension, imageQuality);

    if (zipBlob.size > maxSizeBytes) {
      imageMaxDimension = 800;
      imageQuality = 0.55;
      zipBlob = await this._attemptPack(cardData, imageMaxDimension, imageQuality);
    }

    // Convert zipBlob to ArrayBuffer to prepend custom GRET header
    const zipArrayBuffer = await zipBlob.arrayBuffer();
    const zipBytes = new Uint8Array(zipArrayBuffer);
    
    // Header: "GRET" signature (4 bytes)
    const headerBytes = new Uint8Array([71, 82, 69, 84]); // 'G', 'R', 'E', 'T'
    
    const finalBytes = new Uint8Array(headerBytes.length + zipBytes.length);
    finalBytes.set(headerBytes, 0);
    finalBytes.set(zipBytes, headerBytes.length);

    // Create the obfuscated Blob with application/octet-stream to bypass zip-sniffers
    const finalBlob = new Blob([finalBytes], { type: "application/octet-stream" });

    const sizeMB = (finalBlob.size / (1024 * 1024)).toFixed(2);
    return { blob: finalBlob, sizeMB: parseFloat(sizeMB) };
  }

  static async _attemptPack(cardData, imageMaxDim, imageQual) {
    const zip = new JSZip();
    const mediaFolder = zip.folder("media");
    const manifestScenes = [];

    // Process Scenes
    for (let i = 0; i < cardData.scenes.length; i++) {
      const scene = cardData.scenes[i];
      let bgRef = scene.bgColor || "#1a1c2e";
      const imgSource = scene.bgImageBase64 || scene.bgImageUrl;

      if (imgSource && (imgSource.startsWith("data:image") || imgSource.startsWith("blob:") || imgSource.startsWith("http"))) {
        try {
          const imgFileName = `bg_scene_${i + 1}.webp`;
          const compressedBlob = await this.fetchAndCompressImage(imgSource, imageMaxDim, imageQual);
          if (compressedBlob) {
            mediaFolder.file(imgFileName, compressedBlob);
            bgRef = `media/${imgFileName}`;
          }
        } catch (err) {
          console.warn(`Failed to package image for scene ${i + 1}:`, err);
        }
      } else if (scene.bgImageRef && scene.bgImageRef.startsWith("media/")) {
        bgRef = scene.bgImageRef;
      }

      // Format Emoji objects with x,y position coordinates
      const formattedEmojis = (scene.emojis || []).map((em, idx) => {
        if (typeof em === 'object') {
          return {
            char: em.char || '✨',
            x: parseFloat(em.x) || (15 + (idx * 25) % 70),
            y: parseFloat(em.y) || (15 + (idx * 20) % 65)
          };
        } else {
          return {
            char: em,
            x: 15 + (idx * 25) % 70,
            y: 15 + (idx * 20) % 65
          };
        }
      });

      manifestScenes.push({
        id: scene.id || `scene_${i + 1}`,
        duration: parseFloat(scene.duration) || 5,
        transition: scene.transition || "fade",
        background: {
          type: bgRef.startsWith("media/") ? "image" : "color",
          value: bgRef
        },
        text: {
          heading: scene.heading || "",
          subtitle: scene.subtitle || "",
          font: scene.font || "'Outfit', sans-serif",
          color: scene.textColor || "#ffffff",
          animation: scene.textAnim || "typewriter",
          x: parseFloat(scene.textX) || 50,
          y: parseFloat(scene.textY) || 40,
          align: scene.textAlign || "center"
        },
        particles: scene.particles || "none",
        emojis: formattedEmojis
      });
    }

    // Process Audio Track
    let audioManifest = null;
    if (cardData.audio) {
      let audioRef = cardData.audio.preset || null;
      let audioBlobToPack = cardData.audio.blob;

      const audioUrl = cardData.audio.blobUrl || cardData.audio.dataUrl;
      if (!audioBlobToPack && audioUrl && (audioUrl.startsWith("blob:") || audioUrl.startsWith("data:") || audioUrl.startsWith("http"))) {
        try {
          const resp = await fetch(audioUrl);
          audioBlobToPack = await resp.blob();
        } catch (e) {}
      }

      const startTime = parseFloat(cardData.audio.startTime) || 0;
      const cropDuration = parseFloat(cardData.audio.duration) || 15;

      if (audioBlobToPack) {
        try {
          const compressedAudioBlob = await this.cropAndCompressAudio(audioBlobToPack, startTime, cropDuration);
          if (compressedAudioBlob) {
            audioBlobToPack = compressedAudioBlob;
          }
        } catch (err) {}

        const audioFileName = "background_music.mp3";
        mediaFolder.file(audioFileName, audioBlobToPack);
        audioRef = `media/${audioFileName}`;
      }

      audioManifest = {
        track: audioRef,
        startTime: 0,
        duration: cropDuration,
        loop: true
      };
    }

    const manifest = {
      format: "gret",
      version: "2.0",
      title: cardData.title || "Digital Greeting Card",
      createdAt: new Date().toISOString(),
      audio: audioManifest,
      scenes: manifestScenes
    };

    zip.file("manifest.json", JSON.stringify(manifest, null, 2));

    return await zip.generateAsync({
      type: "blob",
      compression: "DEFLATE",
      compressionOptions: { level: 6 }
    });
  }

  /**
   * Crop and Compress Audio Blob
   */
  static async cropAndCompressAudio(audioBlob, startTimeSec, durationSec) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();

    const arrayBuffer = await audioBlob.arrayBuffer();
    const fullAudioBuffer = await ctx.decodeAudioData(arrayBuffer);

    const sampleRate = fullAudioBuffer.sampleRate;
    const startSample = Math.floor(Math.max(0, startTimeSec) * sampleRate);
    const numSamples = Math.floor(Math.min(durationSec, fullAudioBuffer.duration - startTimeSec) * sampleRate);

    if (numSamples <= 0) return audioBlob;

    const slicedBuffer = ctx.createBuffer(
      fullAudioBuffer.numberOfChannels,
      numSamples,
      sampleRate
    );

    for (let channel = 0; channel < fullAudioBuffer.numberOfChannels; channel++) {
      const fullData = fullAudioBuffer.getChannelData(channel);
      const slicedData = slicedBuffer.getChannelData(channel);
      for (let i = 0; i < numSamples; i++) {
        slicedData[i] = fullData[startSample + i] || 0;
      }
    }

    return this.audioBufferToWavBlob(slicedBuffer);
  }

  static audioBufferToWavBlob(buffer) {
    const numChannels = buffer.numberOfChannels;
    const sampleRate = buffer.sampleRate;
    const format = 1;
    const bitDepth = 16;
    const length = buffer.length;
    const dataSize = length * numChannels * (bitDepth / 8);
    const headerSize = 44;
    const totalSize = headerSize + dataSize;
    
    const arrayBuffer = new ArrayBuffer(totalSize);
    const dataView = new DataView(arrayBuffer);

    function writeString(offset, string) {
      for (let i = 0; i < string.length; i++) {
        dataView.setUint8(offset + i, string.charCodeAt(i));
      }
    }

    writeString(0, 'RIFF');
    dataView.setUint32(4, 36 + dataSize, true);
    writeString(8, 'WAVE');
    writeString(12, 'fmt ');
    dataView.setUint32(16, 16, true);
    dataView.setUint16(20, format, true);
    dataView.setUint16(22, numChannels, true);
    dataView.setUint32(24, sampleRate, true);
    dataView.setUint32(28, sampleRate * numChannels * (bitDepth / 8), true);
    dataView.setUint16(32, numChannels * (bitDepth / 8), true);
    dataView.setUint16(34, bitDepth, true);
    writeString(36, 'data');
    dataView.setUint32(40, dataSize, true);

    let offset = 44;
    for (let i = 0; i < length; i++) {
      for (let channel = 0; channel < numChannels; channel++) {
        const sample = Math.max(-1, Math.min(1, buffer.getChannelData(channel)[i]));
        const intSample = sample < 0 ? sample * 0x8000 : sample * 0x7FFF;
        dataView.setInt16(offset, intSample, true);
        offset += 2;
      }
    }

    return new Blob([arrayBuffer], { type: 'audio/wav' });
  }

  /**
   * Unpack .gret File Archive
   */
  static async unpack(gretFile) {
    if (typeof JSZip === 'undefined') {
      throw new Error("JSZip library is required to unpack .gret containers.");
    }

    const fileArrayBuffer = await gretFile.arrayBuffer();
    const fileBytes = new Uint8Array(fileArrayBuffer);

    // Check if the file starts with our custom "GRET" header
    let zipBytes;
    if (fileBytes[0] === 71 && fileBytes[1] === 82 && fileBytes[2] === 69 && fileBytes[3] === 84) {
      // Strip off the 4-byte "GRET" header to recover the original zip data
      zipBytes = fileBytes.subarray(4);
    } else {
      // Fallback for older files that don't have the custom header
      zipBytes = fileBytes;
    }

    const zip = await JSZip.loadAsync(zipBytes);
    const manifestFile = zip.file("manifest.json");
    if (!manifestFile) {
      throw new Error("Invalid .gret file: manifest.json missing in archive.");
    }

    const manifestText = await manifestFile.async("text");
    const manifest = JSON.parse(manifestText);

    const loadedCard = {
      title: manifest.title || "Digital Greeting Card",
      audio: manifest.audio || { preset: "preset-birthday", startTime: 0, duration: 15 },
      scenes: []
    };

    for (let i = 0; i < manifest.scenes.length; i++) {
      const s = manifest.scenes[i];
      let bgUrl = null;
      let bgBase64 = null;

      if (s.background && s.background.type === "image" && s.background.value.startsWith("media/")) {
        const zipMedia = zip.file(s.background.value);
        if (zipMedia) {
          const imgBlob = await zipMedia.async("blob");
          bgUrl = URL.createObjectURL(imgBlob);
          bgBase64 = await this.blobToDataUrl(imgBlob);
        }
      }

      const parsedEmojis = (s.emojis || []).map((em, idx) => {
        if (typeof em === 'object') {
          return {
            char: em.char || '✨',
            x: parseFloat(em.x) || (15 + (idx * 25) % 70),
            y: parseFloat(em.y) || (15 + (idx * 20) % 65)
          };
        } else {
          return {
            char: em,
            x: 15 + (idx * 25) % 70,
            y: 15 + (idx * 20) % 65
          };
        }
      });

      loadedCard.scenes.push({
        id: s.id || `scene_${i + 1}`,
        duration: parseFloat(s.duration) || 5,
        transition: s.transition || "fade",
        bgColor: (s.background && s.background.type === "color") ? s.background.value : "#1a1c2e",
        bgImageUrl: bgUrl,
        bgImageBase64: bgBase64,
        bgImageRef: s.background ? s.background.value : null,
        heading: s.text ? s.text.heading : "",
        subtitle: s.text ? s.text.subtitle : "",
        font: s.text ? s.text.font : "'Outfit', sans-serif",
        textColor: s.text ? s.text.color : "#ffffff",
        textAnim: s.text ? s.text.animation : "typewriter",
        textX: (s.text && s.text.x !== undefined) ? s.text.x : 50,
        textY: (s.text && s.text.y !== undefined) ? s.text.y : 40,
        textAlign: (s.text && s.text.align) ? s.text.align : "center",
        particles: s.particles || "none",
        emojis: parsedEmojis
      });
    }

    if (manifest.audio && manifest.audio.track && manifest.audio.track.startsWith("media/")) {
      const audioZipFile = zip.file(manifest.audio.track);
      if (audioZipFile) {
        const audioBlob = await audioZipFile.async("blob");
        loadedCard.audio.blob = audioBlob;
        loadedCard.audio.blobUrl = URL.createObjectURL(audioBlob);
        loadedCard.audio.dataUrl = await this.blobToDataUrl(audioBlob);
      }
    }

    return loadedCard;
  }

  static fetchAndCompressImage(imgSrc, maxDimension = 1280, quality = 0.75) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        canvas.toBlob((blob) => {
          resolve(blob);
        }, "image/webp", quality);
      };
      img.onerror = () => {
        fetch(imgSrc)
          .then(res => res.blob())
          .then(resolve)
          .catch(reject);
      };
      img.src = imgSrc;
    });
  }

  static blobToDataUrl(blob) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.readAsDataURL(blob);
    });
  }
}

window.GretContainer = GretContainer;
