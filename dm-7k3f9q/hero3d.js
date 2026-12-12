/* Di Milano — hero 3D card fan (raw WebGL, no library) */
window.DM_HERO3D = function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canvas = document.getElementById('gl');
  var hero = document.querySelector('.hero');
  if (!canvas || !hero || reduce) return;
  var conn = navigator.connection || {};
  if (conn.saveData) return;
  var gl = null;
  try {
    gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: 'high-performance' })
      || canvas.getContext('experimental-webgl');
  } catch (e) { gl = null; }
  if (!gl) return;

  var FOCAL = 1.55, CAMZ = 3.35;
  var VS = 'attribute vec2 aPos;' +
    'uniform vec2 uScale;uniform vec3 uRot;uniform vec3 uPos;uniform float uFocal;uniform float uAspect;' +
    'varying vec2 vUv;varying float vFog;' +
    'void main(){' +
    'vec3 p=vec3(aPos.x*uScale.x,aPos.y*uScale.y,0.0);' +
    'float cy=cos(uRot.x),sy=sin(uRot.x),cx=cos(uRot.y),sx=sin(uRot.y),cz=cos(uRot.z),sz=sin(uRot.z);' +
    'p=vec3(cy*p.x+sy*p.z,p.y,-sy*p.x+cy*p.z);' +
    'p=vec3(p.x,cx*p.y-sx*p.z,sx*p.y+cx*p.z);' +
    'p=vec3(cz*p.x-sz*p.y,sz*p.x+cz*p.y,p.z);' +
    'p+=uPos;' +
    'float z=p.z+' + CAMZ + ';' +
    'float w=uFocal/max(z,0.2);' +
    'gl_Position=vec4(p.x*w/uAspect,p.y*w,0.0,1.0);' +
    'vUv=aPos+0.5;' +
    'vFog=clamp((z-2.9)/2.6,0.0,1.0);' +
    '}';
  var FS = 'precision mediump float;' +
    'uniform sampler2D uTex;uniform float uAlpha;uniform vec3 uFogCol;uniform vec2 uRadius;uniform float uShade;' +
    'varying vec2 vUv;varying float vFog;' +
    'float rr(vec2 uv,vec2 r){vec2 p=abs(uv-0.5)-(0.5-r);return length(max(p,0.0))+min(max(p.x,p.y),0.0)-r.x;}' +
    'void main(){' +
    'vec3 c=texture2D(uTex,vUv).rgb;' +
    'c*=uShade;' +
    'c=mix(c,uFogCol,vFog*0.55);' +
    'float d=rr(vUv,uRadius);' +
    'float a=smoothstep(0.0,0.01,-d)*uAlpha;' +
    'if(a<0.01) discard;' +
    'gl_FragColor=vec4(c,a);' +
    '}';

  function sh(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { gl.deleteShader(s); return null; }
    return s;
  }
  var vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) return;
  var prog = gl.createProgram();
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  var buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-0.5, -0.5, 0.5, -0.5, -0.5, 0.5, 0.5, 0.5]), gl.STATIC_DRAW);
  var aPos = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  var U = {};
  ['uScale', 'uRot', 'uPos', 'uFocal', 'uAspect', 'uTex', 'uAlpha', 'uFogCol', 'uRadius', 'uShade'].forEach(function (n) {
    U[n] = gl.getUniformLocation(prog, n);
  });
  gl.uniform3f(U.uFogCol, 0.024, 0.098, 0.075);
  gl.uniform2f(U.uRadius, 0.052, 0.052);
  gl.uniform1f(U.uFocal, FOCAL);
  gl.uniform1i(U.uTex, 0);

  var SRC = ['assets/s2.jpg', 'assets/s1.jpg', 'assets/s3.jpg'];
  var texs = [], loaded = 0, failed = false;
  SRC.forEach(function (src, i) {
    var t = gl.createTexture(), img = new Image();
    texs[i] = t;
    img.onload = function () {
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      loaded++;
      if (loaded === SRC.length) start();
    };
    img.onerror = function () { failed = true; };
    img.src = src;
  });

  var W = 1, H = 1, dpr = 1, aspect = 1, w0 = FOCAL / CAMZ, wide = false;
  var baseOX = 0, baseOY = 0, baseHW = 0.6, baseHH = 0.8;
  var spin = 0, spinV = 0, tiltX = 0, tiltY = 0, tTiltX = 0, tTiltY = 0, lift = 0;
  var raf = 0, visible = true, t0 = 0, lastT = 0;

  function layout() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth || window.innerWidth;
    H = canvas.clientHeight || window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    aspect = W / H;
    wide = W >= 900;
    /* desired card height as a fraction of the viewport */
    var cardH = wide ? 0.56 : 0.52;
    var PH = cardH * H, PW = PH * 0.75;
    baseHW = (PW / W) * aspect / w0;
    baseHH = (PH / H) / w0;
    /* centre of the fan in NDC */
    var cx = wide ? -0.40 : 0.0;
    var cy = wide ? 0.10 : 0.28;
    baseOX = cx * aspect / w0;
    baseOY = cy / w0;
    gl.uniform1f(U.uAspect, aspect);
    paint(performance.now());
  }

  function paint(now) {
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    var t = (now - (t0 || now)) / 1000;
    var order = [0, 2, 1];
    for (var oi = 0; oi < 3; oi++) {
      var i = order[oi];
      var d = i - 1, ad = Math.abs(d);
      var sway = Math.sin(t * 0.42 + i * 1.1) * 0.022;
      var px = baseOX + d * ((wide ? 0.24 : 0.46) * aspect / w0);
      var py = baseOY - ad * 0.055 / w0 + sway;
      var pz = ad * (wide ? 0.8 : 1.05);                       /* push the side cards back */
      var sc = 1 - ad * 0.06;
      gl.uniform2f(U.uScale, baseHW * sc, baseHH * sc);
      gl.uniform3f(U.uRot,
        tiltY + spin + d * (wide ? 0.5 : 0.26) + Math.sin(t * 0.36 + i * 2.1) * 0.05,
        tiltX + d * 0.02,
        -d * 0.05);
      gl.uniform3f(U.uPos, px, py, pz);
      gl.uniform1f(U.uAlpha, 1 - ad * 0.10);
      gl.uniform1f(U.uShade, 1 - ad * 0.20);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texs[i]);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
  }

  function loop(now) {
    raf = 0;
    var dt = Math.min(0.05, (now - (lastT || now)) / 1000);
    lastT = now;
    /* interactive spin with a spring back to rest */
    spin += spinV * dt;
    spinV += (-spin * 1.5 - spinV * 2.4) * dt;
    tiltX += (tTiltX - tiltX) * (1 - Math.exp(-dt * 4.5));
    tiltY += (tTiltY - tiltY) * (1 - Math.exp(-dt * 4.5));
    paint(now);
    if (visible) raf = requestAnimationFrame(loop);
  }
  function wake() { if (!raf && visible) raf = requestAnimationFrame(loop); }

  function start() {
    if (failed) return;
    hero.classList.add('is-3d');
    layout();
    wake();
  }

  window.addEventListener('resize', function () {
    if (hero.classList.contains('is-3d')) { layout(); }
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (en) { visible = en.isIntersecting; if (visible) wake(); });
    }, { threshold: 0.02 }).observe(hero);
  }
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    tTiltY = ((e.clientX / window.innerWidth) - 0.5) * 0.42;
    tTiltX = -((e.clientY / window.innerHeight) - 0.5) * 0.30;
  }, { passive: true });
  window.addEventListener('scroll', function () {
    var k = Math.min(1, window.scrollY / Math.max(1, hero.offsetHeight));
    tTiltX = k * 0.45;
  }, { passive: true });
  var dragX = null;
  hero.addEventListener('touchstart', function (e) { dragX = e.touches[0].clientX; }, { passive: true });
  hero.addEventListener('touchmove', function (e) {
    if (dragX == null) return;
    var dx = e.touches[0].clientX - dragX;
    dragX = e.touches[0].clientX;
    spinV += dx * 0.0022;
    spin += dx * 0.0016;
    wake();
  }, { passive: true });
  hero.addEventListener('touchend', function () { dragX = null; }, { passive: true });
  canvas.addEventListener('webglcontextlost', function (e) {
    e.preventDefault();
    hero.classList.remove('is-3d');
  });
};
