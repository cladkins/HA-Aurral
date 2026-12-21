var kt=Object.defineProperty;var Ct=Object.getOwnPropertyDescriptor;var v=(r,e,t,s)=>{for(var i=s>1?void 0:s?Ct(e,t):e,o=r.length-1,n;o>=0;o--)(n=r[o])&&(i=(s?n(e,t,i):n(i))||i);return s&&i&&kt(e,t,i),i};var I=globalThis,D=I.ShadowRoot&&(I.ShadyCSS===void 0||I.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,F=Symbol(),lt=new WeakMap,M=class{constructor(e,t,s){if(this._$cssResult$=!0,s!==F)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(D&&e===void 0){let s=t!==void 0&&t.length===1;s&&(e=lt.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),s&&lt.set(t,e))}return e}toString(){return this.cssText}},ct=r=>new M(typeof r=="string"?r:r+"",void 0,F),K=(r,...e)=>{let t=r.length===1?r[0]:e.reduce((s,i,o)=>s+(n=>{if(n._$cssResult$===!0)return n.cssText;if(typeof n=="number")return n;throw Error("Value passed to 'css' function must be a 'css' function result: "+n+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+r[o+1],r[0]);return new M(t,r,F)},ut=(r,e)=>{if(D)r.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of e){let s=document.createElement("style"),i=I.litNonce;i!==void 0&&s.setAttribute("nonce",i),s.textContent=t.cssText,r.appendChild(s)}},Y=D?r=>r:r=>r instanceof CSSStyleSheet?(e=>{let t="";for(let s of e.cssRules)t+=s.cssText;return ct(t)})(r):r;var{is:Rt,defineProperty:Ht,getOwnPropertyDescriptor:Pt,getOwnPropertyNames:Lt,getOwnPropertySymbols:Mt,getPrototypeOf:qt}=Object,z=globalThis,ht=z.trustedTypes,Ot=ht?ht.emptyScript:"",Vt=z.reactiveElementPolyfillSupport,q=(r,e)=>r,O={toAttribute(r,e){switch(e){case Boolean:r=r?Ot:null;break;case Object:case Array:r=r==null?r:JSON.stringify(r)}return r},fromAttribute(r,e){let t=r;switch(e){case Boolean:t=r!==null;break;case Number:t=r===null?null:Number(r);break;case Object:case Array:try{t=JSON.parse(r)}catch{t=null}}return t}},B=(r,e)=>!Rt(r,e),dt={attribute:!0,type:String,converter:O,reflect:!1,useDefault:!1,hasChanged:B};Symbol.metadata??=Symbol("metadata"),z.litPropertyMetadata??=new WeakMap;var A=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=dt){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let s=Symbol(),i=this.getPropertyDescriptor(e,s,t);i!==void 0&&Ht(this.prototype,e,i)}}static getPropertyDescriptor(e,t,s){let{get:i,set:o}=Pt(this.prototype,e)??{get(){return this[t]},set(n){this[t]=n}};return{get:i,set(n){let a=i?.call(this);o?.call(this,n),this.requestUpdate(e,a,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??dt}static _$Ei(){if(this.hasOwnProperty(q("elementProperties")))return;let e=qt(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(q("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(q("properties"))){let t=this.properties,s=[...Lt(t),...Mt(t)];for(let i of s)this.createProperty(i,t[i])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[s,i]of t)this.elementProperties.set(s,i)}this._$Eh=new Map;for(let[t,s]of this.elementProperties){let i=this._$Eu(t,s);i!==void 0&&this._$Eh.set(i,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let s=new Set(e.flat(1/0).reverse());for(let i of s)t.unshift(Y(i))}else e!==void 0&&t.push(Y(e));return t}static _$Eu(e,t){let s=t.attribute;return s===!1?void 0:typeof s=="string"?s:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let s of t.keys())this.hasOwnProperty(s)&&(e.set(s,this[s]),delete this[s]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return ut(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,s){this._$AK(e,s)}_$ET(e,t){let s=this.constructor.elementProperties.get(e),i=this.constructor._$Eu(e,s);if(i!==void 0&&s.reflect===!0){let o=(s.converter?.toAttribute!==void 0?s.converter:O).toAttribute(t,s.type);this._$Em=e,o==null?this.removeAttribute(i):this.setAttribute(i,o),this._$Em=null}}_$AK(e,t){let s=this.constructor,i=s._$Eh.get(e);if(i!==void 0&&this._$Em!==i){let o=s.getPropertyOptions(i),n=typeof o.converter=="function"?{fromAttribute:o.converter}:o.converter?.fromAttribute!==void 0?o.converter:O;this._$Em=i;let a=n.fromAttribute(t,o.type);this[i]=a??this._$Ej?.get(i)??a,this._$Em=null}}requestUpdate(e,t,s,i=!1,o){if(e!==void 0){let n=this.constructor;if(i===!1&&(o=this[e]),s??=n.getPropertyOptions(e),!((s.hasChanged??B)(o,t)||s.useDefault&&s.reflect&&o===this._$Ej?.get(e)&&!this.hasAttribute(n._$Eu(e,s))))return;this.C(e,t,s)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,t,{useDefault:s,reflect:i,wrapped:o},n){s&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,n??t??this[e]),o!==!0||n!==void 0)||(this._$AL.has(e)||(this.hasUpdated||s||(t=void 0),this._$AL.set(e,t)),i===!0&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[i,o]of this._$Ep)this[i]=o;this._$Ep=void 0}let s=this.constructor.elementProperties;if(s.size>0)for(let[i,o]of s){let{wrapped:n}=o,a=this[i];n!==!0||this._$AL.has(i)||a===void 0||this.C(i,void 0,o,a)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(s=>s.hostUpdate?.()),this.update(t)):this._$EM()}catch(s){throw e=!1,this._$EM(),s}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(e){}firstUpdated(e){}};A.elementStyles=[],A.shadowRootOptions={mode:"open"},A[q("elementProperties")]=new Map,A[q("finalized")]=new Map,Vt?.({ReactiveElement:A}),(z.reactiveElementVersions??=[]).push("2.1.2");var it=globalThis,pt=r=>r,W=it.trustedTypes,_t=W?W.createPolicy("lit-html",{createHTML:r=>r}):void 0,bt="$lit$",w=`lit$${Math.random().toFixed(9).slice(2)}$`,$t="?"+w,Tt=`<${$t}>`,C=document,T=()=>C.createComment(""),U=r=>r===null||typeof r!="object"&&typeof r!="function",rt=Array.isArray,Ut=r=>rt(r)||typeof r?.[Symbol.iterator]=="function",X=`[ 	
\f\r]`,V=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,mt=/-->/g,gt=/>/g,E=RegExp(`>|${X}(?:([^\\s"'>=/]+)(${X}*=${X}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),ft=/'/g,vt=/"/g,xt=/^(?:script|style|textarea|title)$/i,ot=r=>(e,...t)=>({_$litType$:r,strings:e,values:t}),c=ot(1),Yt=ot(2),Xt=ot(3),R=Symbol.for("lit-noChange"),u=Symbol.for("lit-nothing"),yt=new WeakMap,k=C.createTreeWalker(C,129);function At(r,e){if(!rt(r)||!r.hasOwnProperty("raw"))throw Error("invalid template strings array");return _t!==void 0?_t.createHTML(e):e}var Nt=(r,e)=>{let t=r.length-1,s=[],i,o=e===2?"<svg>":e===3?"<math>":"",n=V;for(let a=0;a<t;a++){let l=r[a],p,_,h=-1,f=0;for(;f<l.length&&(n.lastIndex=f,_=n.exec(l),_!==null);)f=n.lastIndex,n===V?_[1]==="!--"?n=mt:_[1]!==void 0?n=gt:_[2]!==void 0?(xt.test(_[2])&&(i=RegExp("</"+_[2],"g")),n=E):_[3]!==void 0&&(n=E):n===E?_[0]===">"?(n=i??V,h=-1):_[1]===void 0?h=-2:(h=n.lastIndex-_[2].length,p=_[1],n=_[3]===void 0?E:_[3]==='"'?vt:ft):n===vt||n===ft?n=E:n===mt||n===gt?n=V:(n=E,i=void 0);let $=n===E&&r[a+1].startsWith("/>")?" ":"";o+=n===V?l+Tt:h>=0?(s.push(p),l.slice(0,h)+bt+l.slice(h)+w+$):l+w+(h===-2?a:$)}return[At(r,o+(r[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),s]},N=class r{constructor({strings:e,_$litType$:t},s){let i;this.parts=[];let o=0,n=0,a=e.length-1,l=this.parts,[p,_]=Nt(e,t);if(this.el=r.createElement(p,s),k.currentNode=this.el.content,t===2||t===3){let h=this.el.content.firstChild;h.replaceWith(...h.childNodes)}for(;(i=k.nextNode())!==null&&l.length<a;){if(i.nodeType===1){if(i.hasAttributes())for(let h of i.getAttributeNames())if(h.endsWith(bt)){let f=_[n++],$=i.getAttribute(h).split(w),x=/([.?@])?(.*)/.exec(f);l.push({type:1,index:o,name:x[2],strings:$,ctor:x[1]==="."?G:x[1]==="?"?tt:x[1]==="@"?et:P}),i.removeAttribute(h)}else h.startsWith(w)&&(l.push({type:6,index:o}),i.removeAttribute(h));if(xt.test(i.tagName)){let h=i.textContent.split(w),f=h.length-1;if(f>0){i.textContent=W?W.emptyScript:"";for(let $=0;$<f;$++)i.append(h[$],T()),k.nextNode(),l.push({type:2,index:++o});i.append(h[f],T())}}}else if(i.nodeType===8)if(i.data===$t)l.push({type:2,index:o});else{let h=-1;for(;(h=i.data.indexOf(w,h+1))!==-1;)l.push({type:7,index:o}),h+=w.length-1}o++}}static createElement(e,t){let s=C.createElement("template");return s.innerHTML=e,s}};function H(r,e,t=r,s){if(e===R)return e;let i=s!==void 0?t._$Co?.[s]:t._$Cl,o=U(e)?void 0:e._$litDirective$;return i?.constructor!==o&&(i?._$AO?.(!1),o===void 0?i=void 0:(i=new o(r),i._$AT(r,t,s)),s!==void 0?(t._$Co??=[])[s]=i:t._$Cl=i),i!==void 0&&(e=H(r,i._$AS(r,e.values),i,s)),e}var J=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:s}=this._$AD,i=(e?.creationScope??C).importNode(t,!0);k.currentNode=i;let o=k.nextNode(),n=0,a=0,l=s[0];for(;l!==void 0;){if(n===l.index){let p;l.type===2?p=new j(o,o.nextSibling,this,e):l.type===1?p=new l.ctor(o,l.name,l.strings,this,e):l.type===6&&(p=new st(o,this,e)),this._$AV.push(p),l=s[++a]}n!==l?.index&&(o=k.nextNode(),n++)}return k.currentNode=C,i}p(e){let t=0;for(let s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(e,s,t),t+=s.strings.length-2):s._$AI(e[t])),t++}},j=class r{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,s,i){this.type=2,this._$AH=u,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=s,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=H(this,e,t),U(e)?e===u||e==null||e===""?(this._$AH!==u&&this._$AR(),this._$AH=u):e!==this._$AH&&e!==R&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):Ut(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==u&&U(this._$AH)?this._$AA.nextSibling.data=e:this.T(C.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:s}=e,i=typeof s=="number"?this._$AC(e):(s.el===void 0&&(s.el=N.createElement(At(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===i)this._$AH.p(t);else{let o=new J(i,this),n=o.u(this.options);o.p(t),this.T(n),this._$AH=o}}_$AC(e){let t=yt.get(e.strings);return t===void 0&&yt.set(e.strings,t=new N(e)),t}k(e){rt(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,s,i=0;for(let o of e)i===t.length?t.push(s=new r(this.O(T()),this.O(T()),this,this.options)):s=t[i],s._$AI(o),i++;i<t.length&&(this._$AR(s&&s._$AB.nextSibling,i),t.length=i)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let s=pt(e).nextSibling;pt(e).remove(),e=s}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},P=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,s,i,o){this.type=1,this._$AH=u,this._$AN=void 0,this.element=e,this.name=t,this._$AM=i,this.options=o,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=u}_$AI(e,t=this,s,i){let o=this.strings,n=!1;if(o===void 0)e=H(this,e,t,0),n=!U(e)||e!==this._$AH&&e!==R,n&&(this._$AH=e);else{let a=e,l,p;for(e=o[0],l=0;l<o.length-1;l++)p=H(this,a[s+l],t,l),p===R&&(p=this._$AH[l]),n||=!U(p)||p!==this._$AH[l],p===u?e=u:e!==u&&(e+=(p??"")+o[l+1]),this._$AH[l]=p}n&&!i&&this.j(e)}j(e){e===u?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},G=class extends P{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===u?void 0:e}},tt=class extends P{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==u)}},et=class extends P{constructor(e,t,s,i,o){super(e,t,s,i,o),this.type=5}_$AI(e,t=this){if((e=H(this,e,t,0)??u)===R)return;let s=this._$AH,i=e===u&&s!==u||e.capture!==s.capture||e.once!==s.once||e.passive!==s.passive,o=e!==u&&(s===u||i);i&&this.element.removeEventListener(this.name,this,s),o&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},st=class{constructor(e,t,s){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(e){H(this,e)}};var jt=it.litHtmlPolyfillSupport;jt?.(N,j),(it.litHtmlVersions??=[]).push("3.3.3");var wt=(r,e,t)=>{let s=t?.renderBefore??e,i=s._$litPart$;if(i===void 0){let o=t?.renderBefore??null;s._$litPart$=i=new j(e.insertBefore(T(),o),o,void 0,t??{})}return i._$AI(r),i};var nt=globalThis,S=class extends A{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=wt(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return R}};S._$litElement$=!0,S.finalized=!0,nt.litElementHydrateSupport?.({LitElement:S});var It=nt.litElementPolyfillSupport;It?.({LitElement:S});(nt.litElementVersions??=[]).push("4.2.2");var St=r=>(e,t)=>{t!==void 0?t.addInitializer(()=>{customElements.define(r,e)}):customElements.define(r,e)};var Dt={attribute:!0,type:String,converter:O,reflect:!1,hasChanged:B},zt=(r=Dt,e,t)=>{let{kind:s,metadata:i}=t,o=globalThis.litPropertyMetadata.get(i);if(o===void 0&&globalThis.litPropertyMetadata.set(i,o=new Map),s==="setter"&&((r=Object.create(r)).wrapped=!0),o.set(t.name,r),s==="accessor"){let{name:n}=t;return{set(a){let l=e.get.call(this);e.set.call(this,a),this.requestUpdate(n,l,r,!0,a)},init(a){return a!==void 0&&this.C(n,void 0,r,a),a}}}if(s==="setter"){let{name:n}=t;return function(a){let l=this[n];e.call(this,a),this.requestUpdate(n,l,r,!0,a)}}throw Error("Unsupported decorator location: "+s)};function Z(r){return(e,t)=>typeof t=="object"?zt(r,e,t):((s,i,o)=>{let n=i.hasOwnProperty(o);return i.constructor.createProperty(o,s),n?Object.getOwnPropertyDescriptor(i,o):void 0})(r,e,t)}function y(r){return Z({...r,state:!0,attribute:!1})}var at="aurral-card",L="aurral",b={PAUSE:1,SEEK:2,VOLUME_SET:4,PREVIOUS:16,NEXT:32,PLAY_MEDIA:512,SELECT_SOURCE:2048,PLAY:16384,SHUFFLE_SET:32768,REPEAT_SET:262144},d={play:"M8,5.14V19.14L19,12.14L8,5.14Z",pause:"M14,19H18V5H14M6,19H10V5H6V19Z",next:"M16,18H18V6H16M6,18L14.5,12L6,6V18Z",previous:"M6,18V6H8V18H6M9.5,12L18,6V18L9.5,12Z",search:"M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z",plus:"M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",check:"M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z",queue:"M3 16H10V14H3M18 14V10H16V14H12V16H16V20H18V16H22V14M14 6H3V8H14M14 10H3V12H14V10Z",close:"M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",note:"M12,3V12.26C11.5,12.09 11,12 10.5,12C8,12 6,14 6,16.5C6,19 8,21 10.5,21C13,21 15,19 15,16.5V6H19V3H12Z",queueList:"M15,6H3V8H15V6M15,10H3V12H15V10M3,16H11V14H3V16M17,6V14.18C16.69,14.07 16.35,14 16,14A3,3 0 0,0 13,17A3,3 0 0,0 16,20A3,3 0 0,0 19,17V8H22V6H17Z",shuffle:"M14.83,13.41L13.42,14.82L16.55,17.95L14.5,20H20V14.5L17.96,16.54L14.83,13.41M14.5,4L16.54,6.04L4,18.59L5.41,20L17.96,7.46L20,9.5V4M10.59,9.17L5.41,4L4,5.41L9.17,10.58L10.59,9.17Z",repeat:"M17,17H7V14L3,18L7,22V19H19V13H17M7,7H17V10L21,6L17,2V5H5V11H7V7Z",repeatOne:"M13,15V9H12L10,10V11H11.5V15M17,17H7V14L3,18L7,22V19H19V13H17M7,7H17V10L21,6L17,2V5H5V11H7V7Z",speaker:"M12,12A3,3 0 0,0 9,15A3,3 0 0,0 12,18A3,3 0 0,0 15,15A3,3 0 0,0 12,12M12,20A5,5 0 0,1 7,15A5,5 0 0,1 12,10A5,5 0 0,1 17,15A5,5 0 0,1 12,20M12,4A2,2 0 0,1 14,6A2,2 0 0,1 12,8C10.89,8 10,7.1 10,6C10,4.89 10.89,4 12,4M17,2H7C5.89,2 5,2.89 5,4V20A2,2 0 0,0 7,22H17A2,2 0 0,0 19,20V4C19,2.89 18.1,2 17,2Z",volume:"M14,3.23V5.29C16.89,6.15 19,8.83 19,12C19,15.17 16.89,17.84 14,18.7V20.77C18,19.86 21,16.28 21,12C21,7.72 18,4.14 14,3.23M16.5,12C16.5,10.23 15.5,8.71 14,7.97V16C15.5,15.29 16.5,13.76 16.5,12M3,9V15H7L12,20V4L7,9H3Z"},Et=r=>{let e=Math.max(0,Math.floor(Number.isFinite(r)?r:0)),t=Math.floor(e/60),s=String(e%60).padStart(2,"0");return t>=60?`${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}:${s}`:`${t}:${s}`},Bt=(r,e)=>{let t=Number(r.attributes.media_position);if(!Number.isFinite(t))return 0;let s=Number(r.attributes.media_duration)||1/0,i=Date.parse(String(r.attributes.media_position_updated_at??"")),o=r.state==="playing"&&Number.isFinite(i)?(e-i)/1e3:0;return Math.min(s,Math.max(0,t+o))},m=r=>c`<svg viewBox="0 0 24 24" aria-hidden="true"><path d=${r}></path></svg>`,g=class extends S{constructor(){super(...arguments);this._now=Date.now();this._query="";this._searching=!1;this._error="";this._status={};this._images={};this._devicesOpen=!1;this._queueOpen=!1;this._queueSeq=0;this._searchSeq=0}static getConfigForm(){return{schema:[{name:"entity",required:!0,selector:{entity:{filter:{domain:"media_player",integration:L}}}},{name:"title",selector:{text:{}}},{name:"show_search",default:!0,selector:{boolean:{}}},{name:"show_volume",default:!0,selector:{boolean:{}}},{name:"show_devices",default:!0,selector:{boolean:{}}},{name:"show_queue",default:!0,selector:{boolean:{}}}],computeLabel:t=>({entity:"Aurral player",title:"Title (optional)",show_search:"Show search and add to library",show_volume:"Show volume slider",show_devices:"Show the playback device picker",show_queue:"Show the queue button"})[t.name]}}static getStubConfig(t){return{entity:Object.keys(t.states).find(i=>i.startsWith("media_player.")&&t.entities?.[i]?.platform===L)??"",show_search:!0,show_volume:!0,show_devices:!0,show_queue:!0}}setConfig(t){if(!t||typeof t.entity!="string"||!t.entity.startsWith("media_player."))throw new Error("Pick the Aurral media player entity");this._config={show_search:!0,show_volume:!0,show_devices:!0,show_queue:!0,...t}}getCardSize(){return this._config?.show_search?6:3}getGridOptions(){return{columns:12,min_columns:6,rows:"auto"}}connectedCallback(){super.connectedCallback(),this._timer=window.setInterval(()=>{this._stateObj?.state==="playing"&&(this._now=Date.now())},1e3)}disconnectedCallback(){super.disconnectedCallback(),window.clearInterval(this._timer),Object.values(this._images).forEach(t=>URL.revokeObjectURL(t)),this._images={}}get _stateObj(){return this._config?this.hass?.states[this._config.entity]:void 0}_supports(t){return(Number(this._stateObj?.attributes.supported_features)&t)!==0}get _entryId(){let t=this._stateObj?.attributes.config_entry_id;return typeof t=="string"?t:void 0}async _player(t,s={}){try{this._error="",await this.hass.callService("media_player",t,{entity_id:this._config.entity,...s})}catch(i){this._error=this._message(i)}}_message(t){let s=t?.message;return typeof s=="string"&&s?s:"Something went wrong"}_seek(t){let s=Number(this._stateObj?.attributes.media_duration);if(!this._supports(b.SEEK)||!(s>0))return;let o=t.currentTarget.getBoundingClientRect(),n=Math.min(1,Math.max(0,(t.clientX-o.left)/o.width));this._player("media_seek",{seek_position:Math.round(n*s)})}_renderDevices(t){if(!this._config?.show_devices)return u;let s=t.attributes.source_list,i=Array.isArray(s)?s.filter(a=>typeof a=="string"):[],o=typeof t.attributes.source=="string"?t.attributes.source:"";if(!i.length){let a=t.attributes.live_control===!0?"Open Aurral on a device, or add speakers in the Aurral integration options":"Add speakers in the Aurral integration options";return c`<div class="device-row"><span class="device none">${m(d.speaker)} ${a}</span></div>`}let n=this._supports(b.SELECT_SOURCE)&&(i.length>1||!o);return c`<div class="device-row">
        <button
          class="device"
          aria-label="Playback device"
          aria-expanded=${this._devicesOpen?"true":"false"}
          ?disabled=${!n}
          @click=${()=>this._devicesOpen=!this._devicesOpen}
        >
          ${m(d.speaker)}
          <span>${o||"Pick a device"}</span>
        </button>
      </div>
      ${this._devicesOpen&&n?c`<ul class="devices" role="listbox" aria-label="Playback devices">
            ${i.map(a=>c`<li>
                  <button
                    class="device-option ${a===o?"selected":""}"
                    role="option"
                    aria-selected=${a===o?"true":"false"}
                    @click=${()=>this._selectDevice(a)}
                  >
                    ${m(a===o?d.check:d.speaker)}
                    <span>${a}</span>
                  </button>
                </li>`)}
          </ul>`:u}`}updated(){let t=this._stateObj?.attributes.queue_signature;this._queueOpen&&typeof t=="string"&&t!==this._queueSignature&&this._loadQueue()}async _loadQueue(){if(!this.hass)return;let t=this._stateObj?.attributes.queue_signature;this._queueSignature=typeof t=="string"?t:void 0;let s=++this._queueSeq;try{let i={};this._entryId&&(i.config_entry_id=this._entryId);let o=await this.hass.callWS({type:"call_service",domain:L,service:"get_queue",service_data:i,return_response:!0});if(s!==this._queueSeq)return;this._queue=o.response,o.response.tracks.forEach(n=>void this._loadImage(n.image_path))}catch(i){s===this._queueSeq&&(this._error=this._message(i))}}_toggleQueue(){this._queueOpen=!this._queueOpen,this._queueOpen&&this._loadQueue()}async _queueAction(t,s){if(this.hass){try{this._error="";let i={index:s};this._entryId&&(i.config_entry_id=this._entryId),await this.hass.callService(L,t,i)}catch(i){this._error=this._message(i)}this._loadQueue()}}_renderQueue(){if(!this._config?.show_queue)return u;let t=this._queue,s=this._queueOpen&&t?` (${t.total})`:"";return c`<div class="device-row">
        <button
          class="device"
          aria-label="Queue"
          aria-expanded=${this._queueOpen?"true":"false"}
          @click=${this._toggleQueue}
        >
          ${m(d.queueList)}
          <span>Queue${s}</span>
        </button>
      </div>
      ${this._queueOpen&&t?t.tracks.length?c`<ul class="results queue">
              ${t.tracks.map(i=>c`<li class=${i.is_current?"current":""}>
                    ${this._art(i)}
                    <div class="text">
                      <div class="primary-text">${i.title}</div>
                      <div class="secondary-text">${[i.artist,i.album].filter(Boolean).join(" \xB7 ")}</div>
                    </div>
                    ${t.editable?c`${i.is_current?c`<span class="badge">Playing</span>`:c`<button
                                class="action"
                                title="Play this"
                                aria-label=${`Play ${i.title}`}
                                @click=${()=>this._queueAction("queue_jump",i.index)}
                              >
                                ${m(d.play)}
                              </button>`}
                          <button
                            class="action"
                            title="Remove from queue"
                            aria-label=${`Remove ${i.title}`}
                            @click=${()=>this._queueAction("queue_remove",i.index)}
                          >
                            ${m(d.close)}
                          </button>`:i.is_current?c`<span class="badge">Last played</span>`:u}
                  </li>`)}
            </ul>
            ${t.total>t.tracks.length?c`<div class="empty">Showing ${t.tracks.length} of ${t.total}</div>`:u}`:c`<div class="empty">The queue is empty</div>`:u}`}async _selectDevice(t){this._devicesOpen=!1,await this._player("select_source",{source:t})}async _search(t){t?.preventDefault();let s=this._query.trim();if(!s||!this.hass)return;let i=++this._searchSeq;this._searching=!0,this._error="";try{let o={query:s,limit:8};this._entryId&&(o.config_entry_id=this._entryId);let n=await this.hass.callWS({type:"call_service",domain:L,service:"search",service_data:o,return_response:!0});if(i!==this._searchSeq)return;this._results=n.response,this._status={},[...n.response.tracks,...n.response.albums].forEach(a=>void this._loadImage(a.image_path))}catch(o){i===this._searchSeq&&(this._error=this._message(o))}finally{i===this._searchSeq&&(this._searching=!1)}}_clear(){this._searchSeq++,this._query="",this._results=void 0,this._searching=!1,this._error=""}async _loadImage(t){if(!(!t||this._images[t]||!this.hass||!this._entryId))try{let s=`/api/aurral/image/${encodeURIComponent(this._entryId)}?path=${encodeURIComponent(t)}`,i=await this.hass.fetchWithAuth(s);if(!i.ok)return;let o=await i.blob();if(!o.type.startsWith("image/"))return;this._images={...this._images,[t]:URL.createObjectURL(o)}}catch{}}async _act(t,s,i){if(!(this._status[t]==="busy"||!this.hass)){this._status={...this._status,[t]:"busy"};try{this._entryId&&(i.config_entry_id=this._entryId),await this.hass.callService(L,s,i),this._status={...this._status,[t]:"done"},s!=="add_track"&&window.setTimeout(()=>{let{[t]:o,...n}=this._status;this._status=n},2500)}catch(o){this._status={...this._status,[t]:"error"},this._error=this._message(o)}}}_art(t){let s=t.image_url??(t.image_path?this._images[t.image_path]:void 0);return s?c`<img class="thumb" src=${s} alt="" loading="lazy" referrerpolicy="no-referrer" />`:c`<div class="thumb placeholder">${m(d.note)}</div>`}_button(t,s,i,o,n=!1){let a=this._status[t];return c`<button
      class="action ${n?"primary":""} ${a??""}"
      title=${s}
      aria-label=${s}
      ?disabled=${a==="busy"||a==="done"}
      @click=${o}
    >
      ${m(a==="done"?d.check:i)}
    </button>`}_trackRow(t,s){let i=`t${s}`,o=t.in_library&&this._supports(b.PLAY_MEDIA),n={library_album_id:t.library_album_id,library_track_id:t.library_track_id};return c`<li>
      ${this._art(t)}
      <div class="text">
        <div class="primary-text">${t.title}</div>
        <div class="secondary-text">${[t.artist,t.album].filter(Boolean).join(" \xB7 ")}</div>
      </div>
      ${t.in_library?o?c`${this._button(`${i}q`,"Add to queue",d.queue,()=>this._act(`${i}q`,"play_track",{...n,enqueue:"add"}))}
            ${this._button(`${i}p`,"Play",d.play,()=>this._act(`${i}p`,"play_track",{...n}),!0)}`:c`<span class="badge">In library</span>`:this._button(`${i}a`,"Add to library",d.plus,()=>this._act(`${i}a`,"add_track",{artist:t.artist??"",title:t.title,...t.album?{album:t.album}:{},...t.artist_mbid?{artist_mbid:t.artist_mbid}:{},...t.album_mbid?{album_mbid:t.album_mbid}:{},...t.track_mbid?{track_mbid:t.track_mbid}:{}}),!0)}
    </li>`}_albumRow(t,s){let i=`a${s}`;return c`<li>
      ${this._art(t)}
      <div class="text">
        <div class="primary-text">${t.title}</div>
        <div class="secondary-text">${["Album",t.artist].filter(Boolean).join(" \xB7 ")}</div>
      </div>
      ${this._button(i,"Play album",d.play,()=>this._act(i,"play_album",{library_album_id:t.library_album_id}),!0)}
    </li>`}_renderResults(){if(!this._results)return u;let t=this._results.tracks.filter(i=>i.in_library||i.artist),s=this._supports(b.PLAY_MEDIA)?this._results.albums.filter(i=>i.in_library):[];return!t.length&&!s.length?c`<div class="empty">No results</div>`:c`<ul class="results">
      ${t.map((i,o)=>this._trackRow(i,o))}
      ${s.map((i,o)=>this._albumRow(i,o))}
    </ul>`}_renderPlayer(t){let s=t.attributes,i=typeof s.media_title=="string"?s.media_title:"",o=[s.media_artist,s.media_album_name].filter(x=>typeof x=="string"&&x).join(" \xB7 "),n=typeof s.entity_picture=="string"?s.entity_picture:"",a=Number(s.media_duration)||0,l=Bt(t,this._now),p=t.state==="playing",_=this._supports(b.PLAY)||this._supports(b.PAUSE),h=Number(s.volume_level),f=s.repeat==="all"||s.repeat==="one"?s.repeat:"off",$=typeof s.source=="string"?"Nothing playing":"Pick a playback device";return c`<div class="now">
        ${n?c`<img class="cover" src=${n} alt="" />`:c`<div class="cover placeholder">${m(d.note)}</div>`}
        <div class="meta">
          <div class="track">${i||$}</div>
          <div class="sub">${i?o:""}</div>
        </div>
      </div>
      ${_?c`<div class="controls">
            ${this._supports(b.SHUFFLE_SET)?c`<button
                  class="toggle ${s.shuffle===!0?"on":""}"
                  aria-label="Shuffle"
                  aria-pressed=${s.shuffle===!0?"true":"false"}
                  @click=${()=>this._player("shuffle_set",{shuffle:s.shuffle!==!0})}
                >
                  ${m(d.shuffle)}
                </button>`:u}
            <button
              aria-label="Previous"
              ?disabled=${!this._supports(b.PREVIOUS)}
              @click=${()=>this._player("media_previous_track")}
            >
              ${m(d.previous)}
            </button>
            <button
              class="main"
              aria-label=${p?"Pause":"Play"}
              @click=${()=>this._player(p?"media_pause":"media_play")}
            >
              ${m(p?d.pause:d.play)}
            </button>
            <button
              aria-label="Next"
              ?disabled=${!this._supports(b.NEXT)}
              @click=${()=>this._player("media_next_track")}
            >
              ${m(d.next)}
            </button>
            ${this._supports(b.REPEAT_SET)?c`<button
                  class="toggle ${f!=="off"?"on":""}"
                  aria-label=${`Repeat: ${f}`}
                  @click=${()=>this._player("repeat_set",{repeat:f==="off"?"all":f==="all"?"one":"off"})}
                >
                  ${m(f==="one"?d.repeatOne:d.repeat)}
                </button>`:u}
          </div>`:u}
      ${i&&a>0?c`<div class="progress-row">
            <span>${Et(l)}</span>
            <div
              class="progress ${this._supports(b.SEEK)?"seekable":""}"
              role="slider"
              aria-label="Position"
              aria-valuemin="0"
              aria-valuemax=${Math.round(a)}
              aria-valuenow=${Math.round(l)}
              @click=${this._seek}
            >
              <div class="bar"><div class="fill" style="width:${l/a*100}%"></div></div>
            </div>
            <span>${Et(a)}</span>
          </div>`:u}
      ${this._renderDevices(t)}
      ${this._renderQueue()}
      ${this._config?.show_volume&&this._supports(b.VOLUME_SET)&&Number.isFinite(h)?c`<label class="volume">
            ${m(d.volume)}
            <input
              type="range"
              min="0"
              max="1"
              step="0.02"
              aria-label="Volume"
              .value=${String(h)}
              @change=${x=>this._player("volume_set",{volume_level:Number(x.target.value)})}
            />
          </label>`:u}`}render(){if(!this._config||!this.hass)return u;let t=this._stateObj;return t?c`<ha-card .header=${this._config.title||void 0}>
      <div class="content">
        ${t.state==="unavailable"?c`<div class="empty">Aurral is unavailable</div>`:this._renderPlayer(t)}
        ${this._config.show_search?c`<form class="search" @submit=${this._search}>
                <input
                  type="search"
                  enterkeyhint="search"
                  autocomplete="off"
                  placeholder="Search songs to play or add"
                  aria-label="Search Aurral"
                  maxlength="200"
                  .value=${this._query}
                  @input=${s=>this._query=s.target.value}
                />
                ${this._results||this._query?c`<button type="button" aria-label="Clear" @click=${this._clear}>${m(d.close)}</button>`:u}
                <button type="submit" class="primary" aria-label="Search" ?disabled=${this._searching}>
                  ${m(d.search)}
                </button>
              </form>
              ${this._searching?c`<div class="empty">Searching…</div>`:this._renderResults()}`:u}
        ${this._error?c`<div class="message" role="alert">${this._error}</div>`:u}
      </div>
    </ha-card>`:c`<ha-card><div class="empty">Entity ${this._config.entity} was not found</div></ha-card>`}};g.styles=K`
    :host {
      --aurral-touch: 56px;
    }
    .content {
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    svg {
      width: 28px;
      height: 28px;
      fill: currentColor;
      display: block;
    }
    button {
      font: inherit;
      color: var(--primary-text-color);
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.15));
      border: none;
      border-radius: 50%;
      width: var(--aurral-touch);
      height: var(--aurral-touch);
      flex: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
      touch-action: manipulation;
    }
    button:active {
      transform: scale(0.94);
    }
    button:focus-visible,
    input:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: 2px;
    }
    button[disabled] {
      opacity: 0.4;
      cursor: default;
    }
    button.primary,
    button.main {
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
    button.done {
      background: var(--success-color, #43a047);
      color: #fff;
      opacity: 1;
    }
    button.error {
      background: var(--error-color, #db4437);
      color: #fff;
    }
    button.busy svg {
      animation: pulse 1s ease-in-out infinite;
    }
    @keyframes pulse {
      50% {
        opacity: 0.3;
      }
    }
    .now {
      display: flex;
      gap: 16px;
      align-items: center;
    }
    .cover {
      width: 128px;
      height: 128px;
      border-radius: 12px;
      object-fit: cover;
      flex: none;
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.15));
    }
    .placeholder {
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--secondary-text-color);
    }
    .cover.placeholder svg {
      width: 56px;
      height: 56px;
    }
    .meta {
      min-width: 0;
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .track {
      font-size: 1.3em;
      font-weight: 600;
      line-height: 1.25;
    }
    .track,
    .sub,
    .primary-text,
    .secondary-text {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .sub,
    .secondary-text {
      color: var(--secondary-text-color);
    }
    .controls .toggle {
      background: none;
      color: var(--secondary-text-color);
    }
    .controls .toggle.on {
      color: var(--primary-color);
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.15));
    }
    .controls {
      display: flex;
      justify-content: center;
      gap: clamp(6px, 3%, 20px);
      align-items: center;
    }
    .controls .main {
      width: 68px;
      height: 68px;
    }
    .controls .main svg {
      width: 36px;
      height: 36px;
    }
    .progress-row {
      display: flex;
      align-items: center;
      gap: 10px;
      font-variant-numeric: tabular-nums;
      color: var(--secondary-text-color);
      font-size: 0.9em;
    }
    .progress {
      flex: 1;
      height: 32px;
      display: flex;
      align-items: center;
    }
    .progress.seekable {
      cursor: pointer;
    }
    .bar {
      width: 100%;
      height: 6px;
      border-radius: 3px;
      background: var(--divider-color, rgba(127, 127, 127, 0.3));
      overflow: hidden;
    }
    .fill {
      height: 100%;
      background: var(--primary-color);
    }
    .volume {
      display: flex;
      align-items: center;
      gap: 12px;
      color: var(--secondary-text-color);
    }
    .volume input {
      flex: 1;
      height: 40px;
      accent-color: var(--primary-color);
    }
    .device-row {
      display: flex;
    }
    .device,
    .device-option {
      width: auto;
      max-width: 100%;
      height: var(--aurral-touch);
      border-radius: 28px;
      padding: 0 18px 0 14px;
      gap: 10px;
      justify-content: flex-start;
    }
    .device svg,
    .device-option svg {
      width: 22px;
      height: 22px;
      flex: none;
    }
    .device span,
    .device-option span {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .device[disabled] {
      opacity: 1;
      background: none;
      padding-left: 0;
      color: var(--secondary-text-color);
    }
    .device.none {
      display: inline-flex;
      align-items: center;
      background: none;
      padding-left: 0;
      color: var(--secondary-text-color);
    }
    .devices {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .devices li {
      min-height: 0;
      padding: 0;
    }
    .device-option {
      width: 100%;
      height: var(--aurral-touch);
      border-radius: 14px;
    }
    .device-option.selected {
      color: var(--primary-color);
    }
    .queue li.current .primary-text {
      color: var(--primary-color);
      font-weight: 600;
    }
    .search {
      display: flex;
      gap: 10px;
      align-items: center;
    }
    .search input {
      flex: 1;
      min-width: 0;
      height: var(--aurral-touch);
      box-sizing: border-box;
      padding: 0 20px;
      font: inherit;
      font-size: 1.05em;
      color: var(--primary-text-color);
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.15));
      border: none;
      border-radius: 28px;
    }
    .results {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 4px;
      max-height: 420px;
      overflow-y: auto;
      overscroll-behavior: contain;
    }
    li {
      display: flex;
      align-items: center;
      gap: 12px;
      min-height: 64px;
      padding: 4px 0;
    }
    .thumb {
      width: 56px;
      height: 56px;
      border-radius: 8px;
      object-fit: cover;
      flex: none;
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.15));
    }
    .text {
      flex: 1;
      min-width: 0;
    }
    .primary-text {
      font-size: 1.05em;
    }
    .badge {
      color: var(--secondary-text-color);
      font-size: 0.85em;
      white-space: nowrap;
    }
    .empty {
      color: var(--secondary-text-color);
      padding: 12px 0;
      text-align: center;
    }
    .message {
      color: var(--error-color, #db4437);
    }
    @media (max-width: 420px) {
      .cover {
        width: 88px;
        height: 88px;
      }
    }
  `,v([Z({attribute:!1})],g.prototype,"hass",2),v([y()],g.prototype,"_config",2),v([y()],g.prototype,"_now",2),v([y()],g.prototype,"_query",2),v([y()],g.prototype,"_results",2),v([y()],g.prototype,"_searching",2),v([y()],g.prototype,"_error",2),v([y()],g.prototype,"_status",2),v([y()],g.prototype,"_images",2),v([y()],g.prototype,"_devicesOpen",2),v([y()],g.prototype,"_queueOpen",2),v([y()],g.prototype,"_queue",2),g=v([St(at)],g);window.customCards=window.customCards||[];window.customCards.some(r=>r.type===at)||window.customCards.push({type:at,name:"Aurral",description:"Now playing, playback control, search, and add to library for Aurral.",preview:!1,documentationURL:"https://github.com/cladkins/HA-Aurral"});export{g as AurralCard,Bt as currentPosition,Et as formatTime};
/*! Bundled license information:

@lit/reactive-element/css-tag.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@lit/reactive-element/reactive-element.js:
lit-html/lit-html.js:
lit-element/lit-element.js:
@lit/reactive-element/decorators/custom-element.js:
@lit/reactive-element/decorators/property.js:
@lit/reactive-element/decorators/state.js:
@lit/reactive-element/decorators/event-options.js:
@lit/reactive-element/decorators/base.js:
@lit/reactive-element/decorators/query.js:
@lit/reactive-element/decorators/query-all.js:
@lit/reactive-element/decorators/query-async.js:
@lit/reactive-element/decorators/query-assigned-nodes.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/is-server.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@lit/reactive-element/decorators/query-assigned-elements.js:
  (**
   * @license
   * Copyright 2021 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)
*/
