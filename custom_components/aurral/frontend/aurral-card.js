var Ct=Object.defineProperty;var kt=Object.getOwnPropertyDescriptor;var v=(r,t,e,s)=>{for(var i=s>1?void 0:s?kt(t,e):t,o=r.length-1,n;o>=0;o--)(n=r[o])&&(i=(s?n(t,e,i):n(i))||i);return s&&i&&Ct(t,e,i),i};var j=globalThis,I=j.ShadowRoot&&(j.ShadyCSS===void 0||j.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,K=Symbol(),lt=new WeakMap,H=class{constructor(t,e,s){if(this._$cssResult$=!0,s!==K)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(I&&t===void 0){let s=e!==void 0&&e.length===1;s&&(t=lt.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),s&&lt.set(e,t))}return t}toString(){return this.cssText}},ct=r=>new H(typeof r=="string"?r:r+"",void 0,K),Y=(r,...t)=>{let e=r.length===1?r[0]:t.reduce((s,i,o)=>s+(n=>{if(n._$cssResult$===!0)return n.cssText;if(typeof n=="number")return n;throw Error("Value passed to 'css' function must be a 'css' function result: "+n+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+r[o+1],r[0]);return new H(e,r,K)},ht=(r,t)=>{if(I)r.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let s=document.createElement("style"),i=j.litNonce;i!==void 0&&s.setAttribute("nonce",i),s.textContent=e.cssText,r.appendChild(s)}},X=I?r=>r:r=>r instanceof CSSStyleSheet?(t=>{let e="";for(let s of t.cssRules)e+=s.cssText;return ct(e)})(r):r;var{is:Rt,defineProperty:Lt,getOwnPropertyDescriptor:Pt,getOwnPropertyNames:Ht,getOwnPropertySymbols:Mt,getPrototypeOf:Tt}=Object,D=globalThis,dt=D.trustedTypes,Ot=dt?dt.emptyScript:"",Vt=D.reactiveElementPolyfillSupport,M=(r,t)=>r,T={toAttribute(r,t){switch(t){case Boolean:r=r?Ot:null;break;case Object:case Array:r=r==null?r:JSON.stringify(r)}return r},fromAttribute(r,t){let e=r;switch(t){case Boolean:e=r!==null;break;case Number:e=r===null?null:Number(r);break;case Object:case Array:try{e=JSON.parse(r)}catch{e=null}}return e}},z=(r,t)=>!Rt(r,t),ut={attribute:!0,type:String,converter:T,reflect:!1,useDefault:!1,hasChanged:z};Symbol.metadata??=Symbol("metadata"),D.litPropertyMetadata??=new WeakMap;var A=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=ut){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let s=Symbol(),i=this.getPropertyDescriptor(t,s,e);i!==void 0&&Lt(this.prototype,t,i)}}static getPropertyDescriptor(t,e,s){let{get:i,set:o}=Pt(this.prototype,t)??{get(){return this[e]},set(n){this[e]=n}};return{get:i,set(n){let a=i?.call(this);o?.call(this,n),this.requestUpdate(t,a,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??ut}static _$Ei(){if(this.hasOwnProperty(M("elementProperties")))return;let t=Tt(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(M("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(M("properties"))){let e=this.properties,s=[...Ht(e),...Mt(e)];for(let i of s)this.createProperty(i,e[i])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[s,i]of e)this.elementProperties.set(s,i)}this._$Eh=new Map;for(let[e,s]of this.elementProperties){let i=this._$Eu(e,s);i!==void 0&&this._$Eh.set(i,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let s=new Set(t.flat(1/0).reverse());for(let i of s)e.unshift(X(i))}else t!==void 0&&e.push(X(t));return e}static _$Eu(t,e){let s=e.attribute;return s===!1?void 0:typeof s=="string"?s:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let s of e.keys())this.hasOwnProperty(s)&&(t.set(s,this[s]),delete this[s]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return ht(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,s){this._$AK(t,s)}_$ET(t,e){let s=this.constructor.elementProperties.get(t),i=this.constructor._$Eu(t,s);if(i!==void 0&&s.reflect===!0){let o=(s.converter?.toAttribute!==void 0?s.converter:T).toAttribute(e,s.type);this._$Em=t,o==null?this.removeAttribute(i):this.setAttribute(i,o),this._$Em=null}}_$AK(t,e){let s=this.constructor,i=s._$Eh.get(t);if(i!==void 0&&this._$Em!==i){let o=s.getPropertyOptions(i),n=typeof o.converter=="function"?{fromAttribute:o.converter}:o.converter?.fromAttribute!==void 0?o.converter:T;this._$Em=i;let a=n.fromAttribute(e,o.type);this[i]=a??this._$Ej?.get(i)??a,this._$Em=null}}requestUpdate(t,e,s,i=!1,o){if(t!==void 0){let n=this.constructor;if(i===!1&&(o=this[t]),s??=n.getPropertyOptions(t),!((s.hasChanged??z)(o,e)||s.useDefault&&s.reflect&&o===this._$Ej?.get(t)&&!this.hasAttribute(n._$Eu(t,s))))return;this.C(t,e,s)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:s,reflect:i,wrapped:o},n){s&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,n??e??this[t]),o!==!0||n!==void 0)||(this._$AL.has(t)||(this.hasUpdated||s||(e=void 0),this._$AL.set(t,e)),i===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[i,o]of this._$Ep)this[i]=o;this._$Ep=void 0}let s=this.constructor.elementProperties;if(s.size>0)for(let[i,o]of s){let{wrapped:n}=o,a=this[i];n!==!0||this._$AL.has(i)||a===void 0||this.C(i,void 0,o,a)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(s=>s.hostUpdate?.()),this.update(e)):this._$EM()}catch(s){throw t=!1,this._$EM(),s}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}};A.elementStyles=[],A.shadowRootOptions={mode:"open"},A[M("elementProperties")]=new Map,A[M("finalized")]=new Map,Vt?.({ReactiveElement:A}),(D.reactiveElementVersions??=[]).push("2.1.2");var it=globalThis,pt=r=>r,B=it.trustedTypes,mt=B?B.createPolicy("lit-html",{createHTML:r=>r}):void 0,bt="$lit$",w=`lit$${Math.random().toFixed(9).slice(2)}$`,$t="?"+w,Ut=`<${$t}>`,k=document,V=()=>k.createComment(""),U=r=>r===null||typeof r!="object"&&typeof r!="function",rt=Array.isArray,Nt=r=>rt(r)||typeof r?.[Symbol.iterator]=="function",J=`[ 	
\f\r]`,O=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,_t=/-->/g,ft=/>/g,E=RegExp(`>|${J}(?:([^\\s"'>=/]+)(${J}*=${J}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),gt=/'/g,vt=/"/g,xt=/^(?:script|style|textarea|title)$/i,ot=r=>(t,...e)=>({_$litType$:r,strings:t,values:e}),h=ot(1),Xt=ot(2),Jt=ot(3),R=Symbol.for("lit-noChange"),c=Symbol.for("lit-nothing"),yt=new WeakMap,C=k.createTreeWalker(k,129);function At(r,t){if(!rt(r)||!r.hasOwnProperty("raw"))throw Error("invalid template strings array");return mt!==void 0?mt.createHTML(t):t}var qt=(r,t)=>{let e=r.length-1,s=[],i,o=t===2?"<svg>":t===3?"<math>":"",n=O;for(let a=0;a<e;a++){let l=r[a],u,m,d=-1,_=0;for(;_<l.length&&(n.lastIndex=_,m=n.exec(l),m!==null);)_=n.lastIndex,n===O?m[1]==="!--"?n=_t:m[1]!==void 0?n=ft:m[2]!==void 0?(xt.test(m[2])&&(i=RegExp("</"+m[2],"g")),n=E):m[3]!==void 0&&(n=E):n===E?m[0]===">"?(n=i??O,d=-1):m[1]===void 0?d=-2:(d=n.lastIndex-m[2].length,u=m[1],n=m[3]===void 0?E:m[3]==='"'?vt:gt):n===vt||n===gt?n=E:n===_t||n===ft?n=O:(n=E,i=void 0);let b=n===E&&r[a+1].startsWith("/>")?" ":"";o+=n===O?l+Ut:d>=0?(s.push(u),l.slice(0,d)+bt+l.slice(d)+w+b):l+w+(d===-2?a:b)}return[At(r,o+(r[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),s]},N=class r{constructor({strings:t,_$litType$:e},s){let i;this.parts=[];let o=0,n=0,a=t.length-1,l=this.parts,[u,m]=qt(t,e);if(this.el=r.createElement(u,s),C.currentNode=this.el.content,e===2||e===3){let d=this.el.content.firstChild;d.replaceWith(...d.childNodes)}for(;(i=C.nextNode())!==null&&l.length<a;){if(i.nodeType===1){if(i.hasAttributes())for(let d of i.getAttributeNames())if(d.endsWith(bt)){let _=m[n++],b=i.getAttribute(d).split(w),x=/([.?@])?(.*)/.exec(_);l.push({type:1,index:o,name:x[2],strings:b,ctor:x[1]==="."?Q:x[1]==="?"?tt:x[1]==="@"?et:P}),i.removeAttribute(d)}else d.startsWith(w)&&(l.push({type:6,index:o}),i.removeAttribute(d));if(xt.test(i.tagName)){let d=i.textContent.split(w),_=d.length-1;if(_>0){i.textContent=B?B.emptyScript:"";for(let b=0;b<_;b++)i.append(d[b],V()),C.nextNode(),l.push({type:2,index:++o});i.append(d[_],V())}}}else if(i.nodeType===8)if(i.data===$t)l.push({type:2,index:o});else{let d=-1;for(;(d=i.data.indexOf(w,d+1))!==-1;)l.push({type:7,index:o}),d+=w.length-1}o++}}static createElement(t,e){let s=k.createElement("template");return s.innerHTML=t,s}};function L(r,t,e=r,s){if(t===R)return t;let i=s!==void 0?e._$Co?.[s]:e._$Cl,o=U(t)?void 0:t._$litDirective$;return i?.constructor!==o&&(i?._$AO?.(!1),o===void 0?i=void 0:(i=new o(r),i._$AT(r,e,s)),s!==void 0?(e._$Co??=[])[s]=i:e._$Cl=i),i!==void 0&&(t=L(r,i._$AS(r,t.values),i,s)),t}var G=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:s}=this._$AD,i=(t?.creationScope??k).importNode(e,!0);C.currentNode=i;let o=C.nextNode(),n=0,a=0,l=s[0];for(;l!==void 0;){if(n===l.index){let u;l.type===2?u=new q(o,o.nextSibling,this,t):l.type===1?u=new l.ctor(o,l.name,l.strings,this,t):l.type===6&&(u=new st(o,this,t)),this._$AV.push(u),l=s[++a]}n!==l?.index&&(o=C.nextNode(),n++)}return C.currentNode=k,i}p(t){let e=0;for(let s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(t,s,e),e+=s.strings.length-2):s._$AI(t[e])),e++}},q=class r{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,s,i){this.type=2,this._$AH=c,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=s,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=L(this,t,e),U(t)?t===c||t==null||t===""?(this._$AH!==c&&this._$AR(),this._$AH=c):t!==this._$AH&&t!==R&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):Nt(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==c&&U(this._$AH)?this._$AA.nextSibling.data=t:this.T(k.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:s}=t,i=typeof s=="number"?this._$AC(t):(s.el===void 0&&(s.el=N.createElement(At(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===i)this._$AH.p(e);else{let o=new G(i,this),n=o.u(this.options);o.p(e),this.T(n),this._$AH=o}}_$AC(t){let e=yt.get(t.strings);return e===void 0&&yt.set(t.strings,e=new N(t)),e}k(t){rt(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,s,i=0;for(let o of t)i===e.length?e.push(s=new r(this.O(V()),this.O(V()),this,this.options)):s=e[i],s._$AI(o),i++;i<e.length&&(this._$AR(s&&s._$AB.nextSibling,i),e.length=i)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let s=pt(t).nextSibling;pt(t).remove(),t=s}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},P=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,s,i,o){this.type=1,this._$AH=c,this._$AN=void 0,this.element=t,this.name=e,this._$AM=i,this.options=o,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=c}_$AI(t,e=this,s,i){let o=this.strings,n=!1;if(o===void 0)t=L(this,t,e,0),n=!U(t)||t!==this._$AH&&t!==R,n&&(this._$AH=t);else{let a=t,l,u;for(t=o[0],l=0;l<o.length-1;l++)u=L(this,a[s+l],e,l),u===R&&(u=this._$AH[l]),n||=!U(u)||u!==this._$AH[l],u===c?t=c:t!==c&&(t+=(u??"")+o[l+1]),this._$AH[l]=u}n&&!i&&this.j(t)}j(t){t===c?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},Q=class extends P{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===c?void 0:t}},tt=class extends P{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==c)}},et=class extends P{constructor(t,e,s,i,o){super(t,e,s,i,o),this.type=5}_$AI(t,e=this){if((t=L(this,t,e,0)??c)===R)return;let s=this._$AH,i=t===c&&s!==c||t.capture!==s.capture||t.once!==s.once||t.passive!==s.passive,o=t!==c&&(s===c||i);i&&this.element.removeEventListener(this.name,this,s),o&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},st=class{constructor(t,e,s){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(t){L(this,t)}};var jt=it.litHtmlPolyfillSupport;jt?.(N,q),(it.litHtmlVersions??=[]).push("3.3.3");var wt=(r,t,e)=>{let s=e?.renderBefore??t,i=s._$litPart$;if(i===void 0){let o=e?.renderBefore??null;s._$litPart$=i=new q(t.insertBefore(V(),o),o,void 0,e??{})}return i._$AI(r),i};var nt=globalThis,S=class extends A{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=wt(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return R}};S._$litElement$=!0,S.finalized=!0,nt.litElementHydrateSupport?.({LitElement:S});var It=nt.litElementPolyfillSupport;It?.({LitElement:S});(nt.litElementVersions??=[]).push("4.2.2");var St=r=>(t,e)=>{e!==void 0?e.addInitializer(()=>{customElements.define(r,t)}):customElements.define(r,t)};var Dt={attribute:!0,type:String,converter:T,reflect:!1,hasChanged:z},zt=(r=Dt,t,e)=>{let{kind:s,metadata:i}=e,o=globalThis.litPropertyMetadata.get(i);if(o===void 0&&globalThis.litPropertyMetadata.set(i,o=new Map),s==="setter"&&((r=Object.create(r)).wrapped=!0),o.set(e.name,r),s==="accessor"){let{name:n}=e;return{set(a){let l=t.get.call(this);t.set.call(this,a),this.requestUpdate(n,l,r,!0,a)},init(a){return a!==void 0&&this.C(n,void 0,r,a),a}}}if(s==="setter"){let{name:n}=e;return function(a){let l=this[n];t.call(this,a),this.requestUpdate(n,l,r,!0,a)}}throw Error("Unsupported decorator location: "+s)};function W(r){return(t,e)=>typeof e=="object"?zt(r,t,e):((s,i,o)=>{let n=i.hasOwnProperty(o);return i.constructor.createProperty(o,s),n?Object.getOwnPropertyDescriptor(i,o):void 0})(r,t,e)}function $(r){return W({...r,state:!0,attribute:!1})}var at="aurral-card",F="aurral",y={PAUSE:1,SEEK:2,VOLUME_SET:4,PREVIOUS:16,NEXT:32,PLAY_MEDIA:512,SELECT_SOURCE:2048,PLAY:16384,SHUFFLE_SET:32768,REPEAT_SET:262144},p={play:"M8,5.14V19.14L19,12.14L8,5.14Z",pause:"M14,19H18V5H14M6,19H10V5H6V19Z",next:"M16,18H18V6H16M6,18L14.5,12L6,6V18Z",previous:"M6,18V6H8V18H6M9.5,12L18,6V18L9.5,12Z",search:"M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z",plus:"M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",check:"M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z",queue:"M3 16H10V14H3M18 14V10H16V14H12V16H16V20H18V16H22V14M14 6H3V8H14M14 10H3V12H14V10Z",close:"M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",note:"M12,3V12.26C11.5,12.09 11,12 10.5,12C8,12 6,14 6,16.5C6,19 8,21 10.5,21C13,21 15,19 15,16.5V6H19V3H12Z",shuffle:"M14.83,13.41L13.42,14.82L16.55,17.95L14.5,20H20V14.5L17.96,16.54L14.83,13.41M14.5,4L16.54,6.04L4,18.59L5.41,20L17.96,7.46L20,9.5V4M10.59,9.17L5.41,4L4,5.41L9.17,10.58L10.59,9.17Z",repeat:"M17,17H7V14L3,18L7,22V19H19V13H17M7,7H17V10L21,6L17,2V5H5V11H7V7Z",repeatOne:"M13,15V9H12L10,10V11H11.5V15M17,17H7V14L3,18L7,22V19H19V13H17M7,7H17V10L21,6L17,2V5H5V11H7V7Z",speaker:"M12,12A3,3 0 0,0 9,15A3,3 0 0,0 12,18A3,3 0 0,0 15,15A3,3 0 0,0 12,12M12,20A5,5 0 0,1 7,15A5,5 0 0,1 12,10A5,5 0 0,1 17,15A5,5 0 0,1 12,20M12,4A2,2 0 0,1 14,6A2,2 0 0,1 12,8C10.89,8 10,7.1 10,6C10,4.89 10.89,4 12,4M17,2H7C5.89,2 5,2.89 5,4V20A2,2 0 0,0 7,22H17A2,2 0 0,0 19,20V4C19,2.89 18.1,2 17,2Z",volume:"M14,3.23V5.29C16.89,6.15 19,8.83 19,12C19,15.17 16.89,17.84 14,18.7V20.77C18,19.86 21,16.28 21,12C21,7.72 18,4.14 14,3.23M16.5,12C16.5,10.23 15.5,8.71 14,7.97V16C15.5,15.29 16.5,13.76 16.5,12M3,9V15H7L12,20V4L7,9H3Z"},Et=r=>{let t=Math.max(0,Math.floor(Number.isFinite(r)?r:0)),e=Math.floor(t/60),s=String(t%60).padStart(2,"0");return e>=60?`${Math.floor(e/60)}:${String(e%60).padStart(2,"0")}:${s}`:`${e}:${s}`},Bt=(r,t)=>{let e=Number(r.attributes.media_position);if(!Number.isFinite(e))return 0;let s=Number(r.attributes.media_duration)||1/0,i=Date.parse(String(r.attributes.media_position_updated_at??"")),o=r.state==="playing"&&Number.isFinite(i)?(t-i)/1e3:0;return Math.min(s,Math.max(0,e+o))},g=r=>h`<svg viewBox="0 0 24 24" aria-hidden="true"><path d=${r}></path></svg>`,f=class extends S{constructor(){super(...arguments);this._now=Date.now();this._query="";this._searching=!1;this._error="";this._status={};this._images={};this._devicesOpen=!1;this._searchSeq=0}static getConfigForm(){return{schema:[{name:"entity",required:!0,selector:{entity:{filter:{domain:"media_player",integration:F}}}},{name:"title",selector:{text:{}}},{name:"show_search",default:!0,selector:{boolean:{}}},{name:"show_volume",default:!0,selector:{boolean:{}}},{name:"show_devices",default:!0,selector:{boolean:{}}}],computeLabel:e=>({entity:"Aurral player",title:"Title (optional)",show_search:"Show search and add to library",show_volume:"Show volume slider",show_devices:"Show the playback device picker"})[e.name]}}static getStubConfig(e){return{entity:Object.keys(e.states).find(i=>i.startsWith("media_player.")&&e.entities?.[i]?.platform===F)??"",show_search:!0,show_volume:!0,show_devices:!0}}setConfig(e){if(!e||typeof e.entity!="string"||!e.entity.startsWith("media_player."))throw new Error("Pick the Aurral media player entity");this._config={show_search:!0,show_volume:!0,show_devices:!0,...e}}getCardSize(){return this._config?.show_search?6:3}getGridOptions(){return{columns:12,min_columns:6,rows:"auto"}}connectedCallback(){super.connectedCallback(),this._timer=window.setInterval(()=>{this._stateObj?.state==="playing"&&(this._now=Date.now())},1e3)}disconnectedCallback(){super.disconnectedCallback(),window.clearInterval(this._timer),Object.values(this._images).forEach(e=>URL.revokeObjectURL(e)),this._images={}}get _stateObj(){return this._config?this.hass?.states[this._config.entity]:void 0}_supports(e){return(Number(this._stateObj?.attributes.supported_features)&e)!==0}get _entryId(){let e=this._stateObj?.attributes.config_entry_id;return typeof e=="string"?e:void 0}async _player(e,s={}){try{this._error="",await this.hass.callService("media_player",e,{entity_id:this._config.entity,...s})}catch(i){this._error=this._message(i)}}_message(e){let s=e?.message;return typeof s=="string"&&s?s:"Something went wrong"}_seek(e){let s=Number(this._stateObj?.attributes.media_duration);if(!this._supports(y.SEEK)||!(s>0))return;let o=e.currentTarget.getBoundingClientRect(),n=Math.min(1,Math.max(0,(e.clientX-o.left)/o.width));this._player("media_seek",{seek_position:Math.round(n*s)})}_renderDevices(e){if(!this._config?.show_devices)return c;let s=e.attributes.source_list,i=Array.isArray(s)?s.filter(a=>typeof a=="string"):[],o=typeof e.attributes.source=="string"?e.attributes.source:"";if(!i.length){let a=e.attributes.live_control===!0?"Open Aurral on a device, or add speakers in the Aurral integration options":"Add speakers in the Aurral integration options";return h`<div class="device-row"><span class="device none">${g(p.speaker)} ${a}</span></div>`}let n=this._supports(y.SELECT_SOURCE)&&(i.length>1||!o);return h`<div class="device-row">
        <button
          class="device"
          aria-label="Playback device"
          aria-expanded=${this._devicesOpen?"true":"false"}
          ?disabled=${!n}
          @click=${()=>this._devicesOpen=!this._devicesOpen}
        >
          ${g(p.speaker)}
          <span>${o||"Pick a device"}</span>
        </button>
      </div>
      ${this._devicesOpen&&n?h`<ul class="devices" role="listbox" aria-label="Playback devices">
            ${i.map(a=>h`<li>
                  <button
                    class="device-option ${a===o?"selected":""}"
                    role="option"
                    aria-selected=${a===o?"true":"false"}
                    @click=${()=>this._selectDevice(a)}
                  >
                    ${g(a===o?p.check:p.speaker)}
                    <span>${a}</span>
                  </button>
                </li>`)}
          </ul>`:c}`}async _selectDevice(e){this._devicesOpen=!1,await this._player("select_source",{source:e})}async _search(e){e?.preventDefault();let s=this._query.trim();if(!s||!this.hass)return;let i=++this._searchSeq;this._searching=!0,this._error="";try{let o={query:s,limit:8};this._entryId&&(o.config_entry_id=this._entryId);let n=await this.hass.callWS({type:"call_service",domain:F,service:"search",service_data:o,return_response:!0});if(i!==this._searchSeq)return;this._results=n.response,this._status={},[...n.response.tracks,...n.response.albums].forEach(a=>void this._loadImage(a.image_path))}catch(o){i===this._searchSeq&&(this._error=this._message(o))}finally{i===this._searchSeq&&(this._searching=!1)}}_clear(){this._searchSeq++,this._query="",this._results=void 0,this._searching=!1,this._error=""}async _loadImage(e){if(!(!e||this._images[e]||!this.hass||!this._entryId))try{let s=`/api/aurral/image/${encodeURIComponent(this._entryId)}?path=${encodeURIComponent(e)}`,i=await this.hass.fetchWithAuth(s);if(!i.ok)return;let o=await i.blob();if(!o.type.startsWith("image/"))return;this._images={...this._images,[e]:URL.createObjectURL(o)}}catch{}}async _act(e,s,i){if(!(this._status[e]==="busy"||!this.hass)){this._status={...this._status,[e]:"busy"};try{this._entryId&&(i.config_entry_id=this._entryId),await this.hass.callService(F,s,i),this._status={...this._status,[e]:"done"},s!=="add_track"&&window.setTimeout(()=>{let{[e]:o,...n}=this._status;this._status=n},2500)}catch(o){this._status={...this._status,[e]:"error"},this._error=this._message(o)}}}_art(e){let s=e.image_url??(e.image_path?this._images[e.image_path]:void 0);return s?h`<img class="thumb" src=${s} alt="" loading="lazy" referrerpolicy="no-referrer" />`:h`<div class="thumb placeholder">${g(p.note)}</div>`}_button(e,s,i,o,n=!1){let a=this._status[e];return h`<button
      class="action ${n?"primary":""} ${a??""}"
      title=${s}
      aria-label=${s}
      ?disabled=${a==="busy"||a==="done"}
      @click=${o}
    >
      ${g(a==="done"?p.check:i)}
    </button>`}_trackRow(e,s){let i=`t${s}`,o=e.in_library&&this._supports(y.PLAY_MEDIA),n={library_album_id:e.library_album_id,library_track_id:e.library_track_id};return h`<li>
      ${this._art(e)}
      <div class="text">
        <div class="primary-text">${e.title}</div>
        <div class="secondary-text">${[e.artist,e.album].filter(Boolean).join(" \xB7 ")}</div>
      </div>
      ${e.in_library?o?h`${this._button(`${i}q`,"Add to queue",p.queue,()=>this._act(`${i}q`,"play_track",{...n,enqueue:"add"}))}
            ${this._button(`${i}p`,"Play",p.play,()=>this._act(`${i}p`,"play_track",{...n}),!0)}`:h`<span class="badge">In library</span>`:this._button(`${i}a`,"Add to library",p.plus,()=>this._act(`${i}a`,"add_track",{artist:e.artist??"",title:e.title,...e.album?{album:e.album}:{},...e.artist_mbid?{artist_mbid:e.artist_mbid}:{},...e.album_mbid?{album_mbid:e.album_mbid}:{},...e.track_mbid?{track_mbid:e.track_mbid}:{}}),!0)}
    </li>`}_albumRow(e,s){let i=`a${s}`;return h`<li>
      ${this._art(e)}
      <div class="text">
        <div class="primary-text">${e.title}</div>
        <div class="secondary-text">${["Album",e.artist].filter(Boolean).join(" \xB7 ")}</div>
      </div>
      ${this._button(i,"Play album",p.play,()=>this._act(i,"play_album",{library_album_id:e.library_album_id}),!0)}
    </li>`}_renderResults(){if(!this._results)return c;let e=this._results.tracks.filter(i=>i.in_library||i.artist),s=this._supports(y.PLAY_MEDIA)?this._results.albums.filter(i=>i.in_library):[];return!e.length&&!s.length?h`<div class="empty">No results</div>`:h`<ul class="results">
      ${e.map((i,o)=>this._trackRow(i,o))}
      ${s.map((i,o)=>this._albumRow(i,o))}
    </ul>`}_renderPlayer(e){let s=e.attributes,i=typeof s.media_title=="string"?s.media_title:"",o=[s.media_artist,s.media_album_name].filter(x=>typeof x=="string"&&x).join(" \xB7 "),n=typeof s.entity_picture=="string"?s.entity_picture:"",a=Number(s.media_duration)||0,l=Bt(e,this._now),u=e.state==="playing",m=this._supports(y.PLAY)||this._supports(y.PAUSE),d=Number(s.volume_level),_=s.repeat==="all"||s.repeat==="one"?s.repeat:"off",b=typeof s.source=="string"?"Nothing playing":"Pick a playback device";return h`<div class="now">
        ${n?h`<img class="cover" src=${n} alt="" />`:h`<div class="cover placeholder">${g(p.note)}</div>`}
        <div class="meta">
          <div class="track">${i||b}</div>
          <div class="sub">${i?o:""}</div>
        </div>
      </div>
      ${m?h`<div class="controls">
            ${this._supports(y.SHUFFLE_SET)?h`<button
                  class="toggle ${s.shuffle===!0?"on":""}"
                  aria-label="Shuffle"
                  aria-pressed=${s.shuffle===!0?"true":"false"}
                  @click=${()=>this._player("shuffle_set",{shuffle:s.shuffle!==!0})}
                >
                  ${g(p.shuffle)}
                </button>`:c}
            <button
              aria-label="Previous"
              ?disabled=${!this._supports(y.PREVIOUS)}
              @click=${()=>this._player("media_previous_track")}
            >
              ${g(p.previous)}
            </button>
            <button
              class="main"
              aria-label=${u?"Pause":"Play"}
              @click=${()=>this._player(u?"media_pause":"media_play")}
            >
              ${g(u?p.pause:p.play)}
            </button>
            <button
              aria-label="Next"
              ?disabled=${!this._supports(y.NEXT)}
              @click=${()=>this._player("media_next_track")}
            >
              ${g(p.next)}
            </button>
            ${this._supports(y.REPEAT_SET)?h`<button
                  class="toggle ${_!=="off"?"on":""}"
                  aria-label=${`Repeat: ${_}`}
                  @click=${()=>this._player("repeat_set",{repeat:_==="off"?"all":_==="all"?"one":"off"})}
                >
                  ${g(_==="one"?p.repeatOne:p.repeat)}
                </button>`:c}
          </div>`:c}
      ${i&&a>0?h`<div class="progress-row">
            <span>${Et(l)}</span>
            <div
              class="progress ${this._supports(y.SEEK)?"seekable":""}"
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
          </div>`:c}
      ${this._renderDevices(e)}
      ${this._config?.show_volume&&this._supports(y.VOLUME_SET)&&Number.isFinite(d)?h`<label class="volume">
            ${g(p.volume)}
            <input
              type="range"
              min="0"
              max="1"
              step="0.02"
              aria-label="Volume"
              .value=${String(d)}
              @change=${x=>this._player("volume_set",{volume_level:Number(x.target.value)})}
            />
          </label>`:c}`}render(){if(!this._config||!this.hass)return c;let e=this._stateObj;return e?h`<ha-card .header=${this._config.title||void 0}>
      <div class="content">
        ${e.state==="unavailable"?h`<div class="empty">Aurral is unavailable</div>`:this._renderPlayer(e)}
        ${this._config.show_search?h`<form class="search" @submit=${this._search}>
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
                ${this._results||this._query?h`<button type="button" aria-label="Clear" @click=${this._clear}>${g(p.close)}</button>`:c}
                <button type="submit" class="primary" aria-label="Search" ?disabled=${this._searching}>
                  ${g(p.search)}
                </button>
              </form>
              ${this._searching?h`<div class="empty">Searching…</div>`:this._renderResults()}`:c}
        ${this._error?h`<div class="message" role="alert">${this._error}</div>`:c}
      </div>
    </ha-card>`:h`<ha-card><div class="empty">Entity ${this._config.entity} was not found</div></ha-card>`}};f.styles=Y`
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
  `,v([W({attribute:!1})],f.prototype,"hass",2),v([$()],f.prototype,"_config",2),v([$()],f.prototype,"_now",2),v([$()],f.prototype,"_query",2),v([$()],f.prototype,"_results",2),v([$()],f.prototype,"_searching",2),v([$()],f.prototype,"_error",2),v([$()],f.prototype,"_status",2),v([$()],f.prototype,"_images",2),v([$()],f.prototype,"_devicesOpen",2),f=v([St(at)],f);window.customCards=window.customCards||[];window.customCards.some(r=>r.type===at)||window.customCards.push({type:at,name:"Aurral",description:"Now playing, playback control, search, and add to library for Aurral.",preview:!1,documentationURL:"https://github.com/cladkins/HA-Aurral"});export{f as AurralCard,Bt as currentPosition,Et as formatTime};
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
