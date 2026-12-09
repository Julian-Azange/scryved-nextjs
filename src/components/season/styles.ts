/**
 * CSS de la temporada. Va como texto dentro de los chunks diferidos y se inserta con
 * <style href precedence> (React 19), igual que las escenas de la ronda 8: no toca el CSS inicial.
 * Clases con prefijo `ssn-` (Tailwind no genera nada para ellas).
 * Ojo: Tailwind escanea también este código. Una palabra suelta que coincida con una utilidad (pasó
 * con la sombra de filtro escrita en un estilo en línea de un .tsx) se cuela en el CSS inicial. Dentro
 * de una declaración `propiedad:valor(` no la toma: las sombras de filtro van solo aquí.
 *
 * Reglas comunes:
 * - Solo se animan transform y opacity.
 * - Todas las animaciones viven dentro de `prefers-reduced-motion: no-preference`; con reduced motion
 *   se ven los estilos base (fotograma final) y lo que solo tiene sentido en movimiento se oculta.
 * - `html[data-ssn-hidden]` (pestaña oculta) pausa todo; `[data-ssn-off]` pausa un bloque fuera de pantalla.
 */

const EASE_OUT = 'cubic-bezier(0.16,1,0.3,1)';

export const BASE_CSS = `
html[data-ssn-hidden] [class*="ssn-"],html[data-ssn-hidden] [class*="ssn-"] *,[data-ssn-off],[data-ssn-off] *{animation-play-state:paused!important}

.ssn-stage,.ssn-bubble{--font-season:'Scryved Season Serif'}
.ssn-stage{position:absolute;inset:0;pointer-events:none}
.ssn-greet{position:absolute;left:0;right:0;bottom:clamp(64px,14vh,150px);display:flex;flex-direction:column;align-items:center;gap:.55rem;padding:0 1rem;text-align:center;pointer-events:none;color:#fff}
.ssn-headline{position:relative;margin:0;font-family:var(--font-season),Georgia,serif;font-weight:400;font-size:clamp(1.85rem,calc(4.2vw + 1.1rem),4rem);line-height:1.04;letter-spacing:-.01em;white-space:nowrap}
.ssn-word{display:inline-block;vertical-align:bottom;clip-path:inset(-.5em -.4em 0 -.4em);padding-bottom:.16em;margin-bottom:-.16em}
.ssn-word-in{display:inline-block}
.ssn-key{font-style:italic;padding-top:.36em;margin-top:-.36em;padding-left:.16em;margin-left:-.16em}
.ssn-greet-s,.ssn-year{font-family:var(--font-geist-mono),ui-monospace,monospace;font-size:clamp(10px,1vw,12px);font-weight:300;letter-spacing:.5em;text-transform:uppercase;color:rgba(255,255,255,.6);margin:0;padding-left:.5em}
.ssn-year{display:inline-flex;color:#d9f99d;letter-spacing:.6em}
.ssn-mask{display:inline-block;overflow:hidden;vertical-align:bottom}
.ssn-digit{display:inline-block}
.ssn-star{position:absolute;right:-.62em;top:-.12em;width:.42em;height:.42em;color:#a3e635}
.ssn-sky{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.ssn-flake{position:absolute;top:0;will-change:transform}
.ssn-flake i{display:block;border-radius:50%;background:radial-gradient(circle,#fff 0%,rgba(255,255,255,.65) 45%,rgba(255,255,255,0) 72%)}
.ssn-flake svg{display:block;color:#fff}
.ssn-fsvg{display:block}
.ssn-fsvg svg{width:100%;height:100%}
.ssn-far svg,.ssn-far i{filter:blur(.6px)}
.ssn-lginger{position:absolute;left:0;top:64%;transform-origin:0 0}
.ssn-gw{z-index:58;pointer-events:none}
.ssn-gp,.ssn-gi{display:block;width:100%;height:100%}
.ssn-gi svg{display:block;width:100%;height:100%;overflow:visible;filter:drop-shadow(0 3px 6px rgba(0,0,0,.45))}
.ssn-gbody{pointer-events:visiblePainted;cursor:pointer}
.ssn-gp{transform:translateY(100%)}
.ssn-arm{transform-box:view-box;transform-origin:51px 43px}
.ssn-bubble{position:fixed;z-index:61;padding:.3rem .75rem .38rem;border-radius:14px;background:#f7f2e8;color:#1a120b;font-family:var(--font-season),Georgia,serif;font-style:italic;font-size:18px;line-height:1.1;white-space:nowrap;pointer-events:none;box-shadow:0 8px 24px rgba(0,0,0,.4);opacity:0}
.ssn-bubble::after{content:"";position:absolute;width:10px;height:10px;background:#f7f2e8;transform:rotate(45deg)}
.ssn-bubble--bottom::after{left:14px;bottom:-4px}
.ssn-bubble--left::after{left:-4px;top:12px}
.ssn-bubble--right::after{right:-4px;top:12px}
.ssn-burst{position:absolute;width:0;height:0}
.ssn-ray{position:absolute;left:0;top:-1px;width:14px;height:2px;border-radius:1px;transform-origin:0 50%;opacity:0}
.ssn-core{position:absolute;left:-20px;top:-20px;width:40px;height:40px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.9),rgba(163,230,53,.35) 40%,transparent 70%);opacity:0}

.ssn-lights{position:absolute;inset:0;pointer-events:none;--led:22px}
.ssn-lights--m{--led:17px}
.ssn-lights .ssn-strand{position:absolute;inset:0}
.ssn-lights svg{position:absolute;left:0;top:0;overflow:visible}
.ssn-led{position:absolute;width:var(--led,14px);height:var(--led,14px);margin:calc(var(--led,14px) / -2) 0 0 calc(var(--led,14px) / -2);border-radius:50%;background:radial-gradient(circle,#fff 0 10%,var(--c) 22%,color-mix(in srgb,var(--c) 55%,transparent) 32%,color-mix(in srgb,var(--c) 18%,transparent) 50%,transparent 70%)}
.ssn-strobe{position:absolute;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;opacity:0;background:radial-gradient(circle,#fff 0 9%,rgba(255,255,255,.55) 20%,rgba(255,255,255,0) 62%)}
.ssn-mini{position:relative;display:block;height:14px;margin-top:.2rem;--led:13px}
.ssn-mini svg{position:absolute;left:0;top:0}

@media (max-height:520px){.ssn-greet{bottom:auto;top:max(12px,env(safe-area-inset-top))}}

@media (prefers-reduced-motion:reduce){.ssn-sky,.ssn-star,.ssn-lginger{display:none}}

@media (prefers-reduced-motion:no-preference){
@keyframes ssn-rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes ssn-grow{from{opacity:0;transform:scaleX(0)}to{opacity:.7;transform:none}}
@keyframes ssn-up{from{transform:translateY(105%)}to{transform:none}}
@keyframes ssn-fall{from{transform:translate3d(0,-6vh,0)}to{transform:translate3d(0,var(--fall,106vh),0)}}
@keyframes ssn-sway{from{transform:translateX(calc(var(--sx) * -1))}to{transform:translateX(var(--sx))}}
@keyframes ssn-spark{0%{opacity:0;transform:scale(.2) rotate(0)}35%{opacity:1;transform:scale(1) rotate(45deg)}100%{opacity:.55;transform:scale(.6) rotate(90deg)}}
@keyframes ssn-ray{0%{opacity:0;transform:rotate(var(--a)) translateX(4px) scaleX(.4)}12%{opacity:1}100%{opacity:0;transform:rotate(var(--a)) translateX(var(--r)) scaleX(1)}}
@keyframes ssn-core{0%{opacity:0;transform:scale(.2)}25%{opacity:1}100%{opacity:0;transform:scale(1.6)}}
.ssn-greet .ssn-greet-s{animation:ssn-rise .9s ${EASE_OUT} both}
@keyframes ssn-word{from{transform:translateY(118%) rotate(4deg)}to{transform:none}}
.ssn-word-in{animation:ssn-word 1s ${EASE_OUT} both}
.ssn-greet .ssn-digit{animation:ssn-up .75s ${EASE_OUT} both}
@keyframes ssn-spin{to{transform:rotate(360deg)}}
.ssn-spin{animation:ssn-spin var(--spin,15s) linear infinite}
@keyframes ssn-peek{0%{transform:translateY(100%)}14%{transform:translateY(18%)}84%{transform:translateY(18%)}100%{transform:translateY(100%)}}
@keyframes ssn-wave{0%,100%{transform:rotate(0)}50%{transform:rotate(-30deg)}}
@keyframes ssn-hop{0%,100%{transform:none}40%{transform:translateY(-12%)}}
@keyframes ssn-bubble{0%,18%{opacity:0;transform:var(--bt,translateY(0)) scale(.85)}26%,76%{opacity:1;transform:var(--bt,translateY(0)) scale(1)}84%,100%{opacity:0;transform:var(--bt,translateY(0)) scale(.9)}}
.ssn-gp{animation:ssn-peek 3.6s cubic-bezier(.45,0,.25,1) both}
.ssn-gp--loader{animation-duration:2.3s}
@keyframes ssn-away{from{transform:translateY(18%)}to{transform:translateY(100%)}}
.ssn-gp--away{animation:ssn-away .35s cubic-bezier(.4,0,1,1) both}
.ssn-arm{animation:ssn-wave .5s ease-in-out var(--wd,.6s) 3 both}
.ssn-ghop{animation:ssn-hop .45s ease-out both;--wd:.12s}
.ssn-bubble{animation:ssn-bubble 3.6s ease both}
.ssn-star{animation:ssn-spark 1s ${EASE_OUT} both}
.ssn-flake{animation:ssn-fall var(--d) linear both}
.ssn-flake>*{animation:ssn-sway var(--sw) ease-in-out infinite alternate both}
.ssn-ray{animation:ssn-ray 1s ${EASE_OUT} both}
.ssn-core{animation:ssn-core .7s ease-out both}
@keyframes ssn-strand{from{opacity:0;transform:translateY(-26px)}to{opacity:1;transform:none}}
@keyframes ssn-on{from{opacity:0}to{opacity:1}}
.ssn-strand{animation:ssn-strand .9s ${EASE_OUT} both}
@keyframes ssn-led-in{from{opacity:0}to{opacity:1}}
@keyframes ssn-chase{0%,42%{opacity:1}50%,92%{opacity:.16}100%{opacity:1}}
@keyframes ssn-rain{0%{opacity:1}12%{opacity:.85}40%,100%{opacity:.12}}
@keyframes ssn-strobe{0%,84%,89%,93%,100%{opacity:0}86%,91%{opacity:1}}
.ssn-strobe{animation:ssn-strobe 2s linear infinite}
}
`;

