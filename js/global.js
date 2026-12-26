(function(){var e=`1.3.30`;function t(e,t,n){return Math.max(e,Math.min(t,n))}function n(e,t,n){return(1-n)*e+n*t}function r(e,t,r,i){return n(e,t,1-Math.exp(-r*i))}function i(e,t){return(e%t+t)%t}var a=class{isRunning=!1;value=0;from=0;to=0;currentTime=0;lerp;duration;easing;onUpdate;advance(e){if(!this.isRunning)return;let n=!1;if(this.duration&&this.easing){this.currentTime+=e;let r=t(0,this.currentTime/this.duration,1);n=r>=1;let i=n?1:this.easing(r);this.value=this.from+(this.to-this.from)*i}else this.lerp?(this.value=r(this.value,this.to,this.lerp*60,e),Math.abs(this.to-this.value)<.05&&(this.value=this.to,n=!0)):(this.value=this.to,n=!0);n&&this.stop(),this.onUpdate?.(this.value,n)}stop(){this.isRunning=!1}fromTo(e,t,{lerp:n,duration:r,easing:i,onStart:a,onUpdate:o}){this.from=this.value=e,this.to=t,this.lerp=n,this.duration=r,this.easing=i,this.currentTime=0,this.isRunning=!0,a?.(),this.onUpdate=o}};function o(e,t){let n;return function(...r){clearTimeout(n),n=setTimeout(()=>{n=void 0,e.apply(this,r)},t)}}var s=class{wrapper;content;width=0;height=0;scrollHeight=0;scrollWidth=0;debouncedResize;wrapperResizeObserver;contentResizeObserver;constructor(e,t,{autoResize:n=!0,debounce:r=250}={}){this.wrapper=e,this.content=t,n&&(this.debouncedResize=o(this.resize,r),this.wrapper instanceof Window?window.addEventListener(`resize`,this.debouncedResize):(this.wrapperResizeObserver=new ResizeObserver(this.debouncedResize),this.wrapperResizeObserver.observe(this.wrapper)),this.contentResizeObserver=new ResizeObserver(this.debouncedResize),this.contentResizeObserver.observe(this.content)),this.resize()}destroy(){this.wrapperResizeObserver?.disconnect(),this.contentResizeObserver?.disconnect(),this.wrapper===window&&this.debouncedResize&&window.removeEventListener(`resize`,this.debouncedResize)}resize=()=>{this.onWrapperResize(),this.onContentResize()};onWrapperResize=()=>{this.wrapper instanceof Window?(this.width=window.innerWidth,this.height=window.innerHeight):(this.width=this.wrapper.clientWidth,this.height=this.wrapper.clientHeight)};onContentResize=()=>{this.wrapper instanceof Window?(this.scrollHeight=this.content.scrollHeight,this.scrollWidth=this.content.scrollWidth):(this.scrollHeight=this.wrapper.scrollHeight,this.scrollWidth=this.wrapper.scrollWidth)};get limit(){return{x:this.scrollWidth-this.width,y:this.scrollHeight-this.height}}},c=class{events={};emit(e,...t){let n=this.events[e]||[];for(let e=0,r=n.length;e<r;e++)n[e]?.(...t)}on(e,t){return this.events[e]?this.events[e].push(t):this.events[e]=[t],()=>{this.events[e]=this.events[e]?.filter(e=>t!==e)}}off(e,t){this.events[e]=this.events[e]?.filter(e=>t!==e)}destroy(){this.events={}}};let l={passive:!1};function u(e,t){return e===1?16.666666666666668:e===2?t:1}var d=class{element;options;touchStart={x:0,y:0};lastDelta={x:0,y:0};window={width:0,height:0};emitter=new c;constructor(e,t={wheelMultiplier:1,touchMultiplier:1}){this.element=e,this.options=t,window.addEventListener(`resize`,this.onWindowResize),this.onWindowResize(),this.element.addEventListener(`wheel`,this.onWheel,l),this.element.addEventListener(`touchstart`,this.onTouchStart,l),this.element.addEventListener(`touchmove`,this.onTouchMove,l),this.element.addEventListener(`touchend`,this.onTouchEnd,l)}on(e,t){return this.emitter.on(e,t)}destroy(){this.emitter.destroy(),window.removeEventListener(`resize`,this.onWindowResize),this.element.removeEventListener(`wheel`,this.onWheel,l),this.element.removeEventListener(`touchstart`,this.onTouchStart,l),this.element.removeEventListener(`touchmove`,this.onTouchMove,l),this.element.removeEventListener(`touchend`,this.onTouchEnd,l)}onTouchStart=e=>{let{clientX:t,clientY:n}=e.targetTouches?e.targetTouches[0]:e;this.touchStart.x=t,this.touchStart.y=n,this.lastDelta={x:0,y:0},this.emitter.emit(`scroll`,{deltaX:0,deltaY:0,event:e})};onTouchMove=e=>{let{clientX:t,clientY:n}=e.targetTouches?e.targetTouches[0]:e,r=-(t-this.touchStart.x)*this.options.touchMultiplier,i=-(n-this.touchStart.y)*this.options.touchMultiplier;this.touchStart.x=t,this.touchStart.y=n,this.lastDelta={x:r,y:i},this.emitter.emit(`scroll`,{deltaX:r,deltaY:i,event:e})};onTouchEnd=e=>{this.emitter.emit(`scroll`,{deltaX:this.lastDelta.x,deltaY:this.lastDelta.y,event:e})};onWheel=e=>{let{deltaX:t,deltaY:n,deltaMode:r}=e,i=u(r,this.window.width),a=u(r,this.window.height);t*=i,n*=a,t*=this.options.wheelMultiplier,n*=this.options.wheelMultiplier,this.emitter.emit(`scroll`,{deltaX:t,deltaY:n,event:e})};onWindowResize=()=>{this.window={width:window.innerWidth,height:window.innerHeight}}};let f=e=>Math.min(1,1.001-2**(-10*e)),p=/* @__PURE__ */ new WeakMap;var m=class n{_isScrolling=!1;_isStopped=!1;_isLocked=!1;_isManuallyLocked=!1;_preventNextNativeScrollEvent=!1;_resetVelocityTimeout=null;_rafId=null;_isDraggingSelection=!1;nestedInstances=/* @__PURE__ */ new Set;_nestedSweepFrame=0;_adopter=null;reducedMotionMediaQuery=window.matchMedia(`(prefers-reduced-motion: reduce)`);isTouching;isIos;time=0;userData={};lastVelocity=0;velocity=0;direction=0;options;targetScroll;animatedScroll;animate=new a;emitter=new c;dimensions;virtualScroll;static get(e){return p.get(e)}constructor({wrapper:t=window,content:n=document.documentElement,eventsTarget:r=t,smoothWheel:i=!0,syncTouch:a=!1,syncTouchLerp:o=.075,touchInertiaExponent:c=1.7,duration:l,easing:u,lerp:m=.1,infinite:h=!1,orientation:g=`vertical`,gestureOrientation:_=g===`horizontal`?`both`:`vertical`,touchMultiplier:v=1,wheelMultiplier:y=1,autoResize:b=!0,prevent:x,virtualScroll:S,overscroll:C=!0,autoRaf:w=!1,anchors:T=!1,autoToggle:E=!1,allowNestedScroll:D=!1,__experimental__naiveDimensions:O=!1,naiveDimensions:k=O,stopInertiaOnNavigate:A=!1,respectReducedMotion:j=!0}={}){window.lenisVersion=e,window.lenis||(window.lenis={}),window.lenis.version=e,g===`horizontal`&&(window.lenis.horizontal=!0),a===!0&&(window.lenis.touch=!0),this.isIos=/(iPad|iPhone|iPod)/g.test(navigator.userAgent),t&&t!==document.documentElement||(t=window),typeof l==`number`&&typeof u!=`function`?u=f:typeof u==`function`&&typeof l!=`number`&&(l=1),this.options={wrapper:t,content:n,eventsTarget:r,smoothWheel:i,syncTouch:a,syncTouchLerp:o,touchInertiaExponent:c,duration:l,easing:u,lerp:m,infinite:h,gestureOrientation:_,orientation:g,touchMultiplier:v,wheelMultiplier:y,autoResize:b,prevent:x,virtualScroll:S,overscroll:C,autoRaf:w,anchors:T,autoToggle:E,allowNestedScroll:D,naiveDimensions:k,stopInertiaOnNavigate:A,respectReducedMotion:j},this.dimensions=new s(t,n,{autoResize:b}),this.updateClassName(),this.targetScroll=this.animatedScroll=this.actualScroll,this.options.wrapper.addEventListener(`scroll`,this.onNativeScroll),this.options.wrapper.addEventListener(`scrollend`,this.onScrollEnd,{capture:!0}),(this.options.anchors||this.options.stopInertiaOnNavigate)&&this.options.wrapper.addEventListener(`click`,this.onClick),this.options.wrapper.addEventListener(`pointerdown`,this.onPointerDown),this.virtualScroll=new d(r,{touchMultiplier:v,wheelMultiplier:y}),this.virtualScroll.on(`scroll`,this.onVirtualScroll),this.options.autoToggle&&(this.checkOverflow(),this.rootElement.addEventListener(`transitionend`,this.onTransitionEnd)),p.set(this.rootElement,this)}destroy(){for(let e of this.nestedInstances)e.destroy();this.nestedInstances.clear(),p.get(this.rootElement)===this&&p.delete(this.rootElement),this.emitter.destroy(),this._resetVelocityTimeout!==null&&(clearTimeout(this._resetVelocityTimeout),this._resetVelocityTimeout=null),this.options.wrapper.removeEventListener(`scroll`,this.onNativeScroll),this.options.wrapper.removeEventListener(`scrollend`,this.onScrollEnd,{capture:!0}),this.options.wrapper.removeEventListener(`pointerdown`,this.onPointerDown),(this.options.anchors||this.options.stopInertiaOnNavigate)&&this.options.wrapper.removeEventListener(`click`,this.onClick),this.options.autoToggle&&this.rootElement.removeEventListener(`transitionend`,this.onTransitionEnd),this.virtualScroll.destroy(),this.dimensions.destroy(),this.cleanUpClassName(),this._rafId&&cancelAnimationFrame(this._rafId)}on(e,t){return this.emitter.on(e,t)}off(e,t){return this.emitter.off(e,t)}onScrollEnd=e=>{e instanceof CustomEvent||(this.isScrolling===`smooth`||this.isScrolling===!1)&&e.stopPropagation()};dispatchScrollendEvent=()=>{this.options.wrapper.dispatchEvent(new CustomEvent(`scrollend`,{bubbles:this.options.wrapper===window,detail:{lenisScrollEnd:!0}}))};get overflow(){let e=this.isHorizontal?`overflow-x`:`overflow-y`;return getComputedStyle(this.rootElement)[e]}checkOverflow(){[`hidden`,`clip`].includes(this.overflow)?this.internalStop():this.internalStart()}onTransitionEnd=e=>{e.propertyName?.includes(`overflow`)&&e.target===this.rootElement&&this.checkOverflow()};setScroll(e){this.isHorizontal?this.options.wrapper.scrollTo({left:e,behavior:`instant`}):this.options.wrapper.scrollTo({top:e,behavior:`instant`})}onClick=e=>{let t=e.composedPath().filter(e=>e instanceof HTMLAnchorElement&&e.href).map(e=>new URL(e.href)),n=new URL(window.location.href);if(this.options.anchors){let e=t.find(e=>n.host===e.host&&n.pathname===e.pathname&&e.hash);if(e){let t=typeof this.options.anchors==`object`&&this.options.anchors?this.options.anchors:void 0,n=decodeURIComponent(e.hash);this.scrollTo(n,t);return}}this.options.stopInertiaOnNavigate&&t.some(e=>n.host===e.host&&n.pathname!==e.pathname)&&this.internalReset()};onPointerDown=e=>{e.button===1&&this.internalReset()};isTouchOnSelectionHandle(e){let t=window.getSelection();if(!t||t.isCollapsed||t.rangeCount===0)return!1;let n=e.targetTouches[0]??e.changedTouches[0];if(!n)return!1;let r=t.getRangeAt(0).getClientRects();if(r.length===0)return!1;let i=r[0],a=r[r.length-1],o=Math.hypot(n.clientX-i.left,n.clientY-i.top)<=40,s=Math.hypot(n.clientX-a.right,n.clientY-a.bottom)<=40;return o||s}onVirtualScroll=e=>{if(typeof this.options.virtualScroll==`function`&&this.options.virtualScroll(e)===!1)return;let{deltaX:t,deltaY:n,event:r}=e;if(this.emitter.emit(`virtual-scroll`,{deltaX:t,deltaY:n,event:r}),r.ctrlKey||r.lenisStopPropagation)return;let i=r.type.includes(`touch`),a=r.type.includes(`wheel`);if(i&&this.isIos&&(r.type===`touchstart`&&(this._isDraggingSelection=this.isTouchOnSelectionHandle(r)),this._isDraggingSelection)){r.type===`touchend`&&(this._isDraggingSelection=!1);return}this.isTouching=r.type===`touchstart`||r.type===`touchmove`;let o=t===0&&n===0;if(this.options.syncTouch&&i&&r.type===`touchstart`&&o&&!this.isStopped&&!this.isLocked){this.internalReset();return}let s=this.options.gestureOrientation===`vertical`&&n===0||this.options.gestureOrientation===`horizontal`&&t===0,c=this.options.allowNestedScroll===`smooth`;if(o||s&&!c)return;let l=Math.abs(t)>=Math.abs(n)?`horizontal`:`vertical`;if(this._adopter&&l!==(this.isHorizontal?`horizontal`:`vertical`))return;let u=r.composedPath();u=u.slice(0,u.indexOf(this.rootElement));let d=this.options.prevent,f=e=>typeof d==`function`&&d?.(e)||e.hasAttribute?.(`data-lenis-prevent`)||l===`vertical`&&e.hasAttribute?.(`data-lenis-prevent-vertical`)||l===`horizontal`&&e.hasAttribute?.(`data-lenis-prevent-horizontal`)||i&&e.hasAttribute?.(`data-lenis-prevent-touch`)||a&&e.hasAttribute?.(`data-lenis-prevent-wheel`),p=u.find(e=>e instanceof HTMLElement&&(f(e)||this.options.allowNestedScroll&&this.hasNestedScroll(e,{deltaX:t,deltaY:n})));if(p){c&&(a&&this.options.smoothWheel||i&&this.options.syncTouch)&&!u.slice(u.indexOf(p)).some(e=>e instanceof HTMLElement&&f(e))&&this.isNestedAdoptable(p)&&this.adoptNestedScroller(p,e);return}if(s)return;let m=this.options.syncTouch&&i||this.options.smoothWheel&&a,h=!m&&r.type===`touchmove`&&!r.cancelable;if(this.isStopped||this.isLocked&&!h){r.cancelable&&r.preventDefault();return}if(!m){this.isScrolling=`native`,this.isLocked=!1,this.animate.stop(),this.settleNativeScrollLater(),r.lenisStopPropagation=!0;return}let g=n;this.options.gestureOrientation===`both`?g=Math.abs(n)>Math.abs(t)?n:t:this.options.gestureOrientation===`horizontal`&&(g=t),(!this.options.overscroll||this.options.infinite||this.options.wrapper!==window&&this.limit>0&&(this.animatedScroll>0&&this.animatedScroll<this.limit||this.animatedScroll===0&&(this._adopter?g:n)>0||this.animatedScroll===this.limit&&(this._adopter?g:n)<0))&&(r.lenisStopPropagation=!0),r.cancelable&&r.preventDefault();let _=i&&this.options.syncTouch,v=i&&r.type===`touchend`;v&&(g=Math.sign(g)*Math.abs(this.velocity)**this.options.touchInertiaExponent),this.scrollTo(this.targetScroll+g,{programmatic:!1,..._?{lerp:v?this.options.syncTouchLerp:1}:{lerp:this.options.lerp,duration:this.options.duration,easing:this.options.easing}})};resize(){this.sweepNestedInstances(),this.dimensions.resize(),this.animatedScroll=this.targetScroll=this.actualScroll,this.emit()}emit(){this.emitter.emit(`scroll`,this)}onNativeScroll=()=>{if(this._resetVelocityTimeout!==null&&(clearTimeout(this._resetVelocityTimeout),this._resetVelocityTimeout=null),this._preventNextNativeScrollEvent)this._preventNextNativeScrollEvent=!1;else if(this.isScrolling===!1||this.isScrolling===`native`){let e=this.animatedScroll;this.animatedScroll=this.targetScroll=this.actualScroll,this.lastVelocity=this.velocity,this.velocity=this.animatedScroll-e,this.direction=Math.sign(this.animatedScroll-e),this.isStopped||(this.isScrolling=`native`),this.emit(),this.settleNativeScrollLater()}};settleNativeScrollLater(){this._resetVelocityTimeout!==null&&clearTimeout(this._resetVelocityTimeout),this._resetVelocityTimeout=setTimeout(()=>{this._resetVelocityTimeout=null,this.isScrolling!==`smooth`&&(this.isScrolling!==!1||this.velocity!==0)&&(this.lastVelocity=this.velocity,this.velocity=0,this.isScrolling=!1,this.emit())},400)}internalReset(){this.isLocked=!1,this.isScrolling=!1,this.animatedScroll=this.targetScroll=this.actualScroll,this.lastVelocity=this.velocity=0,this.animate.stop()}reset(){this.internalReset(),this.emit()}start(){this.isStopped&&(this.options.autoToggle?this.rootElement.style.removeProperty(`overflow`):this.internalStart())}internalStart(){this.isStopped&&(this.internalReset(),this.isStopped=!1,this.emit())}stop(){this.isStopped||(this.options.autoToggle?this.rootElement.style.setProperty(`overflow`,`clip`):this.internalStop())}internalStop(){this.isStopped||(this.internalReset(),this.isStopped=!0,this.emit())}lock(){this._isManuallyLocked=!0,this.updateClassName()}unlock(){this._isManuallyLocked=!1,this._isLocked=!1,this.updateClassName()}raf=e=>{let t=this.time||e;if(this.time=e,this.animate.advance((e-t)*.001),this.nestedInstances.size>0){for(let n of this.nestedInstances)n.time=t,n.raf(e);++this._nestedSweepFrame>=60&&(this._nestedSweepFrame=0,this.sweepNestedInstances())}this.options.autoRaf&&(this._rafId=this.isAnimating?requestAnimationFrame(this.raf):null)};get isAnimating(){if(this.animate.isRunning)return!0;for(let e of this.nestedInstances)if(e.isAnimating)return!0;return!1}startRaf(){if(this._adopter)return this._adopter.startRaf();this.options.autoRaf&&this._rafId===null&&(this._rafId=requestAnimationFrame(e=>{this.time=e-1e3/60,this.raf(e)}))}scrollTo(e,{offset:n=0,immediate:r=!1,lock:i=!1,programmatic:a=!0,lerp:o=a?this.options.lerp:void 0,duration:s=a?this.options.duration:void 0,easing:c=a?this.options.easing:void 0,onStart:l,onComplete:u,force:d=!1,userData:p}={}){if(this.prefersReducedMotion&&(a?r=!0:(o=1,s=void 0,c=void 0)),(this.isStopped||this._isLocked)&&!d)return;let m=e,h=n;if(typeof m==`string`&&[`top`,`left`,`start`,`#`].includes(m))m=0;else if(typeof m==`string`&&[`bottom`,`right`,`end`].includes(m))m=this.limit;else{let e=null;if(typeof m==`string`?(e=m.startsWith(`#`)?document.getElementById(m.slice(1)):document.querySelector(m),e||(m===`#top`?m=0:console.warn(`Lenis: Target not found`,m))):m instanceof Element&&(e=m),e){if(this.options.wrapper!==window){let e=this.rootElement.getBoundingClientRect();h-=this.isHorizontal?e.left:e.top}let t=e.getBoundingClientRect(),n=getComputedStyle(e),r=this.isHorizontal?Number.parseFloat(n.scrollMarginLeft):Number.parseFloat(n.scrollMarginTop),i=getComputedStyle(this.rootElement),a=this.isHorizontal?Number.parseFloat(i.scrollPaddingLeft):Number.parseFloat(i.scrollPaddingTop);m=(this.isHorizontal?t.left:t.top)+this.animatedScroll-(Number.isNaN(r)?0:r)-(Number.isNaN(a)?0:a)}}if(typeof m==`number`){if(m+=h,this.options.infinite){if(a){this.targetScroll=this.animatedScroll=this.scroll;let e=m-this.animatedScroll;e>this.limit/2?m-=this.limit:e<-this.limit/2&&(m+=this.limit)}}else m=t(0,m,this.limit);m===this.targetScroll?(l?.(this),u?.(this)):(this.userData=p??{},r?(this.animatedScroll=this.targetScroll=m,this.setScroll(this.scroll),this.internalReset(),this.preventNextNativeScrollEvent(),this.emit(),u?.(this),this.userData={},requestAnimationFrame(()=>{this.dispatchScrollendEvent()})):(a||(this.targetScroll=m),typeof s==`number`&&typeof c!=`function`?c=f:typeof c==`function`&&typeof s!=`number`&&(s=1),this.animate.fromTo(this.animatedScroll,m,{duration:s,easing:c,lerp:o,onStart:()=>{i&&(this.isLocked=!0),this.isScrolling=`smooth`,l?.(this)},onUpdate:(e,t)=>{this.isScrolling=`smooth`,this.lastVelocity=this.velocity,this.velocity=e-this.animatedScroll,this.direction=Math.sign(this.velocity),this.animatedScroll=e,this.setScroll(this.scroll),a&&(this.targetScroll=e),t||this.emit(),t&&(this.internalReset(),this.emit(),u?.(this),this.userData={},requestAnimationFrame(()=>{this.dispatchScrollendEvent()}),this.preventNextNativeScrollEvent())}}),this.startRaf()))}}preventNextNativeScrollEvent(){this._preventNextNativeScrollEvent=!0,requestAnimationFrame(()=>{this._preventNextNativeScrollEvent=!1})}sweepNestedInstances(){for(let e of this.nestedInstances)e.rootElement.isConnected||(this.nestedInstances.delete(e),e.destroy())}isNestedAdoptable(e){return!(p.has(e)||e instanceof HTMLInputElement||e instanceof HTMLTextAreaElement||e instanceof HTMLSelectElement||e.isContentEditable)}adoptNestedScroller(e,t){let r=getComputedStyle(e),i=[`auto`,`overlay`,`scroll`].includes(r.overflowX)&&e.scrollWidth>e.clientWidth,a=[`auto`,`overlay`,`scroll`].includes(r.overflowY)&&e.scrollHeight>e.clientHeight,o=i&&!a?`horizontal`:`vertical`,s=window.lenis?.horizontal,c=new n({wrapper:e,content:e.firstElementChild??e,eventsTarget:e,orientation:o,gestureOrientation:o,smoothWheel:this.options.smoothWheel,syncTouch:this.options.syncTouch,syncTouchLerp:this.options.syncTouchLerp,touchInertiaExponent:this.options.touchInertiaExponent,duration:this.options.duration,easing:this.options.easing,lerp:this.options.lerp,touchMultiplier:this.options.touchMultiplier,wheelMultiplier:this.options.wheelMultiplier,autoResize:this.options.autoResize,prevent:this.options.prevent,overscroll:this.options.overscroll,allowNestedScroll:this.options.allowNestedScroll,naiveDimensions:this.options.naiveDimensions,respectReducedMotion:this.options.respectReducedMotion,infinite:!1,anchors:!1,autoToggle:!1,stopInertiaOnNavigate:!1,autoRaf:!1});c._adopter=this,window.lenis&&(window.lenis.horizontal=s),this.nestedInstances.add(c),t.event.type.includes(`touch`)&&(c.virtualScroll.touchStart.x=this.virtualScroll.touchStart.x,c.virtualScroll.touchStart.y=this.virtualScroll.touchStart.y,c.virtualScroll.lastDelta.x=this.virtualScroll.lastDelta.x,c.virtualScroll.lastDelta.y=this.virtualScroll.lastDelta.y),c.onVirtualScroll(t)}hasNestedScroll(e,{deltaX:t,deltaY:n}){let r=Date.now();e._lenis||={};let i=e._lenis,a,o,s,c,l,u,d,f,p,m;if(r-(i.time??0)>2e3){i.time=Date.now();let t=window.getComputedStyle(e);if(i.computedStyle=t,a=[`auto`,`overlay`,`scroll`].includes(t.overflowX),o=[`auto`,`overlay`,`scroll`].includes(t.overflowY),l=[`auto`].includes(t.overscrollBehaviorX),u=[`auto`].includes(t.overscrollBehaviorY),i.hasOverflowX=a,i.hasOverflowY=o,!(a||o))return!1;d=e.scrollWidth,f=e.scrollHeight,p=e.clientWidth,m=e.clientHeight,s=d>p,c=f>m,i.isScrollableX=s,i.isScrollableY=c,i.scrollWidth=d,i.scrollHeight=f,i.clientWidth=p,i.clientHeight=m,i.hasOverscrollBehaviorX=l,i.hasOverscrollBehaviorY=u}else s=i.isScrollableX,c=i.isScrollableY,a=i.hasOverflowX,o=i.hasOverflowY,d=i.scrollWidth,f=i.scrollHeight,p=i.clientWidth,m=i.clientHeight,l=i.hasOverscrollBehaviorX,u=i.hasOverscrollBehaviorY;if(!(a&&s||o&&c))return!1;let h=Math.abs(t)>=Math.abs(n)?`horizontal`:`vertical`,g,_,v,y,b,x;if(h===`horizontal`)g=Math.round(e.scrollLeft),_=d-p,v=t,y=a,b=s,x=l;else if(h===`vertical`)g=Math.round(e.scrollTop),_=f-m,v=n,y=o,b=c,x=u;else return!1;return!x&&(g>=_||g<=0)||(v>0?g<_:g>0)&&y&&b}get rootElement(){return this.options.wrapper===window?document.documentElement:this.options.wrapper}get limit(){return this.options.naiveDimensions?this.isHorizontal?this.rootElement.scrollWidth-this.rootElement.clientWidth:this.rootElement.scrollHeight-this.rootElement.clientHeight:this.dimensions.limit[this.isHorizontal?`x`:`y`]}get isHorizontal(){return this.options.orientation===`horizontal`}get actualScroll(){let e=this.options.wrapper;return this.isHorizontal?e.scrollX??e.scrollLeft:e.scrollY??e.scrollTop}get scroll(){return this.options.infinite?i(this.animatedScroll,this.limit):this.animatedScroll}get progress(){return this.limit===0?1:this.scroll/this.limit}get isScrolling(){return this._isScrolling}set isScrolling(e){this._isScrolling!==e&&(this._isScrolling=e,this.updateClassName())}get isStopped(){return this._isStopped}set isStopped(e){this._isStopped!==e&&(this._isStopped=e,this.updateClassName())}get isLocked(){return this._isLocked||this._isManuallyLocked}set isLocked(e){this._isLocked!==e&&(this._isLocked=e,this.updateClassName())}get isSmooth(){return this.isScrolling===`smooth`}get prefersReducedMotion(){return this.options.respectReducedMotion&&this.reducedMotionMediaQuery.matches}get className(){let e=`lenis`;return this.options.autoToggle&&(e+=` lenis-autoToggle`),this.isStopped&&(e+=` lenis-stopped`),this.isLocked&&(e+=` lenis-locked`),this.isScrolling&&(e+=` lenis-scrolling`),this.isScrolling===`smooth`&&(e+=` lenis-smooth`),e}updateClassName(){this.cleanUpClassName(),this.className.split(` `).forEach(e=>{this.rootElement.classList.add(e)})}cleanUpClassName(){for(let e of Array.from(this.rootElement.classList))(e===`lenis`||e.startsWith(`lenis-`))&&this.rootElement.classList.remove(e)}};globalThis.Lenis=m,globalThis.Lenis.prototype=m.prototype})();;
(function () {
  if (!window.Lenis) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (window.lenis) return;

  var lenis = new Lenis({
    lerp: 0.1,
    smoothWheel: true,
    syncTouch: false
  });

  function raf(t) {
    lenis.raf(t);
    requestAnimationFrame(raf);
  }
  requestAnimationFrame(raf);

  window.lenis = lenis;
})();;
(function(){
  var KEY='app-tema',root=document.documentElement;

  function pilihan(){try{return localStorage.getItem(KEY)||'auto'}catch(e){return 'auto'}}

  function efektif(p){
    if(p!=='auto')return p;
    var j=new Date().getHours();
    return (j>=6&&j<18)?'terang':'gelap';
  }

  var SUN='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var MOON='<svg viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  var btn=null;

  function perbaruiUI(p,t){
    if(btn){
      btn.innerHTML=t==='gelap'?SUN:MOON;
      btn.setAttribute('aria-label',t==='gelap'?'Ganti ke mode terang':'Ganti ke mode gelap');
    }
    var opsi=document.querySelectorAll('[data-pilih]');
    for(var i=0;i<opsi.length;i++){
      opsi[i].setAttribute('aria-pressed',opsi[i].getAttribute('data-pilih')===p?'true':'false');
    }
  }
  function terapkan(p){
    var t=efektif(p);
    root.setAttribute('data-tema',t);
    root.style.colorScheme=t==='gelap'?'dark':'light';
    perbaruiUI(p,t);
    window.dispatchEvent(new Event('tema-berubah'));
  }
  function simpan(p){
    try{localStorage.setItem(KEY,p)}catch(e){}
    terapkan(p);
  }

  window.Mode={get:pilihan,set:simpan};

  terapkan(pilihan());

  function cekOtomatis(){
    if(pilihan()==='auto'&&root.getAttribute('data-tema')!==efektif('auto'))terapkan('auto');
  }
  setInterval(cekOtomatis,30000);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)cekOtomatis()});
  window.addEventListener('storage',function(e){if(e.key===KEY)terapkan(pilihan())});

  function mulai(){
    var halamanMode=document.body.hasAttribute('data-mode-page');
    if(!halamanMode){
      btn=document.createElement('button');
      btn.id='mode-toggle';btn.type='button';
      btn.onclick=function(){simpan(efektif(pilihan())==='gelap'?'terang':'gelap')};
      document.body.appendChild(btn);
    }
    var opsi=document.querySelectorAll('[data-pilih]');
    for(var i=0;i<opsi.length;i++){
      (function(o){o.onclick=function(){simpan(o.getAttribute('data-pilih'))}})(opsi[i]);
    }
    terapkan(pilihan());
  }
  if(document.body)mulai();else document.addEventListener('DOMContentLoaded',mulai);
})();;
function pilihanTema() {
  try { return localStorage.getItem("app-tema") || "auto"; } catch (e) { return "auto"; }
}

