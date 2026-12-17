import { useEffect, useRef, useState } from "react";

const FRAGMENT_SHADER = `precision mediump float;
uniform vec2 res;uniform float t,e;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float no(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*no(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return v;}
void main(){
 vec2 u=(gl_FragCoord.xy*2.-res)/res.y;
 float d=length(u),a=atan(u.y,u.x);
 float w=sin(a*3.+t*1.7)*.5+sin(a*5.-t*2.3)*.3+sin(a*2.+t*1.1)*.4;
 float R=.72+w*(.018+.05*e);
 vec2 p=u*(1.4+.6*d*d);
 vec2 q=vec2(fbm(p+t*.23),fbm(p+vec2(5.2,1.3)-t*.19));
 vec2 r=vec2(fbm(p+3.*q+vec2(1.7,9.2)+t*.27),fbm(p+3.*q+vec2(8.3,2.8)-t*.21));
 float f=fbm(p+3.*r);
 vec3 c=mix(vec3(.04,.09,.24),vec3(.12,.36,.95),smoothstep(.25,.6,f));
 c=mix(c,vec3(.98,.35,.04),smoothstep(.45,.66,r.x));
 c=mix(c,vec3(1.,.96,.92),smoothstep(.55,.82,q.y*f*1.7));
 c=mix(c,vec3(.05,.11,.3),smoothstep(.55,.75,r.y)*.8);
 c+=vec3(1.)*pow(1.-abs(sin(f*14.+t)),9.)*.2;
 c+=mix(vec3(1.,.45,.1),vec3(.3,.55,1.),.5+.5*sin(a+t*.7))*pow(clamp(d/R,0.,1.),5.)*.8;
 c+=vec3(1.)*pow(max(0.,1.-length(u-vec2(-.24,.3))*2.6),3.)*.6;
 float in_=smoothstep(R+.008,R-.008,d);
 float glow=exp(-max(d-R,0.)*13.)*(.45+.3*e);
 for(int i=0;i<3;i++){float k=fract(t*.22+float(i)/3.);
  glow+=smoothstep(.012,0.,abs(d-R-k*.22-w*.012))*(1.-k)*e;}
 glow*=smoothstep(1.,.85,d);
 float al=clamp(in_+(1.-in_)*glow,0.,1.);
 vec3 col=c*in_+vec3(1.,.48,.15)*(1.-in_)*glow;
 gl_FragColor=vec4(min(col,vec3(al)),al);
}`;

const VERTEX_SHADER =
  "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";

export default function FsOrbCanvas({ voiceState, onClick, ariaLabel }) {
  const buttonRef = useRef(null);
  const canvasRef = useRef(null);
  const stateRef = useRef(voiceState);
  const [noGl, setNoGl] = useState(false);

  useEffect(() => {
    stateRef.current = voiceState;
  }, [voiceState]);

  useEffect(() => {
    const cv = canvasRef.current;
    const btn = buttonRef.current;
    if (!cv || !btn) return undefined;

    const gl = cv.getContext("webgl", { premultipliedAlpha: true });
    if (!gl) {
      Promise.resolve().then(() => setNoGl(true));
      return undefined;
    }

    const vs = gl.createShader(gl.VERTEX_SHADER);
    gl.shaderSource(vs, VERTEX_SHADER);
    gl.compileShader(vs);

    const fs = gl.createShader(gl.FRAGMENT_SHADER);
    gl.shaderSource(fs, FRAGMENT_SHADER);
    gl.compileShader(fs);

    const pr = gl.createProgram();
    gl.attachShader(pr, vs);
    gl.attachShader(pr, fs);
    gl.linkProgram(pr);

    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(pr);
      Promise.resolve().then(() => setNoGl(true));
      return undefined;
    }

    gl.useProgram(pr);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );

    const loc = gl.getAttribLocation(pr, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(pr, "res");
    const uTime = gl.getUniformLocation(pr, "t");
    const uEnergy = gl.getUniformLocation(pr, "e");

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const slow = reducedMotion ? 0.25 : 1;

    const anim = {
      t: 0,
      e: 0,
      b: 0,
      last: 0,
      rafId: 0,
    };

    function draw(ms) {
      const dt = Math.min((ms - anim.last) / 1000, 0.05);
      anim.last = ms;
      const curState = stateRef.current;

      const goal =
        curState === "listen"
          ? 0.65 + 0.35 * Math.sin(ms / 110) * Math.sin(ms / 290)
          : curState === "think"
            ? 0.5
            : 0;

      anim.e += (goal - anim.e) * 0.1;

      const beat =
        curState === "listen" && slow === 1
          ? 0.13 *
            Math.pow(Math.abs(Math.sin(ms / 230)), 4) *
            (0.7 + 0.3 * Math.sin(ms / 610))
          : 0;
      anim.b += (beat - anim.b) * 0.35;
      btn.style.transform = `scale(${1 + anim.b})`;

      const speedMul =
        curState === "think" ? 2.6 : curState === "listen" ? 1.6 : 0.8;
      anim.t += dt * slow * speedMul;

      const s = Math.round(cv.clientWidth * Math.min(window.devicePixelRatio || 1, 2));
      if (s && cv.width !== s) {
        cv.width = s;
        cv.height = s;
        gl.viewport(0, 0, s, s);
      }

      gl.uniform2f(uRes, cv.width, cv.height);
      gl.uniform1f(uTime, anim.t);
      gl.uniform1f(uEnergy, anim.e);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      anim.rafId = requestAnimationFrame(draw);
    }

    anim.rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(anim.rafId);
      gl.deleteBuffer(buf);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(pr);
    };
  }, []);

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={`fs-agent-orb ${noGl ? "nogl" : ""}`}
    >
      <canvas ref={canvasRef} />
    </button>
  );
}
