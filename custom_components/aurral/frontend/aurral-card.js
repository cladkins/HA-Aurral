var kt=Object.defineProperty;var Lt=Object.getOwnPropertyDescriptor;var m=(a,e,t,s)=>{for(var i=s>1?void 0:s?Lt(e,t):e,r=a.length-1,o;r>=0;r--)(o=a[r])&&(i=(s?o(e,t,i):o(i))||i);return s&&i&&kt(e,t,i),i};var j=globalThis,D=j.ShadowRoot&&(j.ShadyCSS===void 0||j.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,F=Symbol(),lt=new WeakMap,H=class{constructor(e,t,s){if(this._$cssResult$=!0,s!==F)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(D&&e===void 0){let s=t!==void 0&&t.length===1;s&&(e=lt.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),s&&lt.set(t,e))}return e}toString(){return this.cssText}},ct=a=>new H(typeof a=="string"?a:a+"",void 0,F),Y=(a,...e)=>{let t=a.length===1?a[0]:e.reduce((s,i,r)=>s+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+a[r+1],a[0]);return new H(t,a,F)},ut=(a,e)=>{if(D)a.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of e){let s=document.createElement("style"),i=j.litNonce;i!==void 0&&s.setAttribute("nonce",i),s.textContent=t.cssText,a.appendChild(s)}},K=D?a=>a:a=>a instanceof CSSStyleSheet?(e=>{let t="";for(let s of e.cssRules)t+=s.cssText;return ct(t)})(a):a;var{is:Pt,defineProperty:Rt,getOwnPropertyDescriptor:Mt,getOwnPropertyNames:Ct,getOwnPropertySymbols:Ht,getPrototypeOf:Ot}=Object,z=globalThis,ht=z.trustedTypes,qt=ht?ht.emptyScript:"",Vt=z.reactiveElementPolyfillSupport,O=(a,e)=>a,q={toAttribute(a,e){switch(e){case Boolean:a=a?qt:null;break;case Object:case Array:a=a==null?a:JSON.stringify(a)}return a},fromAttribute(a,e){let t=a;switch(e){case Boolean:t=a!==null;break;case Number:t=a===null?null:Number(a);break;case Object:case Array:try{t=JSON.parse(a)}catch{t=null}}return t}},B=(a,e)=>!Pt(a,e),dt={attribute:!0,type:String,converter:q,reflect:!1,useDefault:!1,hasChanged:B};Symbol.metadata??=Symbol("metadata"),z.litPropertyMetadata??=new WeakMap;var w=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=dt){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let s=Symbol(),i=this.getPropertyDescriptor(e,s,t);i!==void 0&&Rt(this.prototype,e,i)}}static getPropertyDescriptor(e,t,s){let{get:i,set:r}=Mt(this.prototype,e)??{get(){return this[t]},set(o){this[t]=o}};return{get:i,set(o){let l=i?.call(this);r?.call(this,o),this.requestUpdate(e,l,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??dt}static _$Ei(){if(this.hasOwnProperty(O("elementProperties")))return;let e=Ot(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(O("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(O("properties"))){let t=this.properties,s=[...Ct(t),...Ht(t)];for(let i of s)this.createProperty(i,t[i])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[s,i]of t)this.elementProperties.set(s,i)}this._$Eh=new Map;for(let[t,s]of this.elementProperties){let i=this._$Eu(t,s);i!==void 0&&this._$Eh.set(i,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let s=new Set(e.flat(1/0).reverse());for(let i of s)t.unshift(K(i))}else e!==void 0&&t.push(K(e));return t}static _$Eu(e,t){let s=t.attribute;return s===!1?void 0:typeof s=="string"?s:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let s of t.keys())this.hasOwnProperty(s)&&(e.set(s,this[s]),delete this[s]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return ut(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,s){this._$AK(e,s)}_$ET(e,t){let s=this.constructor.elementProperties.get(e),i=this.constructor._$Eu(e,s);if(i!==void 0&&s.reflect===!0){let r=(s.converter?.toAttribute!==void 0?s.converter:q).toAttribute(t,s.type);this._$Em=e,r==null?this.removeAttribute(i):this.setAttribute(i,r),this._$Em=null}}_$AK(e,t){let s=this.constructor,i=s._$Eh.get(e);if(i!==void 0&&this._$Em!==i){let r=s.getPropertyOptions(i),o=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:q;this._$Em=i;let l=o.fromAttribute(t,r.type);this[i]=l??this._$Ej?.get(i)??l,this._$Em=null}}requestUpdate(e,t,s,i=!1,r){if(e!==void 0){let o=this.constructor;if(i===!1&&(r=this[e]),s??=o.getPropertyOptions(e),!((s.hasChanged??B)(r,t)||s.useDefault&&s.reflect&&r===this._$Ej?.get(e)&&!this.hasAttribute(o._$Eu(e,s))))return;this.C(e,t,s)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,t,{useDefault:s,reflect:i,wrapped:r},o){s&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,o??t??this[e]),r!==!0||o!==void 0)||(this._$AL.has(e)||(this.hasUpdated||s||(t=void 0),this._$AL.set(e,t)),i===!0&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[i,r]of this._$Ep)this[i]=r;this._$Ep=void 0}let s=this.constructor.elementProperties;if(s.size>0)for(let[i,r]of s){let{wrapped:o}=r,l=this[i];o!==!0||this._$AL.has(i)||l===void 0||this.C(i,void 0,r,l)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(s=>s.hostUpdate?.()),this.update(t)):this._$EM()}catch(s){throw e=!1,this._$EM(),s}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(e){}firstUpdated(e){}};w.elementStyles=[],w.shadowRootOptions={mode:"open"},w[O("elementProperties")]=new Map,w[O("finalized")]=new Map,Vt?.({ReactiveElement:w}),(z.reactiveElementVersions??=[]).push("2.1.2");var it=globalThis,pt=a=>a,W=it.trustedTypes,_t=W?W.createPolicy("lit-html",{createHTML:a=>a}):void 0,vt="$lit$",A=`lit$${Math.random().toFixed(9).slice(2)}$`,$t="?"+A,Tt=`<${$t}>`,P=document,T=()=>P.createComment(""),U=a=>a===null||typeof a!="object"&&typeof a!="function",rt=Array.isArray,Ut=a=>rt(a)||typeof a?.[Symbol.iterator]=="function",X=`[ 	
\f\r]`,V=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,mt=/-->/g,yt=/>/g,k=RegExp(`>|${X}(?:([^\\s"'>=/]+)(${X}*=${X}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),gt=/'/g,bt=/"/g,xt=/^(?:script|style|textarea|title)$/i,at=a=>(e,...t)=>({_$litType$:a,strings:e,values:t}),n=at(1),Kt=at(2),Xt=at(3),R=Symbol.for("lit-noChange"),c=Symbol.for("lit-nothing"),ft=new WeakMap,L=P.createTreeWalker(P,129);function wt(a,e){if(!rt(a)||!a.hasOwnProperty("raw"))throw Error("invalid template strings array");return _t!==void 0?_t.createHTML(e):e}var Nt=(a,e)=>{let t=a.length-1,s=[],i,r=e===2?"<svg>":e===3?"<math>":"",o=V;for(let l=0;l<t;l++){let u=a[l],_,b,d=-1,f=0;for(;f<u.length&&(o.lastIndex=f,b=o.exec(u),b!==null);)f=o.lastIndex,o===V?b[1]==="!--"?o=mt:b[1]!==void 0?o=yt:b[2]!==void 0?(xt.test(b[2])&&(i=RegExp("</"+b[2],"g")),o=k):b[3]!==void 0&&(o=k):o===k?b[0]===">"?(o=i??V,d=-1):b[1]===void 0?d=-2:(d=o.lastIndex-b[2].length,_=b[1],o=b[3]===void 0?k:b[3]==='"'?bt:gt):o===bt||o===gt?o=k:o===mt||o===yt?o=V:(o=k,i=void 0);let $=o===k&&a[l+1].startsWith("/>")?" ":"";r+=o===V?u+Tt:d>=0?(s.push(_),u.slice(0,d)+vt+u.slice(d)+A+$):u+A+(d===-2?l:$)}return[wt(a,r+(a[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),s]},N=class a{constructor({strings:e,_$litType$:t},s){let i;this.parts=[];let r=0,o=0,l=e.length-1,u=this.parts,[_,b]=Nt(e,t);if(this.el=a.createElement(_,s),L.currentNode=this.el.content,t===2||t===3){let d=this.el.content.firstChild;d.replaceWith(...d.childNodes)}for(;(i=L.nextNode())!==null&&u.length<l;){if(i.nodeType===1){if(i.hasAttributes())for(let d of i.getAttributeNames())if(d.endsWith(vt)){let f=b[o++],$=i.getAttribute(d).split(A),x=/([.?@])?(.*)/.exec(f);u.push({type:1,index:r,name:x[2],strings:$,ctor:x[1]==="."?G:x[1]==="?"?tt:x[1]==="@"?et:C}),i.removeAttribute(d)}else d.startsWith(A)&&(u.push({type:6,index:r}),i.removeAttribute(d));if(xt.test(i.tagName)){let d=i.textContent.split(A),f=d.length-1;if(f>0){i.textContent=W?W.emptyScript:"";for(let $=0;$<f;$++)i.append(d[$],T()),L.nextNode(),u.push({type:2,index:++r});i.append(d[f],T())}}}else if(i.nodeType===8)if(i.data===$t)u.push({type:2,index:r});else{let d=-1;for(;(d=i.data.indexOf(A,d+1))!==-1;)u.push({type:7,index:r}),d+=A.length-1}r++}}static createElement(e,t){let s=P.createElement("template");return s.innerHTML=e,s}};function M(a,e,t=a,s){if(e===R)return e;let i=s!==void 0?t._$Co?.[s]:t._$Cl,r=U(e)?void 0:e._$litDirective$;return i?.constructor!==r&&(i?._$AO?.(!1),r===void 0?i=void 0:(i=new r(a),i._$AT(a,t,s)),s!==void 0?(t._$Co??=[])[s]=i:t._$Cl=i),i!==void 0&&(e=M(a,i._$AS(a,e.values),i,s)),e}var J=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:s}=this._$AD,i=(e?.creationScope??P).importNode(t,!0);L.currentNode=i;let r=L.nextNode(),o=0,l=0,u=s[0];for(;u!==void 0;){if(o===u.index){let _;u.type===2?_=new I(r,r.nextSibling,this,e):u.type===1?_=new u.ctor(r,u.name,u.strings,this,e):u.type===6&&(_=new st(r,this,e)),this._$AV.push(_),u=s[++l]}o!==u?.index&&(r=L.nextNode(),o++)}return L.currentNode=P,i}p(e){let t=0;for(let s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(e,s,t),t+=s.strings.length-2):s._$AI(e[t])),t++}},I=class a{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,s,i){this.type=2,this._$AH=c,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=s,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=M(this,e,t),U(e)?e===c||e==null||e===""?(this._$AH!==c&&this._$AR(),this._$AH=c):e!==this._$AH&&e!==R&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):Ut(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==c&&U(this._$AH)?this._$AA.nextSibling.data=e:this.T(P.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:s}=e,i=typeof s=="number"?this._$AC(e):(s.el===void 0&&(s.el=N.createElement(wt(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===i)this._$AH.p(t);else{let r=new J(i,this),o=r.u(this.options);r.p(t),this.T(o),this._$AH=r}}_$AC(e){let t=ft.get(e.strings);return t===void 0&&ft.set(e.strings,t=new N(e)),t}k(e){rt(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,s,i=0;for(let r of e)i===t.length?t.push(s=new a(this.O(T()),this.O(T()),this,this.options)):s=t[i],s._$AI(r),i++;i<t.length&&(this._$AR(s&&s._$AB.nextSibling,i),t.length=i)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let s=pt(e).nextSibling;pt(e).remove(),e=s}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},C=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,s,i,r){this.type=1,this._$AH=c,this._$AN=void 0,this.element=e,this.name=t,this._$AM=i,this.options=r,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=c}_$AI(e,t=this,s,i){let r=this.strings,o=!1;if(r===void 0)e=M(this,e,t,0),o=!U(e)||e!==this._$AH&&e!==R,o&&(this._$AH=e);else{let l=e,u,_;for(e=r[0],u=0;u<r.length-1;u++)_=M(this,l[s+u],t,u),_===R&&(_=this._$AH[u]),o||=!U(_)||_!==this._$AH[u],_===c?e=c:e!==c&&(e+=(_??"")+r[u+1]),this._$AH[u]=_}o&&!i&&this.j(e)}j(e){e===c?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},G=class extends C{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===c?void 0:e}},tt=class extends C{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==c)}},et=class extends C{constructor(e,t,s,i,r){super(e,t,s,i,r),this.type=5}_$AI(e,t=this){if((e=M(this,e,t,0)??c)===R)return;let s=this._$AH,i=e===c&&s!==c||e.capture!==s.capture||e.once!==s.once||e.passive!==s.passive,r=e!==c&&(s===c||i);i&&this.element.removeEventListener(this.name,this,s),r&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},st=class{constructor(e,t,s){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(e){M(this,e)}};var It=it.litHtmlPolyfillSupport;It?.(N,I),(it.litHtmlVersions??=[]).push("3.3.3");var At=(a,e,t)=>{let s=t?.renderBefore??e,i=s._$litPart$;if(i===void 0){let r=t?.renderBefore??null;s._$litPart$=i=new I(e.insertBefore(T(),r),r,void 0,t??{})}return i._$AI(a),i};var ot=globalThis,S=class extends w{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=At(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return R}};S._$litElement$=!0,S.finalized=!0,ot.litElementHydrateSupport?.({LitElement:S});var jt=ot.litElementPolyfillSupport;jt?.({LitElement:S});(ot.litElementVersions??=[]).push("4.2.2");var St=a=>(e,t)=>{t!==void 0?t.addInitializer(()=>{customElements.define(a,e)}):customElements.define(a,e)};var Dt={attribute:!0,type:String,converter:q,reflect:!1,hasChanged:B},zt=(a=Dt,e,t)=>{let{kind:s,metadata:i}=t,r=globalThis.litPropertyMetadata.get(i);if(r===void 0&&globalThis.litPropertyMetadata.set(i,r=new Map),s==="setter"&&((a=Object.create(a)).wrapped=!0),r.set(t.name,a),s==="accessor"){let{name:o}=t;return{set(l){let u=e.get.call(this);e.set.call(this,l),this.requestUpdate(o,u,a,!0,l)},init(l){return l!==void 0&&this.C(o,void 0,a,l),l}}}if(s==="setter"){let{name:o}=t;return function(l){let u=this[o];e.call(this,l),this.requestUpdate(o,u,a,!0,l)}}throw Error("Unsupported decorator location: "+s)};function Z(a){return(e,t)=>typeof t=="object"?zt(a,e,t):((s,i,r)=>{let o=i.hasOwnProperty(r);return i.constructor.createProperty(r,s),o?Object.getOwnPropertyDescriptor(i,r):void 0})(a,e,t)}function g(a){return Z({...a,state:!0,attribute:!1})}var nt="aurral-card",E="aurral",v={PAUSE:1,SEEK:2,VOLUME_SET:4,PREVIOUS:16,NEXT:32,PLAY_MEDIA:512,SELECT_SOURCE:2048,PLAY:16384,SHUFFLE_SET:32768,REPEAT_SET:262144},h={play:"M8,5.14V19.14L19,12.14L8,5.14Z",pause:"M14,19H18V5H14M6,19H10V5H6V19Z",next:"M16,18H18V6H16M6,18L14.5,12L6,6V18Z",previous:"M6,18V6H8V18H6M9.5,12L18,6V18L9.5,12Z",search:"M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z",plus:"M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",check:"M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z",queue:"M3 16H10V14H3M18 14V10H16V14H12V16H16V20H18V16H22V14M14 6H3V8H14M14 10H3V12H14V10Z",close:"M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",note:"M12,3V12.26C11.5,12.09 11,12 10.5,12C8,12 6,14 6,16.5C6,19 8,21 10.5,21C13,21 15,19 15,16.5V6H19V3H12Z",album:"M12,11A1,1 0 0,0 11,12A1,1 0 0,0 12,13A1,1 0 0,0 13,12A1,1 0 0,0 12,11M12,16.5C9.5,16.5 7.5,14.5 7.5,12C7.5,9.5 9.5,7.5 12,7.5C14.5,7.5 16.5,9.5 16.5,12C16.5,14.5 14.5,16.5 12,16.5M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z",queueList:"M15,6H3V8H15V6M15,10H3V12H15V10M3,16H11V14H3V16M17,6V14.18C16.69,14.07 16.35,14 16,14A3,3 0 0,0 13,17A3,3 0 0,0 16,20A3,3 0 0,0 19,17V8H22V6H17Z",shuffle:"M14.83,13.41L13.42,14.82L16.55,17.95L14.5,20H20V14.5L17.96,16.54L14.83,13.41M14.5,4L16.54,6.04L4,18.59L5.41,20L17.96,7.46L20,9.5V4M10.59,9.17L5.41,4L4,5.41L9.17,10.58L10.59,9.17Z",repeat:"M17,17H7V14L3,18L7,22V19H19V13H17M7,7H17V10L21,6L17,2V5H5V11H7V7Z",repeatOne:"M13,15V9H12L10,10V11H11.5V15M17,17H7V14L3,18L7,22V19H19V13H17M7,7H17V10L21,6L17,2V5H5V11H7V7Z",speaker:"M12,12A3,3 0 0,0 9,15A3,3 0 0,0 12,18A3,3 0 0,0 15,15A3,3 0 0,0 12,12M12,20A5,5 0 0,1 7,15A5,5 0 0,1 12,10A5,5 0 0,1 17,15A5,5 0 0,1 12,20M12,4A2,2 0 0,1 14,6A2,2 0 0,1 12,8C10.89,8 10,7.1 10,6C10,4.89 10.89,4 12,4M17,2H7C5.89,2 5,2.89 5,4V20A2,2 0 0,0 7,22H17A2,2 0 0,0 19,20V4C19,2.89 18.1,2 17,2Z",volume:"M14,3.23V5.29C16.89,6.15 19,8.83 19,12C19,15.17 16.89,17.84 14,18.7V20.77C18,19.86 21,16.28 21,12C21,7.72 18,4.14 14,3.23M16.5,12C16.5,10.23 15.5,8.71 14,7.97V16C15.5,15.29 16.5,13.76 16.5,12M3,9V15H7L12,20V4L7,9H3Z"},Et=a=>{let e=Math.max(0,Math.floor(Number.isFinite(a)?a:0)),t=Math.floor(e/60),s=String(e%60).padStart(2,"0");return t>=60?`${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}:${s}`:`${t}:${s}`},Bt=(a,e)=>{let t=Number(a.attributes.media_position);if(!Number.isFinite(t))return 0;let s=Number(a.attributes.media_duration)||1/0,i=Date.parse(String(a.attributes.media_position_updated_at??"")),r=a.state==="playing"&&Number.isFinite(i)?(e-i)/1e3:0;return Math.min(s,Math.max(0,t+r))},y=a=>n`<svg viewBox="0 0 24 24" aria-hidden="true"><path d=${a}></path></svg>`,p=class extends S{constructor(){super(...arguments);this._now=Date.now();this._query="";this._searching=!1;this._error="";this._status={};this._images={};this._devicesOpen=!1;this._queueOpen=!1;this._queueSeq=0;this._libraryOpen=!1;this._albums=[];this._libraryMore=!1;this._libraryLoading=!1;this._libraryPage=0;this._playlistsOpen=!1;this._playlistsLoading=!1;this._searchSeq=0}static getConfigForm(){return{schema:[{name:"entity",required:!0,selector:{entity:{filter:{domain:"media_player",integration:E}}}},{name:"title",selector:{text:{}}},{name:"show_search",default:!0,selector:{boolean:{}}},{name:"show_volume",default:!0,selector:{boolean:{}}},{name:"show_devices",default:!0,selector:{boolean:{}}},{name:"show_queue",default:!0,selector:{boolean:{}}},{name:"show_library",default:!0,selector:{boolean:{}}},{name:"show_playlists",default:!0,selector:{boolean:{}}},{name:"library_sort",default:"default",selector:{select:{mode:"dropdown",options:[{value:"default",label:"Aurral default"},{value:"played",label:"Recently played"},{value:"plays",label:"Most played"},{value:"released",label:"Newest release"},{value:"random",label:"Random"}]}}}],computeLabel:t=>({entity:"Aurral player",title:"Title (optional)",show_search:"Show search and add to library",show_volume:"Show volume slider",show_devices:"Show the playback device picker",show_queue:"Show the queue button",show_library:"Show the library button",show_playlists:"Show the playlists button",library_sort:"Library album order"})[t.name]}}static getStubConfig(t){return{entity:Object.keys(t.states).find(i=>i.startsWith("media_player.")&&t.entities?.[i]?.platform===E)??"",show_search:!0,show_volume:!0,show_devices:!0,show_queue:!0,show_library:!0,show_playlists:!0}}setConfig(t){if(!t||typeof t.entity!="string"||!t.entity.startsWith("media_player."))throw new Error("Pick the Aurral media player entity");this._config={show_search:!0,show_volume:!0,show_devices:!0,show_queue:!0,show_library:!0,show_playlists:!0,...t},this._albums=[],this._libraryPage=0,this._libraryMore=!1,this._libraryOpen&&this._loadLibrary(!0)}getCardSize(){return this._config?.show_search?6:3}getGridOptions(){return{columns:12,min_columns:6,rows:"auto"}}connectedCallback(){super.connectedCallback(),this._timer=window.setInterval(()=>{this._stateObj?.state==="playing"&&(this._now=Date.now())},1e3)}disconnectedCallback(){super.disconnectedCallback(),window.clearInterval(this._timer),Object.values(this._images).forEach(t=>URL.revokeObjectURL(t)),this._images={}}get _stateObj(){return this._config?this.hass?.states[this._config.entity]:void 0}_supports(t){return(Number(this._stateObj?.attributes.supported_features)&t)!==0}get _entryId(){let t=this._stateObj?.attributes.config_entry_id;return typeof t=="string"?t:void 0}async _player(t,s={}){try{this._error="",await this.hass.callService("media_player",t,{entity_id:this._config.entity,...s})}catch(i){this._error=this._message(i)}}_message(t){let s=t?.message;return typeof s=="string"&&s?s:"Something went wrong"}_seek(t){let s=Number(this._stateObj?.attributes.media_duration);if(!this._supports(v.SEEK)||!(s>0))return;let r=t.currentTarget.getBoundingClientRect(),o=Math.min(1,Math.max(0,(t.clientX-r.left)/r.width));this._player("media_seek",{seek_position:Math.round(o*s)})}_renderDevices(t){if(!this._config?.show_devices)return c;let s=t.attributes.source_list,i=Array.isArray(s)?s.filter(l=>typeof l=="string"):[],r=typeof t.attributes.source=="string"?t.attributes.source:"";if(!i.length){let l=t.attributes.live_control===!0?"Open Aurral on a device, or add speakers in the Aurral integration options":"Add speakers in the Aurral integration options";return n`<div class="device-row"><span class="device none">${y(h.speaker)} ${l}</span></div>`}let o=this._supports(v.SELECT_SOURCE)&&(i.length>1||!r);return n`<div class="device-row">
        <button
          class="device"
          aria-label="Playback device"
          aria-expanded=${this._devicesOpen?"true":"false"}
          ?disabled=${!o}
          @click=${()=>this._devicesOpen=!this._devicesOpen}
        >
          ${y(h.speaker)}
          <span>${r||"Pick a device"}</span>
        </button>
      </div>
      ${this._devicesOpen&&o?n`<ul class="devices" role="listbox" aria-label="Playback devices">
            ${i.map(l=>n`<li>
                  <button
                    class="device-option ${l===r?"selected":""}"
                    role="option"
                    aria-selected=${l===r?"true":"false"}
                    @click=${()=>this._selectDevice(l)}
                  >
                    ${y(l===r?h.check:h.speaker)}
                    <span>${l}</span>
                  </button>
                </li>`)}
          </ul>`:c}`}updated(){let t=this._stateObj?.attributes.queue_signature;this._queueOpen&&typeof t=="string"&&t!==this._queueSignature&&this._loadQueue()}async _loadQueue(){if(!this.hass)return;let t=this._stateObj?.attributes.queue_signature;this._queueSignature=typeof t=="string"?t:void 0;let s=++this._queueSeq;try{let i={};this._entryId&&(i.config_entry_id=this._entryId);let r=await this.hass.callWS({type:"call_service",domain:E,service:"get_queue",service_data:i,return_response:!0});if(s!==this._queueSeq)return;this._queue=r.response,r.response.tracks.forEach(o=>void this._loadImage(o.image_path))}catch(i){s===this._queueSeq&&(this._error=this._message(i))}}_toggleQueue(){this._queueOpen=!this._queueOpen,this._queueOpen&&this._loadQueue()}async _queueAction(t,s){if(this.hass){try{this._error="";let i={index:s};this._entryId&&(i.config_entry_id=this._entryId),await this.hass.callService(E,t,i)}catch(i){this._error=this._message(i)}this._loadQueue()}}_renderQueue(){if(!this._config?.show_queue)return c;let t=this._queue,s=this._queueOpen&&t?` (${t.total})`:"";return n`<div class="device-row">
        <button
          class="device"
          aria-label="Queue"
          aria-expanded=${this._queueOpen?"true":"false"}
          @click=${this._toggleQueue}
        >
          ${y(h.queueList)}
          <span>Queue${s}</span>
        </button>
      </div>
      ${this._queueOpen&&t?t.tracks.length?n`<ul class="results queue">
              ${t.tracks.map(i=>n`<li class=${i.is_current?"current":""}>
                    ${this._art(i)}
                    <div class="text">
                      <div class="primary-text">${i.title}</div>
                      <div class="secondary-text">${[i.artist,i.album].filter(Boolean).join(" \xB7 ")}</div>
                    </div>
                    ${t.editable?n`${i.is_current?n`<span class="badge">Playing</span>`:n`<button
                                class="action"
                                title="Play this"
                                aria-label=${`Play ${i.title}`}
                                @click=${()=>this._queueAction("queue_jump",i.index)}
                              >
                                ${y(h.play)}
                              </button>`}
                          <button
                            class="action"
                            title="Remove from queue"
                            aria-label=${`Remove ${i.title}`}
                            @click=${()=>this._queueAction("queue_remove",i.index)}
                          >
                            ${y(h.close)}
                          </button>`:i.is_current?n`<span class="badge">Last played</span>`:c}
                  </li>`)}
            </ul>
            ${t.total>t.tracks.length?n`<div class="empty">Showing ${t.tracks.length} of ${t.total}</div>`:c}`:n`<div class="empty">The queue is empty</div>`:c}`}async _selectDevice(t){this._devicesOpen=!1,await this._player("select_source",{source:t})}async _search(t){t?.preventDefault();let s=this._query.trim();if(!s||!this.hass)return;let i=++this._searchSeq;this._searching=!0,this._error="";try{let r={query:s,limit:8};this._entryId&&(r.config_entry_id=this._entryId);let o=await this.hass.callWS({type:"call_service",domain:E,service:"search",service_data:r,return_response:!0});if(i!==this._searchSeq)return;this._results=o.response,this._status={},[...o.response.tracks,...o.response.albums].forEach(l=>void this._loadImage(l.image_path))}catch(r){i===this._searchSeq&&(this._error=this._message(r))}finally{i===this._searchSeq&&(this._searching=!1)}}_clear(){this._searchSeq++,this._query="",this._results=void 0,this._searching=!1,this._error=""}async _loadImage(t){if(!(!t||this._images[t]||!this.hass||!this._entryId))try{let s=`/api/aurral/image/${encodeURIComponent(this._entryId)}?path=${encodeURIComponent(t)}`,i=await this.hass.fetchWithAuth(s);if(!i.ok)return;let r=await i.blob();if(!r.type.startsWith("image/"))return;this._images={...this._images,[t]:URL.createObjectURL(r)}}catch{}}async _act(t,s,i){if(!(this._status[t]==="busy"||!this.hass)){this._status={...this._status,[t]:"busy"};try{this._entryId&&(i.config_entry_id=this._entryId),await this.hass.callService(E,s,i),this._status={...this._status,[t]:"done"},s!=="add_track"&&s!=="add_album"&&window.setTimeout(()=>{let{[t]:r,...o}=this._status;this._status=o},2500)}catch(r){this._status={...this._status,[t]:"error"},this._error=this._message(r)}}}_art(t){let s=t.image_url??(t.image_path?this._images[t.image_path]:void 0);return s?n`<img class="thumb" src=${s} alt="" loading="lazy" referrerpolicy="no-referrer" />`:n`<div class="thumb placeholder">${y(h.note)}</div>`}_button(t,s,i,r,o=!1){let l=this._status[t];return n`<button
      class="action ${o?"primary":""} ${l??""}"
      title=${s}
      aria-label=${s}
      ?disabled=${l==="busy"||l==="done"}
      @click=${r}
    >
      ${y(l==="done"?h.check:i)}
    </button>`}_trackRow(t,s){let i=`t${s}`,r=t.in_library&&this._supports(v.PLAY_MEDIA),o={library_album_id:t.library_album_id,library_track_id:t.library_track_id};return n`<li>
      ${this._art(t)}
      <div class="text">
        <div class="primary-text">${t.title}</div>
        <div class="secondary-text">${[t.artist,t.album].filter(Boolean).join(" \xB7 ")}</div>
      </div>
      ${t.in_library?r?n`${this._button(`${i}q`,"Add to queue",h.queue,()=>this._act(`${i}q`,"play_track",{...o,enqueue:"add"}))}
            ${this._button(`${i}p`,"Play",h.play,()=>this._act(`${i}p`,"play_track",{...o}),!0)}`:n`<span class="badge">In library</span>`:this._button(`${i}a`,"Add to library",h.plus,()=>this._act(`${i}a`,"add_track",{artist:t.artist??"",title:t.title,...t.album?{album:t.album}:{},...t.artist_mbid?{artist_mbid:t.artist_mbid}:{},...t.album_mbid?{album_mbid:t.album_mbid}:{},...t.track_mbid?{track_mbid:t.track_mbid}:{}}),!0)}
    </li>`}async _loadLibrary(t){if(!(!this.hass||this._libraryLoading)){this._libraryLoading=!0;try{let s=t?1:this._libraryPage+1,i={page:s,page_size:24,sort:this._config?.library_sort??"default"};this._entryId&&(i.config_entry_id=this._entryId);let r=await this.hass.callWS({type:"call_service",domain:E,service:"browse_albums",service_data:i,return_response:!0});this._libraryPage=s,this._albums=t?r.response.albums:[...this._albums,...r.response.albums],this._libraryMore=r.response.has_more,r.response.albums.forEach(o=>void this._loadImage(o.image_path))}catch(s){this._error=this._message(s)}finally{this._libraryLoading=!1}}}async _loadPlaylists(){if(!(!this.hass||this._playlistsLoading)){this._playlistsLoading=!0;try{let t={};this._entryId&&(t.config_entry_id=this._entryId);let s=await this.hass.callWS({type:"call_service",domain:E,service:"browse_playlists",service_data:t,return_response:!0});this._playlists=s.response.playlists,s.response.playlists.forEach(i=>void this._loadImage(i.image_path))}catch(t){this._error=this._message(t),this._playlists=this._playlists??[]}finally{this._playlistsLoading=!1}}}_togglePlaylists(){this._playlistsOpen=!this._playlistsOpen,this._playlistsOpen&&this._loadPlaylists()}_renderPlaylists(){if(!this._config?.show_playlists)return c;let t=this._supports(v.PLAY_MEDIA),s=this._playlists;return n`<div class="device-row">
        <button
          class="device"
          aria-label="Playlists"
          aria-expanded=${this._playlistsOpen?"true":"false"}
          @click=${this._togglePlaylists}
        >
          ${y(h.queue)}
          <span>Playlists</span>
        </button>
      </div>
      ${this._playlistsOpen?this._playlistsLoading&&!s?n`<div class="empty">Loading…</div>`:s&&s.length?n`${t?c:n`<div class="empty">Pick a playback device to play a playlist</div>`}
                <ul class="results">
                  ${s.map(i=>{let r=`p${i.playlist_id}`,o=i.track_count===null?"":`${i.track_count} ${i.track_count===1?"song":"songs"}`;return n`<li>
                      ${this._art(i)}
                      <div class="text">
                        <div class="primary-text">${i.name}</div>
                        <div class="secondary-text">${[i.owner,o].filter(Boolean).join(" \xB7 ")}</div>
                      </div>
                      ${t?n`${this._button(`${r}s`,`Shuffle ${i.name}`,h.shuffle,()=>this._act(`${r}s`,"play_playlist",{playlist_id:i.playlist_id,shuffle:!0}))}
                            ${this._button(r,`Play ${i.name}`,h.play,()=>this._act(r,"play_playlist",{playlist_id:i.playlist_id}),!0)}`:c}
                    </li>`})}
                </ul>`:n`<div class="empty">No playlists yet. Add usernames in the Aurral integration options.</div>`:c}`}_toggleLibrary(){this._libraryOpen=!this._libraryOpen,this._libraryOpen&&!this._albums.length&&this._loadLibrary(!0)}_renderLibrary(){if(!this._config?.show_library)return c;let t=this._supports(v.PLAY_MEDIA);return n`<div class="device-row">
        <button
          class="device"
          aria-label="Library"
          aria-expanded=${this._libraryOpen?"true":"false"}
          @click=${this._toggleLibrary}
        >
          ${y(h.album)}
          <span>Library</span>
        </button>
      </div>
      ${this._libraryOpen?n`${!t&&this._albums.length?n`<div class="empty">Pick a playback device to play an album</div>`:c}
            <div class="grid">
              ${this._albums.map(s=>{let i=`l${s.library_album_id}`,r=s.image_path?this._images[s.image_path]:void 0;return n`<button
                  class="tile ${this._status[i]??""}"
                  aria-label=${`Play album ${s.title}`}
                  ?disabled=${!t||this._status[i]==="busy"}
                  @click=${()=>this._act(i,"play_album",{library_album_id:s.library_album_id})}
                >
                  ${r?n`<img src=${r} alt="" loading="lazy" />`:n`<div class="tile-art placeholder">${y(h.note)}</div>`}
                  <span class="tile-title">${s.title}</span>
                  <span class="tile-sub">${s.artist??""}</span>
                </button>`})}
            </div>
            ${this._libraryLoading?n`<div class="empty">Loading…</div>`:c}
            ${!this._libraryLoading&&!this._albums.length?n`<div class="empty">No albums in the library yet</div>`:c}
            ${this._libraryMore&&!this._libraryLoading?n`<div class="device-row center">
                  <button class="device" @click=${()=>this._loadLibrary(!1)}>${y(h.plus)}<span>More albums</span></button>
                </div>`:c}`:c}`}_albumRow(t,s){let i=`a${s}`;return t.in_library?n`<li>
      ${this._art(t)}
      <div class="text">
        <div class="primary-text">${t.title}</div>
        <div class="secondary-text">${["Album",t.artist].filter(Boolean).join(" \xB7 ")}</div>
      </div>
      ${this._button(i,"Play album",h.play,()=>this._act(i,"play_album",{library_album_id:t.library_album_id}),!0)}
    </li>`:n`<li>
        ${this._art(t)}
        <div class="text">
          <div class="primary-text">${t.title}</div>
          <div class="secondary-text">${["Album",t.artist].filter(Boolean).join(" \xB7 ")}</div>
        </div>
        ${this._button(i,"Add album to library",h.plus,()=>this._act(i,"add_album",{album_mbid:t.album_mbid,album_name:t.title,artist_mbid:t.artist_mbid,artist_name:t.artist??""}),!0)}
      </li>`}_renderResults(){if(!this._results)return c;let t=this._results.tracks.filter(r=>r.in_library||r.artist),s=this._supports(v.PLAY_MEDIA),i=this._results.albums.filter(r=>r.in_library?s:!!(r.album_mbid&&r.artist_mbid&&r.artist));return!t.length&&!i.length?n`<div class="empty">No results</div>`:n`<ul class="results">
      ${t.map((r,o)=>this._trackRow(r,o))}
      ${i.map((r,o)=>this._albumRow(r,o))}
    </ul>`}_renderPlayer(t){let s=t.attributes,i=typeof s.media_title=="string"?s.media_title:"",r=[s.media_artist,s.media_album_name].filter(x=>typeof x=="string"&&x).join(" \xB7 "),o=typeof s.entity_picture=="string"?s.entity_picture:"",l=Number(s.media_duration)||0,u=Bt(t,this._now),_=t.state==="playing",b=this._supports(v.PLAY)||this._supports(v.PAUSE),d=Number(s.volume_level),f=s.repeat==="all"||s.repeat==="one"?s.repeat:"off",$=typeof s.source=="string"?"Nothing playing":"Pick a playback device";return n`<div class="now">
        ${o?n`<img class="cover" src=${o} alt="" />`:n`<div class="cover placeholder">${y(h.note)}</div>`}
        <div class="meta">
          <div class="track">${i||$}</div>
          <div class="sub">${i?r:""}</div>
        </div>
      </div>
      ${b?n`<div class="controls">
            ${this._supports(v.SHUFFLE_SET)?n`<button
                  class="toggle ${s.shuffle===!0?"on":""}"
                  aria-label="Shuffle"
                  aria-pressed=${s.shuffle===!0?"true":"false"}
                  @click=${()=>this._player("shuffle_set",{shuffle:s.shuffle!==!0})}
                >
                  ${y(h.shuffle)}
                </button>`:c}
            <button
              aria-label="Previous"
              ?disabled=${!this._supports(v.PREVIOUS)}
              @click=${()=>this._player("media_previous_track")}
            >
              ${y(h.previous)}
            </button>
            <button
              class="main"
              aria-label=${_?"Pause":"Play"}
              @click=${()=>this._player(_?"media_pause":"media_play")}
            >
              ${y(_?h.pause:h.play)}
            </button>
            <button
              aria-label="Next"
              ?disabled=${!this._supports(v.NEXT)}
              @click=${()=>this._player("media_next_track")}
            >
              ${y(h.next)}
            </button>
            ${this._supports(v.REPEAT_SET)?n`<button
                  class="toggle ${f!=="off"?"on":""}"
                  aria-label=${`Repeat: ${f}`}
                  @click=${()=>this._player("repeat_set",{repeat:f==="off"?"all":f==="all"?"one":"off"})}
                >
                  ${y(f==="one"?h.repeatOne:h.repeat)}
                </button>`:c}
          </div>`:c}
      ${i&&l>0?n`<div class="progress-row">
            <span>${Et(u)}</span>
            <div
              class="progress ${this._supports(v.SEEK)?"seekable":""}"
              role="slider"
              aria-label="Position"
              aria-valuemin="0"
              aria-valuemax=${Math.round(l)}
              aria-valuenow=${Math.round(u)}
              @click=${this._seek}
            >
              <div class="bar"><div class="fill" style="width:${u/l*100}%"></div></div>
            </div>
            <span>${Et(l)}</span>
          </div>`:c}
      ${this._renderDevices(t)}
      ${this._renderQueue()}
      ${this._renderLibrary()}
      ${this._renderPlaylists()}
      ${this._config?.show_volume&&this._supports(v.VOLUME_SET)&&Number.isFinite(d)?n`<label class="volume">
            ${y(h.volume)}
            <input
              type="range"
              min="0"
              max="1"
              step="0.02"
              aria-label="Volume"
              .value=${String(d)}
              @change=${x=>this._player("volume_set",{volume_level:Number(x.target.value)})}
            />
          </label>`:c}`}render(){if(!this._config||!this.hass)return c;let t=this._stateObj;return t?n`<ha-card .header=${this._config.title||void 0}>
      <div class="content">
        ${t.state==="unavailable"?n`<div class="empty">Aurral is unavailable</div>`:this._renderPlayer(t)}
        ${this._config.show_search?n`<form class="search" @submit=${this._search}>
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
                ${this._results||this._query?n`<button type="button" aria-label="Clear" @click=${this._clear}>${y(h.close)}</button>`:c}
                <button type="submit" class="primary" aria-label="Search" ?disabled=${this._searching}>
                  ${y(h.search)}
                </button>
              </form>
              ${this._searching?n`<div class="empty">Searching…</div>`:this._renderResults()}`:c}
        ${this._error?n`<div class="message" role="alert">${this._error}</div>`:c}
      </div>
    </ha-card>`:n`<ha-card><div class="empty">Entity ${this._config.entity} was not found</div></ha-card>`}};p.styles=Y`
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
    .device-row.center {
      justify-content: center;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(132px, 1fr));
      gap: 12px;
      max-height: 520px;
      overflow-y: auto;
      overscroll-behavior: contain;
    }
    .tile {
      width: auto;
      height: auto;
      border-radius: 12px;
      padding: 8px;
      background: none;
      display: flex;
      flex-direction: column;
      align-items: stretch;
      text-align: left;
      gap: 2px;
      min-width: 0;
    }
    .tile img,
    .tile-art {
      width: 100%;
      aspect-ratio: 1;
      border-radius: 10px;
      object-fit: cover;
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.15));
      margin-bottom: 6px;
    }
    .tile-art svg {
      width: 44px;
      height: 44px;
    }
    .tile-title,
    .tile-sub {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .tile-sub {
      color: var(--secondary-text-color);
      font-size: 0.9em;
    }
    .tile.busy img,
    .tile.busy .tile-art {
      animation: pulse 1s ease-in-out infinite;
    }
    .tile.done img,
    .tile.done .tile-art {
      outline: 3px solid var(--success-color, #43a047);
    }
    .tile.error img,
    .tile.error .tile-art {
      outline: 3px solid var(--error-color, #db4437);
    }
    .tile.done,
    .tile.error {
      background: none;
      color: var(--primary-text-color);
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
  `,m([Z({attribute:!1})],p.prototype,"hass",2),m([g()],p.prototype,"_config",2),m([g()],p.prototype,"_now",2),m([g()],p.prototype,"_query",2),m([g()],p.prototype,"_results",2),m([g()],p.prototype,"_searching",2),m([g()],p.prototype,"_error",2),m([g()],p.prototype,"_status",2),m([g()],p.prototype,"_images",2),m([g()],p.prototype,"_devicesOpen",2),m([g()],p.prototype,"_queueOpen",2),m([g()],p.prototype,"_queue",2),m([g()],p.prototype,"_libraryOpen",2),m([g()],p.prototype,"_albums",2),m([g()],p.prototype,"_libraryMore",2),m([g()],p.prototype,"_libraryLoading",2),m([g()],p.prototype,"_playlistsOpen",2),m([g()],p.prototype,"_playlists",2),m([g()],p.prototype,"_playlistsLoading",2),p=m([St(nt)],p);window.customCards=window.customCards||[];window.customCards.some(a=>a.type===nt)||window.customCards.push({type:nt,name:"Aurral",description:"Now playing, playback control, search, and add to library for Aurral.",preview:!1,documentationURL:"https://github.com/cladkins/HA-Aurral"});export{p as AurralCard,Bt as currentPosition,Et as formatTime};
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