export const DECOR_CSS = `
.ssn-layer{position:fixed;inset:0;overflow:hidden;pointer-events:none;contain:strict}
.ssn-snow{z-index:30}
.ssn-fx{z-index:60}
.ssn-hat{position:absolute;z-index:3;pointer-events:none;transform:rotate(var(--rot,0deg));transform-origin:50% 90%}
.ssn-hat svg{display:block;width:100%;height:auto;overflow:visible;filter:drop-shadow(0 1px 1.5px rgba(0,0,0,.35))}
.ssn-garland{position:absolute;z-index:2;pointer-events:none;overflow:visible}
.ssn-garland circle{opacity:.9}
.ssn-pop{position:absolute;left:0;top:0;pointer-events:none;color:#fff}
.ssn-pop svg{display:block;width:100%;height:100%}
.ssn-dust{position:absolute;left:0;top:0;width:4px;height:4px;margin:-2px 0 0 -2px;border-radius:50%;background:radial-gradient(circle,#fff,rgba(255,255,255,0) 70%);pointer-events:none}
.ssn-toggle{position:fixed;z-index:35;right:max(10px,env(safe-area-inset-right));bottom:max(10px,env(safe-area-inset-bottom));width:44px;height:44px;display:flex;align-items:center;justify-content:center;border:0;padding:0;background:transparent;color:rgba(255,255,255,.55);cursor:pointer;-webkit-tap-highlight-color:transparent}
.ssn-toggle span{display:flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:999px;border:1px solid rgba(255,255,255,.1);background:rgba(5,5,5,.6);backdrop-filter:blur(8px);transition:color .3s,border-color .3s,background-color .3s}
.ssn-toggle:hover span{color:#fff;border-color:rgba(163,230,53,.4)}
.ssn-toggle[aria-pressed="true"] span{color:#a3e635;border-color:rgba(163,230,53,.3)}
.ssn-toggle:focus-visible{outline:none}
.ssn-toggle:focus-visible span{outline:2px solid #a3e635;outline-offset:2px}
.ssn-toggle svg{width:15px;height:15px}
.ssn-toggle[aria-pressed="false"] .ssn-strike{opacity:1}
.ssn-strike{opacity:0}
.ssn-foot{display:flex;align-items:center;justify-content:center;gap:.45rem;font-size:11px;color:rgba(255,255,255,.45);letter-spacing:.02em}
.ssn-foot svg{width:11px;height:11px;color:#a3e635;flex:none}
@media (min-width:768px){.ssn-foot{justify-content:flex-start}}

@media (prefers-reduced-motion:reduce){.ssn-layer,.ssn-toggle{display:none}}

@media (prefers-reduced-motion:no-preference){
@keyframes ssn-twinkle{0%,100%{opacity:.2}50%{opacity:1}}
@keyframes ssn-drop{from{opacity:0;transform:translateY(-8px) rotate(var(--rot,0deg))}to{opacity:1;transform:rotate(var(--rot,0deg))}}
@keyframes ssn-pop{0%{opacity:0;transform:translate(var(--x),var(--y)) scale(.2) rotate(0)}30%{opacity:1}100%{opacity:0;transform:translate(var(--x),var(--y)) translate(var(--dx),var(--dy)) scale(1) rotate(var(--spin,60deg))}}
.ssn-garland circle{animation:ssn-twinkle var(--tw,2.4s) ease-in-out infinite both}
.ssn-hat{animation:ssn-drop .7s ${EASE_OUT} var(--delay,0s) both}
.ssn-pop,.ssn-dust{animation:ssn-pop var(--life,.8s) ${EASE_OUT} both}
}
`;
