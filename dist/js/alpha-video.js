/* Reusable alpha-video layer for the static homepage.
   The HTML poster defines the dimensions; playback is controlled by the hero. */
export const isWebKit = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (/AppleWebKit/.test(navigator.userAgent) && !/Chrome|Chromium|Edg|OPR/.test(navigator.userAgent));

function stackedRenderer(video, canvas) {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: false });
  if (!gl) throw new Error("WebGL is unavailable");
  const vertexSource = `
    attribute vec2 position;
    varying vec2 uv;
    void main() {
      gl_Position = vec4(position, 0.0, 1.0);
      uv = vec2(position.x * 0.5 + 0.5, 0.5 - position.y * 0.5);
    }`;
  const fragmentSource = `
    precision mediump float;
    varying vec2 uv;
    uniform sampler2D frame;
    void main() {
      vec3 rgb = texture2D(frame, vec2(uv.x, uv.y * 0.5)).rgb;
      float a = texture2D(frame, vec2(uv.x, 0.5 + uv.y * 0.5)).r;
      gl_FragColor = vec4(rgb * a, a);
    }`;
  function shader(type, source) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, source);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      const message = gl.getShaderInfoLog(sh);
      gl.deleteShader(sh);
      throw new Error(message);
    }
    return sh;
  }
  const vs = shader(gl.VERTEX_SHADER, vertexSource);
  const fs = shader(gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    throw new Error("Could not link the alpha-video shader");
  }
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  const location = gl.getAttribLocation(program, "position");
  gl.enableVertexAttribArray(location);
  gl.vertexAttribPointer(location, 2, gl.FLOAT, false, 0, 0);
  const texture = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.uniform1i(gl.getUniformLocation(program, "frame"), 0);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.viewport(0, 0, canvas.width, canvas.height);
  return {
    draw() {
      if (gl.isContextLost() || video.readyState < 2) return false;
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return true;
    },
    destroy() {
      gl.deleteTexture(texture);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    }
  };
}

export function mountAlphaVideo(host) {
  const name = host.dataset.alphaVideo;
  const poster = host.querySelector("img");
  const video = document.createElement("video");
  video.muted = true;
  video.defaultMuted = true;
  video.loop = true;
  video.playsInline = true;
  video.autoplay = true;
  video.preload = "auto";
  video.setAttribute("playsinline", "");
  video.setAttribute("webkit-playsinline", "");
  video.setAttribute("aria-hidden", "true");
  video.setAttribute("disablepictureinpicture", "");
  video.setAttribute("disableremoteplayback", "");
  video.width = poster.width;
  video.height = poster.height;

  let canvas = null, renderer = null, scheduled = null, active = false, disposed = false;
  const useStacked = isWebKit || !video.canPlayType('video/webm; codecs="vp9"');
  const useVideoCallback = typeof video.requestVideoFrameCallback === "function";
  function cancelFrame() {
    if (scheduled === null) return;
    if (useVideoCallback) video.cancelVideoFrameCallback(scheduled);
    else cancelAnimationFrame(scheduled);
    scheduled = null;
  }
  let dispose = function () {
    if (disposed) return;
    disposed = true;
    active = false;
    cancelFrame();
    video.pause();
    video.autoplay = false;
    host.classList.remove("is-playing");
    renderer?.destroy();
    canvas?.remove();
    video.removeAttribute("src");
    video.load();
    video.remove();
  };

  function schedule() {
    if (!active || disposed || !renderer || scheduled !== null) return;
    const callback = () => {
      scheduled = null;
      if (!active || disposed) return;
      try {
        if (renderer.draw()) host.classList.add("is-playing");
      } catch { dispose(); return; }
      schedule();
    };
    scheduled = useVideoCallback ? video.requestVideoFrameCallback(callback) : requestAnimationFrame(callback);
  }
  if (useStacked) {
    canvas = document.createElement("canvas");
    canvas.width = poster.width;
    canvas.height = poster.height;
    canvas.setAttribute("aria-hidden", "true");
    canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); dispose(); });
    try { renderer = stackedRenderer(video, canvas); }
    catch { dispose(); return null; }
    video.classList.add("alpha-video-decoder");
    video.height = poster.height * 2;
    host.append(canvas);
    video.src = "/hero/" + name + "-loop-stacked.mp4?v=4";
    video.addEventListener("playing", schedule);
  } else {
    // Two decoders hand over at the loop point. A native loop makes Chrome
    // seek and stall for a frame on VP9 alpha, which reads as a blink.
    const standby = video.cloneNode(false);
    standby.muted = true;
    standby.defaultMuted = true;
    standby.autoplay = false;
    standby.classList.add("is-standby");
    const pair = [video, standby];
    let current = 0;
    pair.forEach(v => {
      v.loop = false;
      v.src = "/hero/" + name + "-loop.webm?v=4";
      v.addEventListener("playing", () => {
        if (!disposed && v === pair[current]) host.classList.add("is-playing");
      });
      v.addEventListener("ended", () => {
        if (disposed || v !== pair[current]) return;
        const next = pair[1 - current];
        next.classList.remove("is-standby");
        v.classList.add("is-standby");
        current = 1 - current;
        if (active) next.play().catch(() => {});
        v.pause();
        v.currentTime = 0;
      });
      v.addEventListener("error", dispose);
    });
    video.autoplay = false;
    host.append(standby);
    const lead = () => pair[current];
    const baseDispose = dispose;
    dispose = () => {
      if (disposed) return;
      baseDispose();
      standby.pause();
      standby.removeAttribute("src");
      standby.load();
      standby.remove();
    };
    host.append(video);
    return {
      play() {
        if (disposed) return;
        active = true;
        lead().play().catch(() => { /* The still remains available if autoplay is blocked. */ });
      },
      pause() {
        active = false;
        pair.forEach(v => v.pause());
      },
      destroy: () => dispose()
    };
  }
  video.addEventListener("error", dispose);
  host.append(video);
  return {
    play() {
      if (disposed) return;
      active = true;
      video.autoplay = true;
      video.play().then(schedule).catch(() => { /* The still remains available if autoplay is blocked. */ });
    },
    pause() {
      active = false;
      cancelFrame();
      video.autoplay = false;
      video.pause();
    },
    destroy: dispose
  };
}