function warnaBar() {
  const p = pilihanTema();
  const d = new Date();
  const j = document.documentElement.getAttribute("data-tema") === "gelap" ? 0 : 12;
  let g;
  if (j < 5 || j >= 19.5) g = 1;
  else if (j < 8) g = (8 - j) / 3;
  else if (j < 16) g = 0;
  else g = (j - 16) / 3.5;

  const gelap = [27, 42, 74], cerah = [255, 246, 236];
  const c = gelap.map(function (v, i) { return Math.round(v + (cerah[i] - v) * g); });
  const lum = (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255;
  const root = document.documentElement.style;
  root.setProperty("--bar-warna", "rgb(" + c.join(",") + ")");
  root.setProperty("--tab-teks", lum > 0.5 ? "#14213d" : "#fff6ec");
}
warnaBar();
setInterval(warnaBar, 30000);
window.addEventListener("tema-berubah", warnaBar);

function mulai() {
  document.querySelectorAll(".tab svg").forEach(function (s) {
    s.setAttribute("viewBox", "-6 -6 36 36");
  });

  const bar = document.querySelector(".tabbar");
  const tabs = document.querySelectorAll(".tab");
  const bubbles = document.querySelectorAll(".bubble");

  function nama(path) {
    if (/(^|\/)admin\/(index\.html)?([?#]|$)/.test(path)) return "profile";
    const bagian = path.split("?")[0].split("#")[0].split("/").filter(Boolean);
    const akhir = bagian.pop() || "index";
    return akhir.replace(/\.html$/, "");
  }

  let halaman = bar.dataset.halaman || (window.Halaman ? window.Halaman.sekarang() : nama(location.pathname));

  function aktifkan(i, tanpaAnimasi) {
    tabs.forEach(function (t, k) {
      const dulu = t.classList.contains("active") && k !== i;
      t.classList.remove("active", "play", "turun");
      bubbles[k].classList.remove("active", "turun");

      if (dulu && !tanpaAnimasi) {
        t.classList.add("turun");
        bubbles[k].classList.add("turun");
      }
    });

    if (tanpaAnimasi) {
      bar.classList.add("statis");
    } else {
      bar.classList.remove("statis");
      void tabs[i].offsetWidth;
      tabs[i].classList.add("play");
    }

    tabs[i].classList.add("active");
    bubbles[i].classList.add("active");
  }

  tabs.forEach(function (tab) {
    tab.addEventListener("animationend", function (e) {
      if (e.target === tab && e.animationName === "glow") {
        tab.classList.remove("play");
      }
      if (e.animationName === "iconDrop") {
        tab.classList.remove("turun");
      }
    });
  });

  bubbles.forEach(function (b) {
    b.addEventListener("animationend", function (e) {
      if (e.animationName === "bubbleDrop") {
        b.classList.remove("turun");
      }
    });
  });

  let acuanY = window.scrollY;
  let kunci = false;
  let menunggu = false;
  let lastY = window.scrollY;
  let waktuTutup = 0;
  let waktuScroll = 0;
  const waktuMulai = Date.now();

  function indeksAktif() {
    for (let i = 0; i < tabs.length; i++) {
      if (tabs[i].classList.contains("active")) return i;
    }
    return -1;
  }

  function hitung() {
    const i = indeksAktif();
    if (i < 0) return false;

    const target = bar.offsetWidth - 34;

    tabs.forEach(function (t) {
      const pusat = t.offsetLeft + t.offsetWidth / 2;
      t.style.setProperty("--g", (target - pusat) + "px");
    });

    const pusatAktif = tabs[i].offsetLeft + tabs[i].offsetWidth / 2;
    bar.style.setProperty("--geser", (target - pusatAktif) + "px");
    bar.style.setProperty("--ox", pusatAktif + "px");
    return true;
  }

  function tutupBar() {
    if (kunci || bar.classList.contains("mini")) return;
    if (!hitung()) return;
    bar.classList.add("mini");
    waktuTutup = Date.now();
  }

  function bukaBar() {
    bar.classList.remove("mini");
    kunci = true;
    acuanY = window.scrollY;
    setTimeout(function () {
      kunci = false;
      if (!bar.classList.contains("mini") && Math.abs(window.scrollY - acuanY) > 30) tutupBar();
    }, 500);
  }

  window.addEventListener("scroll", function () {
    waktuScroll = Date.now();
    if (menunggu) return;
    menunggu = true;
    requestAnimationFrame(function () {
      menunggu = false;
      const y = window.scrollY;
      if (Date.now() - waktuMulai < 800) { acuanY = y; lastY = y; return; }
      const naik = y < lastY;
      lastY = y;
      if (bar.classList.contains("mini")) {
        if (y <= 2 && naik && Date.now() - waktuTutup > 1000) bukaBar();
      } else if (Math.abs(y - acuanY) > 30) {
        tutupBar();
      }
    });
  }, { passive: true });

  window.addEventListener("resize", function () {
    if (bar.classList.contains("mini")) hitung();
  });

  bubbles.forEach(function (b) {
    b.addEventListener("click", function () {
      if (Date.now() - waktuScroll < 300) return;
      if (bar.classList.contains("mini")) bukaBar();
    });
  });

  tabs.forEach(function (tab, i) {
    const href = tab.getAttribute("href");
    if (href && href !== "#" && nama(href) === halaman) {
      aktifkan(i, true);
    }
  });

  window.addEventListener("rute", function (e) {
    halaman = e.detail;
    tabs.forEach(function (t, k) {
      if (nama(t.getAttribute("href") || "") === halaman && !t.classList.contains("active")) {
        bar.classList.remove("mini");
        aktifkan(k, true);
      }
    });
  });

  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function (e) {
      e.preventDefault();

      if (bar.classList.contains("mini")) {
        bukaBar();
        return;
      }

      aktifkan(i, false);

      const href = tab.getAttribute("href");
      if (href && href !== "#" && nama(href) !== halaman) {
        halaman = nama(href);
        if (window.Halaman) window.Halaman.ke(halaman);
        else setTimeout(function () { location.href = href; }, 800);
      }
    });
  });
}

(function () {
  const host = document.querySelector(".tabbar");
  if (!host) return;
  const dasar = document.currentScript.src;
  const diAdmin = /\/admin\//.test(location.pathname);
  host.innerHTML = `<div class="goo">
  <div class="bar-bg"></div>
  <span class="bubble"></span>
  <span class="bubble"></span>
  <span class="bubble"></span>
</div>

<div class="tabs">
  <a class="tab" href="../index.html">
    <svg viewBox="0 0 24 24"><path class="i-home" d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/></svg>
    <span>Beranda</span>
  </a>

  <a class="tab" href="../jadwal.html">
    <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path class="needle" d="M15.5 8.5l-2 5-5 2 2-5z"/></svg>
    <span>Jadwal</span>
  </a>

  <a class="tab" href="${diAdmin ? "../admin/index.html" : "../login.html"}">
    <svg viewBox="0 0 24 24"><g class="i-profile"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></g></svg>
    <span>${diAdmin ? "Profile" : "Login"}</span>
  </a>
</div>`;
  if (diAdmin) {
    host.classList.add("admin");
    host.innerHTML = `<div class="goo">
  <div class="bar-bg"></div>
  <span class="bubble"></span>
  <span class="bubble"></span>
  <span class="bubble"></span>
  <span class="bubble"></span>
</div>

<div class="tabs">
  <a class="tab" href="../admin/index.html">
    <svg viewBox="0 0 24 24"><path class="i-home" d="M3 11l9-8 9 8v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/></svg>
    <span>Ringkasan</span>
  </a>
  <a class="tab" href="../admin/jadwal.html">
    <svg viewBox="0 0 24 24"><g class="i-save"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></g></svg>
    <span>Jadwal</span>
  </a>
  <a class="tab" href="../admin/posyandu.html">
    <svg viewBox="0 0 24 24"><g class="i-inbox"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/></g></svg>
    <span>Posyandu</span>
  </a>
  <a class="tab" href="../admin/informasi.html">
    <svg viewBox="0 0 24 24"><g class="i-profile"><path d="M4 10v4h4l8 5V5l-8 5z"/><path d="M19 9a4 4 0 0 1 0 6"/></g></svg>
    <span>Informasi</span>
  </a>
</div>`;
  }
  host.querySelectorAll("a.tab").forEach(function (a) {
    a.setAttribute("href", new URL(a.getAttribute("href"), dasar).href);
  });
  mulai();
})();

/* Langit sesuai waktu (Beranda & Profile) */
(function () {
  var root = document.documentElement;

  var MALAM = { a: "#050219", b: "#0e0838", c: "#2a1270", m1: "#4b2a96", m2: "#1e0828", s: 0.9 };
  var SUBUH = { a: "#2a2a6e", b: "#9a5a9c", c: "#ff9a5a", m1: "#4a3a88", m2: "#2a1a4a", s: 0.2 };
  var SIANG = { a: "#3d9bff", b: "#8fd0ff", c: "#d8f0ff", m1: "#3092df", m2: "#005fa8", s: 0 };
  var SENJA = { a: "#3a2a7a", b: "#c0507a", c: "#ff8a3a", m1: "#5a3a88", m2: "#2a1a3a", s: 0.2 };

  function jadwal(tema) {
    var gelap = tema === "gelap";
    var mal = gelap ? MALAM : SIANG;
    var sia = gelap ? MALAM : SIANG;
    return [
      [0, mal], [5, mal], [6.25, SUBUH], [8, sia],
      [16, sia], [17.75, SENJA], [19.5, mal], [24, mal]
    ];
  }

  function rgb(h) {
    return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  }
  function campur(x, y, t) {
    var a = rgb(x), b = rgb(y);
    return "rgb(" + a.map(function (v, i) { return Math.round(v + (b[i] - v) * t); }).join(",") + ")";
  }

  function temaAktif() {
    var t = root.getAttribute("data-tema");
    if (t === "terang" || t === "gelap") return t;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "gelap" : "terang";
  }

  function atur() {
    var tema = temaAktif();
    var KUNCI = jadwal(tema);

    var d = new Date();
    var jam = d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;

    var i = 0;
    while (i < KUNCI.length - 2 && jam >= KUNCI[i + 1][0]) i++;
    var k1 = KUNCI[i], k2 = KUNCI[i + 1];
    var t = (jam - k1[0]) / (k2[0] - k1[0]);
    var A = k1[1], B = k2[1];

    var s = root.style;
    s.setProperty("--langit", "linear-gradient(" + campur(A.a, B.a, t) + " 0%," + campur(A.b, B.b, t) + " 55%," + campur(A.c, B.c, t) + " 100%)");
    s.setProperty("--m1", campur(A.m1, B.m1, t));
    s.setProperty("--m2", campur(A.m2, B.m2, t));
    s.setProperty("--bintang", A.s + (B.s - A.s) * t);

    root.setAttribute("data-waktu", tema === "terang" ? "siang" : "malam");

    var siangAsli = jam >= 6 && jam < 18;
    var u = siangAsli ? (jam - 6) / 12 : ((jam + 6) % 24) / 12;
    s.setProperty("--bulan-x", (12 + 76 * u).toFixed(3) + "%");
    s.setProperty("--bulan-y", (62 - 50 * Math.sin(Math.PI * u)).toFixed(3) + "%");
  }

  atur();
  setInterval(atur, 10000);
  window.addEventListener("tema-berubah", atur);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) atur(); });

  window.addEventListener("load", function () {
    requestAnimationFrame(function () { root.classList.add("langit-siap"); });
  });
})();;;

