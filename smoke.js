/*
   smoke.js
   Live flowing smoke behind the home page. It is drawn in real time, so it is a true animation
   and not an image. It needs <canvas id="smoke-canvas"></canvas> in index.html.
   If the browser cannot run it, the page falls back to the slower image smoke in home.css.
*/
(function () {
    var canvas = document.getElementById('smoke-canvas');
    if (!canvas) return;

    var options = { alpha: true, premultipliedAlpha: true, antialias: false };
    var gl = canvas.getContext('webgl', options) || canvas.getContext('experimental-webgl', options);

    function fallback() {
        document.documentElement.classList.add('no-webgl');
        canvas.style.display = 'none';
    }

    if (!gl) { fallback(); return; }

    var vertexSource = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }';

    var fragmentSource = [
        '#ifdef GL_FRAGMENT_PRECISION_HIGH',
        'precision highp float;',
        '#else',
        'precision mediump float;',
        '#endif',
        'uniform vec2 u_res;',
        'uniform float u_time;',

        'float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',

        'float noise(vec2 p) {',
        '    vec2 i = floor(p);',
        '    vec2 f = fract(p);',
        '    f = f * f * (3.0 - 2.0 * f);',
        '    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),',
        '               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);',
        '}',

        'float fbm(vec2 p) {',
        '    float v = 0.0;',
        '    float a = 0.5;',
        '    mat2 m = mat2(1.6, 1.2, -1.2, 1.6);',
        '    for (int i = 0; i < 4; i++) {',
        '        v += a * noise(p);',
        '        p = m * p;',
        '        a *= 0.5;',
        '    }',
        '    return v;',
        '}',

        'void main() {',
        '    vec2 uv = gl_FragCoord.xy / u_res.y;',
        '    float t = u_time * 0.09;',
        '    vec2 p = uv * 2.2;',
        '    p.y -= t * 1.2;',
        '    p.x += sin(t * 0.7) * 0.4;',

        '    vec2 q = vec2(fbm(p + vec2(0.0, t)), fbm(p + vec2(5.2, 1.3) - t));',
        '    float f = fbm(p + 3.5 * q + vec2(1.7, 9.2) + 0.6 * t);',

        '    float density = smoothstep(0.72, 1.2, f + 0.4 * length(q));',

        '    vec3 teal = vec3(0.0, 0.82, 0.84);',
        '    vec3 white = vec3(0.92, 0.97, 1.0);',
        '    vec3 gold = vec3(0.83, 0.69, 0.22);',
        '    vec3 col = mix(teal, white, smoothstep(0.45, 0.9, f));',
        '    col = mix(col, gold, smoothstep(0.35, 0.8, q.x) * 0.55);',

        '    float a = density * 0.55;',
        '    gl_FragColor = vec4(col * a, a);',
        '}'
    ].join('\n');

    function compile(type, source) {
        var shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
            console.warn(gl.getShaderInfoLog(shader));
            return null;
        }
        return shader;
    }

    var vs = compile(gl.VERTEX_SHADER, vertexSource);
    var fs = compile(gl.FRAGMENT_SHADER, fragmentSource);
    if (!vs || !fs) { fallback(); return; }

    var program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { fallback(); return; }
    gl.useProgram(program);

    var buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var position = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    var resolutionLocation = gl.getUniformLocation(program, 'u_res');
    var timeLocation = gl.getUniformLocation(program, 'u_time');

    // Draw at a lower resolution than the screen. Smoke is soft, so it still looks fine.
    // If the device is slow (for example no graphics acceleration) the resolution drops automatically.
    var scale = window.innerWidth < 700 ? 0.3 : 0.4;
    var minScale = 0.1;

    function resize() {
        canvas.width = Math.max(2, Math.round(window.innerWidth * scale));
        canvas.height = Math.max(2, Math.round(window.innerHeight * scale));
        gl.viewport(0, 0, canvas.width, canvas.height);
    }

    function draw(seconds) {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform2f(resolutionLocation, canvas.width, canvas.height);
        gl.uniform1f(timeLocation, seconds);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    resize();
    window.addEventListener('resize', resize);

    var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
        draw(20); // one still frame, no movement
        window.addEventListener('resize', function () { draw(20); });
        return;
    }

    var start = performance.now();
    var last = 0;
    var slowTotal = 0;
    var slowCount = 0;

    function frame(now) {
        var gap = now - last;
        // About 30 frames per second is plenty for smoke and saves battery
        if (gap > 33) {
            last = now;
            draw((now - start) / 1000 + 20);

            // Check the real speed every 20 frames and lower the resolution if it is too slow
            if (gap < 1000) {
                slowTotal += gap;
                slowCount++;
                if (slowCount === 20) {
                    if (slowTotal / slowCount > 50 && scale > minScale) {
                        scale = Math.max(minScale, scale * 0.7);
                        resize();
                    }
                    slowTotal = 0;
                    slowCount = 0;
                }
            }
        }
        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
})();