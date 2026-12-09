/**
 * CSS de la temporada. Va como texto dentro de los chunks diferidos y se inserta con
 * <style href precedence> (React 19), igual que las escenas de la ronda 8: no toca el CSS inicial.
 * Clases con prefijo `ssn-` (Tailwind no genera nada para ellas).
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

.ssn-stage{position:absolute;inset:0;pointer-events:none}
.ssn-greet{position:absolute;left:0;right:0;bottom:clamp(76px,17vh,170px);display:flex;flex-direction:column;align-items:center;gap:.6rem;padding:0 1.5rem;text-align:center;pointer-events:none;color:#fff}
.ssn-greet-row{position:relative;display:inline-flex;align-items:center;gap:.85rem}
.ssn-greet-t{font-weight:300;font-size:clamp(1.05rem,2.3vw,1.55rem);line-height:1.2;letter-spacing:.04em}
.ssn-greet-s{font-family:var(--font-geist-mono),ui-monospace,monospace;font-size:10px;font-weight:300;letter-spacing:.38em;text-transform:uppercase;color:rgba(255,255,255,.55)}
.ssn-line{display:block;width:clamp(18px,3vw,34px);height:1px;background:#a3e635;opacity:.7}
.ssn-year{display:inline-flex;margin-left:.3em;color:#a3e635;font-weight:400;font-size:1.18em;line-height:1}
.ssn-mask{display:inline-block;overflow:hidden;vertical-align:bottom;padding:0 .01em}
.ssn-digit{display:inline-block}
.ssn-underline{display:block;width:100%;height:1px;margin-top:.35rem;background:linear-gradient(90deg,transparent,#a3e635,transparent)}
.ssn-star{position:absolute;right:-1.5em;top:-.8em;width:1.15em;height:1.15em;color:#a3e635}
.ssn-sky{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.ssn-flake{position:absolute;top:0;will-change:transform}
.ssn-flake i{display:block;border-radius:50%;background:radial-gradient(circle,#fff 0%,rgba(255,255,255,.65) 45%,rgba(255,255,255,0) 72%)}
.ssn-flake svg{display:block;color:#fff}
.ssn-burst{position:absolute;width:0;height:0}
.ssn-ray{position:absolute;left:0;top:-1px;width:14px;height:2px;border-radius:1px;transform-origin:0 50%;opacity:0}
.ssn-core{position:absolute;left:-20px;top:-20px;width:40px;height:40px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.9),rgba(163,230,53,.35) 40%,transparent 70%);opacity:0}

.ssn-lights{position:absolute;left:0;top:0;overflow:visible;pointer-events:none}
.ssn-mini{display:block;overflow:visible;margin-top:.15rem}
.ssn-glint{opacity:0;transform-box:fill-box;transform-origin:50% 50%}
.ssn-lgt-c{opacity:0}
.ssn-lgt-c0{opacity:1}

@media (max-height:520px){.ssn-greet{bottom:auto;top:max(12px,env(safe-area-inset-top))}}

@media (prefers-reduced-motion:reduce){.ssn-sky,.ssn-star{display:none}}

@media (prefers-reduced-motion:no-preference){
@keyframes ssn-rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes ssn-grow{from{opacity:0;transform:scaleX(0)}to{opacity:.7;transform:none}}
@keyframes ssn-up{from{transform:translateY(105%)}to{transform:none}}
@keyframes ssn-fall{from{transform:translate3d(0,-6vh,0)}to{transform:translate3d(0,var(--fall,106vh),0)}}
@keyframes ssn-sway{from{transform:translateX(calc(var(--sx) * -1))}to{transform:translateX(var(--sx))}}
@keyframes ssn-spark{0%{opacity:0;transform:scale(.2) rotate(0)}35%{opacity:1;transform:scale(1) rotate(45deg)}100%{opacity:.55;transform:scale(.6) rotate(90deg)}}
@keyframes ssn-ray{0%{opacity:0;transform:rotate(var(--a)) translateX(4px) scaleX(.4)}12%{opacity:1}100%{opacity:0;transform:rotate(var(--a)) translateX(var(--r)) scaleX(1)}}
@keyframes ssn-core{0%{opacity:0;transform:scale(.2)}25%{opacity:1}100%{opacity:0;transform:scale(1.6)}}
.ssn-greet .ssn-greet-t,.ssn-greet .ssn-greet-s{animation:ssn-rise .9s ${EASE_OUT} both}
.ssn-greet .ssn-line{animation:ssn-grow .9s ${EASE_OUT} both}
.ssn-greet .ssn-digit{animation:ssn-up .75s ${EASE_OUT} both}
.ssn-greet .ssn-underline{animation:ssn-grow 1s ${EASE_OUT} both}
.ssn-star{animation:ssn-spark 1s ${EASE_OUT} both}
.ssn-flake{animation:ssn-fall var(--d) linear both}
.ssn-flake>*{animation:ssn-sway var(--sw) ease-in-out infinite alternate both}
.ssn-ray{animation:ssn-ray 1s ${EASE_OUT} both}
.ssn-core{animation:ssn-core .7s ease-out both}
@keyframes ssn-strand{from{opacity:0;transform:translateY(-26px)}to{opacity:1;transform:none}}
@keyframes ssn-on{from{opacity:0}to{opacity:1}}
@keyframes ssn-cycle{0%{opacity:0}8%{opacity:1}33%{opacity:1}41%{opacity:0}100%{opacity:0}}
.ssn-strand{animation:ssn-strand .9s ${EASE_OUT} both}
.ssn-lgt-on{animation:ssn-on .45s ease-out both}
.ssn-lgt-c{animation:ssn-cycle var(--cyc) linear infinite both}
@keyframes ssn-glint{0%,78%,100%{opacity:0;transform:scale(.2) rotate(0)}86%{opacity:.95;transform:scale(1) rotate(45deg)}}
.ssn-glint{animation:ssn-glint 2.8s ease-in-out infinite both}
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