(function () {
  var bar = document.querySelector(".tabbar");
  if (!bar || !window.matchMedia("(pointer: coarse)").matches) return;
  var lebar = window.innerWidth, tinggi = window.innerHeight;
  function mengetik() {
    var a = document.activeElement;
    return !!a && (a.tagName === "TEXTAREA" || (a.tagName === "INPUT" && !/^(button|submit|reset|checkbox|radio|file|range|color)$/.test(a.type)));
  }
  window.addEventListener("resize", function () {
    if (window.innerWidth !== lebar) { lebar = window.innerWidth; tinggi = window.innerHeight; }
    var turun = tinggi - window.innerHeight;
    if (mengetik() && turun > 150) bar.style.marginBottom = -turun + "px";
    else { bar.style.marginBottom = ""; tinggi = window.innerHeight; }
  });
})();

;document.body.insertAdjacentHTML("beforeend",
  '<svg width="0" height="0" style="position:absolute" aria-hidden="true">' +
  '<filter id="garis-tabbar" x="-5%" y="-20%" width="110%" height="140%" color-interpolation-filters="sRGB">' +
  '<feMorphology in="SourceAlpha" operator="dilate" radius="2" result="tebal"/>' +
  '<feFlood flood-color="#ff7a1a"/>' +
  '<feComposite in2="tebal" operator="in"/>' +
  '<feComposite in2="SourceAlpha" operator="out" result="garis"/>' +
  '<feComponentTransfer in="SourceGraphic" result="isi"><feFuncA type="linear" slope="0.6"/></feComponentTransfer>' +
  '<feMerge><feMergeNode in="isi"/><feMergeNode in="garis"/></feMerge>' +
  '</filter></svg>');