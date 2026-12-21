var Ct=Object.defineProperty;var Rt=Object.getOwnPropertyDescriptor;var y=(r,t,e,s)=>{for(var i=s>1?void 0:s?Rt(t,e):t,o=r.length-1,n;o>=0;o--)(n=r[o])&&(i=(s?n(t,e,i):n(i))||i);return s&&i&&Ct(t,e,i),i};var j=globalThis,I=j.ShadowRoot&&(j.ShadyCSS===void 0||j.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,K=Symbol(),lt=new WeakMap,k=class{constructor(t,e,s){if(this._$cssResult$=!0,s!==K)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(I&&t===void 0){let s=e!==void 0&&e.length===1;s&&(t=lt.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),s&&lt.set(e,t))}return t}toString(){return this.cssText}},ct=r=>new k(typeof r=="string"?r:r+"",void 0,K),Y=(r,...t)=>{let e=r.length===1?r[0]:t.reduce((s,i,o)=>s+(n=>{if(n._$cssResult$===!0)return n.cssText;if(typeof n=="number")return n;throw Error("Value passed to 'css' function must be a 'css' function result: "+n+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+r[o+1],r[0]);return new k(e,r,K)},ht=(r,t)=>{if(I)r.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let s=document.createElement("style"),i=j.litNonce;i!==void 0&&s.setAttribute("nonce",i),s.textContent=e.cssText,r.appendChild(s)}},X=I?r=>r:r=>r instanceof CSSStyleSheet?(t=>{let e="";for(let s of t.cssRules)e+=s.cssText;return ct(e)})(r):r;var{is:Pt,defineProperty:Mt,getOwnPropertyDescriptor:kt,getOwnPropertyNames:Ht,getOwnPropertySymbols:Lt,getPrototypeOf:Tt}=Object,D=globalThis,ut=D.trustedTypes,Ot=ut?ut.emptyScript:"",Ut=D.reactiveElementPolyfillSupport,H=(r,t)=>r,L={toAttribute(r,t){switch(t){case Boolean:r=r?Ot:null;break;case Object:case Array:r=r==null?r:JSON.stringify(r)}return r},fromAttribute(r,t){let e=r;switch(t){case Boolean:e=r!==null;break;case Number:e=r===null?null:Number(r);break;case Object:case Array:try{e=JSON.parse(r)}catch{e=null}}return e}},z=(r,t)=>!Pt(r,t),dt={attribute:!0,type:String,converter:L,reflect:!1,useDefault:!1,hasChanged:z};Symbol.metadata??=Symbol("metadata"),D.litPropertyMetadata??=new WeakMap;var b=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=dt){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let s=Symbol(),i=this.getPropertyDescriptor(t,s,e);i!==void 0&&Mt(this.prototype,t,i)}}static getPropertyDescriptor(t,e,s){let{get:i,set:o}=kt(this.prototype,t)??{get(){return this[e]},set(n){this[e]=n}};return{get:i,set(n){let l=i?.call(this);o?.call(this,n),this.requestUpdate(t,l,s)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??dt}static _$Ei(){if(this.hasOwnProperty(H("elementProperties")))return;let t=Tt(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(H("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(H("properties"))){let e=this.properties,s=[...Ht(e),...Lt(e)];for(let i of s)this.createProperty(i,e[i])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[s,i]of e)this.elementProperties.set(s,i)}this._$Eh=new Map;for(let[e,s]of this.elementProperties){let i=this._$Eu(e,s);i!==void 0&&this._$Eh.set(i,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let s=new Set(t.flat(1/0).reverse());for(let i of s)e.unshift(X(i))}else t!==void 0&&e.push(X(t));return e}static _$Eu(t,e){let s=e.attribute;return s===!1?void 0:typeof s=="string"?s:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let s of e.keys())this.hasOwnProperty(s)&&(t.set(s,this[s]),delete this[s]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return ht(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,s){this._$AK(t,s)}_$ET(t,e){let s=this.constructor.elementProperties.get(t),i=this.constructor._$Eu(t,s);if(i!==void 0&&s.reflect===!0){let o=(s.converter?.toAttribute!==void 0?s.converter:L).toAttribute(e,s.type);this._$Em=t,o==null?this.removeAttribute(i):this.setAttribute(i,o),this._$Em=null}}_$AK(t,e){let s=this.constructor,i=s._$Eh.get(t);if(i!==void 0&&this._$Em!==i){let o=s.getPropertyOptions(i),n=typeof o.converter=="function"?{fromAttribute:o.converter}:o.converter?.fromAttribute!==void 0?o.converter:L;this._$Em=i;let l=n.fromAttribute(e,o.type);this[i]=l??this._$Ej?.get(i)??l,this._$Em=null}}requestUpdate(t,e,s,i=!1,o){if(t!==void 0){let n=this.constructor;if(i===!1&&(o=this[t]),s??=n.getPropertyOptions(t),!((s.hasChanged??z)(o,e)||s.useDefault&&s.reflect&&o===this._$Ej?.get(t)&&!this.hasAttribute(n._$Eu(t,s))))return;this.C(t,e,s)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:s,reflect:i,wrapped:o},n){s&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,n??e??this[t]),o!==!0||n!==void 0)||(this._$AL.has(t)||(this.hasUpdated||s||(e=void 0),this._$AL.set(t,e)),i===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[i,o]of this._$Ep)this[i]=o;this._$Ep=void 0}let s=this.constructor.elementProperties;if(s.size>0)for(let[i,o]of s){let{wrapped:n}=o,l=this[i];n!==!0||this._$AL.has(i)||l===void 0||this.C(i,void 0,o,l)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(s=>s.hostUpdate?.()),this.update(e)):this._$EM()}catch(s){throw t=!1,this._$EM(),s}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}};b.elementStyles=[],b.shadowRootOptions={mode:"open"},b[H("elementProperties")]=new Map,b[H("finalized")]=new Map,Ut?.({ReactiveElement:b}),(D.reactiveElementVersions??=[]).push("2.1.2");var it=globalThis,pt=r=>r,B=it.trustedTypes,mt=B?B.createPolicy("lit-html",{createHTML:r=>r}):void 0,vt="$lit$",A=`lit$${Math.random().toFixed(9).slice(2)}$`,$t="?"+A,Nt=`<${$t}>`,C=document,O=()=>C.createComment(""),U=r=>r===null||typeof r!="object"&&typeof r!="function",rt=Array.isArray,Vt=r=>rt(r)||typeof r?.[Symbol.iterator]=="function",J=`[ 	
\f\r]`,T=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,_t=/-->/g,gt=/>/g,S=RegExp(`>|${J}(?:([^\\s"'>=/]+)(${J}*=${J}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),ft=/'/g,yt=/"/g,xt=/^(?:script|style|textarea|title)$/i,ot=r=>(t,...e)=>({_$litType$:r,strings:t,values:e}),u=ot(1),Xt=ot(2),Jt=ot(3),R=Symbol.for("lit-noChange"),h=Symbol.for("lit-nothing"),bt=new WeakMap,E=C.createTreeWalker(C,129);function At(r,t){if(!rt(r)||!r.hasOwnProperty("raw"))throw Error("invalid template strings array");return mt!==void 0?mt.createHTML(t):t}var qt=(r,t)=>{let e=r.length-1,s=[],i,o=t===2?"<svg>":t===3?"<math>":"",n=T;for(let l=0;l<e;l++){let a=r[l],d,p,c=-1,f=0;for(;f<a.length&&(n.lastIndex=f,p=n.exec(a),p!==null);)f=n.lastIndex,n===T?p[1]==="!--"?n=_t:p[1]!==void 0?n=gt:p[2]!==void 0?(xt.test(p[2])&&(i=RegExp("</"+p[2],"g")),n=S):p[3]!==void 0&&(n=S):n===S?p[0]===">"?(n=i??T,c=-1):p[1]===void 0?c=-2:(c=n.lastIndex-p[2].length,d=p[1],n=p[3]===void 0?S:p[3]==='"'?yt:ft):n===yt||n===ft?n=S:n===_t||n===gt?n=T:(n=S,i=void 0);let g=n===S&&r[l+1].startsWith("/>")?" ":"";o+=n===T?a+Nt:c>=0?(s.push(d),a.slice(0,c)+vt+a.slice(c)+A+g):a+A+(c===-2?l:g)}return[At(r,o+(r[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),s]},N=class r{constructor({strings:t,_$litType$:e},s){let i;this.parts=[];let o=0,n=0,l=t.length-1,a=this.parts,[d,p]=qt(t,e);if(this.el=r.createElement(d,s),E.currentNode=this.el.content,e===2||e===3){let c=this.el.content.firstChild;c.replaceWith(...c.childNodes)}for(;(i=E.nextNode())!==null&&a.length<l;){if(i.nodeType===1){if(i.hasAttributes())for(let c of i.getAttributeNames())if(c.endsWith(vt)){let f=p[n++],g=i.getAttribute(c).split(A),q=/([.?@])?(.*)/.exec(f);a.push({type:1,index:o,name:q[2],strings:g,ctor:q[1]==="."?Q:q[1]==="?"?tt:q[1]==="@"?et:M}),i.removeAttribute(c)}else c.startsWith(A)&&(a.push({type:6,index:o}),i.removeAttribute(c));if(xt.test(i.tagName)){let c=i.textContent.split(A),f=c.length-1;if(f>0){i.textContent=B?B.emptyScript:"";for(let g=0;g<f;g++)i.append(c[g],O()),E.nextNode(),a.push({type:2,index:++o});i.append(c[f],O())}}}else if(i.nodeType===8)if(i.data===$t)a.push({type:2,index:o});else{let c=-1;for(;(c=i.data.indexOf(A,c+1))!==-1;)a.push({type:7,index:o}),c+=A.length-1}o++}}static createElement(t,e){let s=C.createElement("template");return s.innerHTML=t,s}};function P(r,t,e=r,s){if(t===R)return t;let i=s!==void 0?e._$Co?.[s]:e._$Cl,o=U(t)?void 0:t._$litDirective$;return i?.constructor!==o&&(i?._$AO?.(!1),o===void 0?i=void 0:(i=new o(r),i._$AT(r,e,s)),s!==void 0?(e._$Co??=[])[s]=i:e._$Cl=i),i!==void 0&&(t=P(r,i._$AS(r,t.values),i,s)),t}var G=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:s}=this._$AD,i=(t?.creationScope??C).importNode(e,!0);E.currentNode=i;let o=E.nextNode(),n=0,l=0,a=s[0];for(;a!==void 0;){if(n===a.index){let d;a.type===2?d=new V(o,o.nextSibling,this,t):a.type===1?d=new a.ctor(o,a.name,a.strings,this,t):a.type===6&&(d=new st(o,this,t)),this._$AV.push(d),a=s[++l]}n!==a?.index&&(o=E.nextNode(),n++)}return E.currentNode=C,i}p(t){let e=0;for(let s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(t,s,e),e+=s.strings.length-2):s._$AI(t[e])),e++}},V=class r{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,s,i){this.type=2,this._$AH=h,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=s,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=P(this,t,e),U(t)?t===h||t==null||t===""?(this._$AH!==h&&this._$AR(),this._$AH=h):t!==this._$AH&&t!==R&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):Vt(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==h&&U(this._$AH)?this._$AA.nextSibling.data=t:this.T(C.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:s}=t,i=typeof s=="number"?this._$AC(t):(s.el===void 0&&(s.el=N.createElement(At(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===i)this._$AH.p(e);else{let o=new G(i,this),n=o.u(this.options);o.p(e),this.T(n),this._$AH=o}}_$AC(t){let e=bt.get(t.strings);return e===void 0&&bt.set(t.strings,e=new N(t)),e}k(t){rt(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,s,i=0;for(let o of t)i===e.length?e.push(s=new r(this.O(O()),this.O(O()),this,this.options)):s=e[i],s._$AI(o),i++;i<e.length&&(this._$AR(s&&s._$AB.nextSibling,i),e.length=i)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let s=pt(t).nextSibling;pt(t).remove(),t=s}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},M=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,s,i,o){this.type=1,this._$AH=h,this._$AN=void 0,this.element=t,this.name=e,this._$AM=i,this.options=o,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=h}_$AI(t,e=this,s,i){let o=this.strings,n=!1;if(o===void 0)t=P(this,t,e,0),n=!U(t)||t!==this._$AH&&t!==R,n&&(this._$AH=t);else{let l=t,a,d;for(t=o[0],a=0;a<o.length-1;a++)d=P(this,l[s+a],e,a),d===R&&(d=this._$AH[a]),n||=!U(d)||d!==this._$AH[a],d===h?t=h:t!==h&&(t+=(d??"")+o[a+1]),this._$AH[a]=d}n&&!i&&this.j(t)}j(t){t===h?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},Q=class extends M{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===h?void 0:t}},tt=class extends M{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==h)}},et=class extends M{constructor(t,e,s,i,o){super(t,e,s,i,o),this.type=5}_$AI(t,e=this){if((t=P(this,t,e,0)??h)===R)return;let s=this._$AH,i=t===h&&s!==h||t.capture!==s.capture||t.once!==s.once||t.passive!==s.passive,o=t!==h&&(s===h||i);i&&this.element.removeEventListener(this.name,this,s),o&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},st=class{constructor(t,e,s){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(t){P(this,t)}};var jt=it.litHtmlPolyfillSupport;jt?.(N,V),(it.litHtmlVersions??=[]).push("3.3.3");var wt=(r,t,e)=>{let s=e?.renderBefore??t,i=s._$litPart$;if(i===void 0){let o=e?.renderBefore??null;s._$litPart$=i=new V(t.insertBefore(O(),o),o,void 0,e??{})}return i._$AI(r),i};var nt=globalThis,w=class extends b{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=wt(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return R}};w._$litElement$=!0,w.finalized=!0,nt.litElementHydrateSupport?.({LitElement:w});var It=nt.litElementPolyfillSupport;It?.({LitElement:w});(nt.litElementVersions??=[]).push("4.2.2");var St=r=>(t,e)=>{e!==void 0?e.addInitializer(()=>{customElements.define(r,t)}):customElements.define(r,t)};var Dt={attribute:!0,type:String,converter:L,reflect:!1,hasChanged:z},zt=(r=Dt,t,e)=>{let{kind:s,metadata:i}=e,o=globalThis.litPropertyMetadata.get(i);if(o===void 0&&globalThis.litPropertyMetadata.set(i,o=new Map),s==="setter"&&((r=Object.create(r)).wrapped=!0),o.set(e.name,r),s==="accessor"){let{name:n}=e;return{set(l){let a=t.get.call(this);t.set.call(this,l),this.requestUpdate(n,a,r,!0,l)},init(l){return l!==void 0&&this.C(n,void 0,r,l),l}}}if(s==="setter"){let{name:n}=e;return function(l){let a=this[n];t.call(this,l),this.requestUpdate(n,a,r,!0,l)}}throw Error("Unsupported decorator location: "+s)};function W(r){return(t,e)=>typeof e=="object"?zt(r,t,e):((s,i,o)=>{let n=i.hasOwnProperty(o);return i.constructor.createProperty(o,s),n?Object.getOwnPropertyDescriptor(i,o):void 0})(r,t,e)}function v(r){return W({...r,state:!0,attribute:!1})}var at="aurral-card",F="aurral",$={PAUSE:1,SEEK:2,VOLUME_SET:4,PREVIOUS:16,NEXT:32,PLAY_MEDIA:512,PLAY:16384},m={play:"M8,5.14V19.14L19,12.14L8,5.14Z",pause:"M14,19H18V5H14M6,19H10V5H6V19Z",next:"M16,18H18V6H16M6,18L14.5,12L6,6V18Z",previous:"M6,18V6H8V18H6M9.5,12L18,6V18L9.5,12Z",search:"M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z",plus:"M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",check:"M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z",queue:"M3 16H10V14H3M18 14V10H16V14H12V16H16V20H18V16H22V14M14 6H3V8H14M14 10H3V12H14V10Z",close:"M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",note:"M12,3V12.26C11.5,12.09 11,12 10.5,12C8,12 6,14 6,16.5C6,19 8,21 10.5,21C13,21 15,19 15,16.5V6H19V3H12Z",volume:"M14,3.23V5.29C16.89,6.15 19,8.83 19,12C19,15.17 16.89,17.84 14,18.7V20.77C18,19.86 21,16.28 21,12C21,7.72 18,4.14 14,3.23M16.5,12C16.5,10.23 15.5,8.71 14,7.97V16C15.5,15.29 16.5,13.76 16.5,12M3,9V15H7L12,20V4L7,9H3Z"},Et=r=>{let t=Math.max(0,Math.floor(Number.isFinite(r)?r:0)),e=Math.floor(t/60),s=String(t%60).padStart(2,"0");return e>=60?`${Math.floor(e/60)}:${String(e%60).padStart(2,"0")}:${s}`:`${e}:${s}`},Bt=(r,t)=>{let e=Number(r.attributes.media_position);if(!Number.isFinite(e))return 0;let s=Number(r.attributes.media_duration)||1/0,i=Date.parse(String(r.attributes.media_position_updated_at??"")),o=r.state==="playing"&&Number.isFinite(i)?(t-i)/1e3:0;return Math.min(s,Math.max(0,e+o))},x=r=>u`<svg viewBox="0 0 24 24" aria-hidden="true"><path d=${r}></path></svg>`,_=class extends w{constructor(){super(...arguments);this._now=Date.now();this._query="";this._searching=!1;this._error="";this._status={};this._images={};this._searchSeq=0}static getConfigForm(){return{schema:[{name:"entity",required:!0,selector:{entity:{filter:{domain:"media_player",integration:F}}}},{name:"title",selector:{text:{}}},{name:"show_search",default:!0,selector:{boolean:{}}},{name:"show_volume",default:!0,selector:{boolean:{}}}],computeLabel:e=>({entity:"Aurral player",title:"Title (optional)",show_search:"Show search and add to library",show_volume:"Show volume slider"})[e.name]}}static getStubConfig(e){return{entity:Object.keys(e.states).find(i=>i.startsWith("media_player.")&&e.entities?.[i]?.platform===F)??"",show_search:!0,show_volume:!0}}setConfig(e){if(!e||typeof e.entity!="string"||!e.entity.startsWith("media_player."))throw new Error("Pick the Aurral media player entity");this._config={show_search:!0,show_volume:!0,...e}}getCardSize(){return this._config?.show_search?6:3}getGridOptions(){return{columns:12,min_columns:6,rows:"auto"}}connectedCallback(){super.connectedCallback(),this._timer=window.setInterval(()=>{this._stateObj?.state==="playing"&&(this._now=Date.now())},1e3)}disconnectedCallback(){super.disconnectedCallback(),window.clearInterval(this._timer),Object.values(this._images).forEach(e=>URL.revokeObjectURL(e)),this._images={}}get _stateObj(){return this._config?this.hass?.states[this._config.entity]:void 0}_supports(e){return(Number(this._stateObj?.attributes.supported_features)&e)!==0}get _entryId(){let e=this._stateObj?.attributes.config_entry_id;return typeof e=="string"?e:void 0}async _player(e,s={}){try{this._error="",await this.hass.callService("media_player",e,{entity_id:this._config.entity,...s})}catch(i){this._error=this._message(i)}}_message(e){let s=e?.message;return typeof s=="string"&&s?s:"Something went wrong"}_seek(e){let s=Number(this._stateObj?.attributes.media_duration);if(!this._supports($.SEEK)||!(s>0))return;let o=e.currentTarget.getBoundingClientRect(),n=Math.min(1,Math.max(0,(e.clientX-o.left)/o.width));this._player("media_seek",{seek_position:Math.round(n*s)})}async _search(e){e?.preventDefault();let s=this._query.trim();if(!s||!this.hass)return;let i=++this._searchSeq;this._searching=!0,this._error="";try{let o={query:s,limit:8};this._entryId&&(o.config_entry_id=this._entryId);let n=await this.hass.callWS({type:"call_service",domain:F,service:"search",service_data:o,return_response:!0});if(i!==this._searchSeq)return;this._results=n.response,this._status={},[...n.response.tracks,...n.response.albums].forEach(l=>void this._loadImage(l.image_path))}catch(o){i===this._searchSeq&&(this._error=this._message(o))}finally{i===this._searchSeq&&(this._searching=!1)}}_clear(){this._searchSeq++,this._query="",this._results=void 0,this._searching=!1,this._error=""}async _loadImage(e){if(!(!e||this._images[e]||!this.hass||!this._entryId))try{let s=`/api/aurral/image/${encodeURIComponent(this._entryId)}?path=${encodeURIComponent(e)}`,i=await this.hass.fetchWithAuth(s);if(!i.ok)return;let o=await i.blob();if(!o.type.startsWith("image/"))return;this._images={...this._images,[e]:URL.createObjectURL(o)}}catch{}}async _act(e,s,i){if(!(this._status[e]==="busy"||!this.hass)){this._status={...this._status,[e]:"busy"};try{this._entryId&&(i.config_entry_id=this._entryId),await this.hass.callService(F,s,i),this._status={...this._status,[e]:"done"},s!=="add_track"&&window.setTimeout(()=>{let{[e]:o,...n}=this._status;this._status=n},2500)}catch(o){this._status={...this._status,[e]:"error"},this._error=this._message(o)}}}_art(e){let s=e.image_url??(e.image_path?this._images[e.image_path]:void 0);return s?u`<img class="thumb" src=${s} alt="" loading="lazy" referrerpolicy="no-referrer" />`:u`<div class="thumb placeholder">${x(m.note)}</div>`}_button(e,s,i,o,n=!1){let l=this._status[e];return u`<button
      class="action ${n?"primary":""} ${l??""}"
      title=${s}
      aria-label=${s}
      ?disabled=${l==="busy"||l==="done"}
      @click=${o}
    >
      ${x(l==="done"?m.check:i)}
    </button>`}_trackRow(e,s){let i=`t${s}`,o=e.in_library&&this._supports($.PLAY_MEDIA),n={library_album_id:e.library_album_id,library_track_id:e.library_track_id};return u`<li>
      ${this._art(e)}
      <div class="text">
        <div class="primary-text">${e.title}</div>
        <div class="secondary-text">${[e.artist,e.album].filter(Boolean).join(" \xB7 ")}</div>
      </div>
      ${e.in_library?o?u`${this._button(`${i}q`,"Add to queue",m.queue,()=>this._act(`${i}q`,"play_track",{...n,enqueue:"add"}))}
            ${this._button(`${i}p`,"Play",m.play,()=>this._act(`${i}p`,"play_track",{...n}),!0)}`:u`<span class="badge">In library</span>`:this._button(`${i}a`,"Add to library",m.plus,()=>this._act(`${i}a`,"add_track",{artist:e.artist??"",title:e.title,...e.album?{album:e.album}:{},...e.artist_mbid?{artist_mbid:e.artist_mbid}:{},...e.album_mbid?{album_mbid:e.album_mbid}:{},...e.track_mbid?{track_mbid:e.track_mbid}:{}}),!0)}
    </li>`}_albumRow(e,s){let i=`a${s}`;return u`<li>
      ${this._art(e)}
      <div class="text">
        <div class="primary-text">${e.title}</div>
        <div class="secondary-text">${["Album",e.artist].filter(Boolean).join(" \xB7 ")}</div>
      </div>
      ${this._button(i,"Play album",m.play,()=>this._act(i,"play_album",{library_album_id:e.library_album_id}),!0)}
    </li>`}_renderResults(){if(!this._results)return h;let e=this._results.tracks.filter(i=>i.in_library||i.artist),s=this._supports($.PLAY_MEDIA)?this._results.albums.filter(i=>i.in_library):[];return!e.length&&!s.length?u`<div class="empty">No results</div>`:u`<ul class="results">
      ${e.map((i,o)=>this._trackRow(i,o))}
      ${s.map((i,o)=>this._albumRow(i,o))}
    </ul>`}_renderPlayer(e){let s=e.attributes,i=typeof s.media_title=="string"?s.media_title:"",o=[s.media_artist,s.media_album_name].filter(g=>typeof g=="string"&&g).join(" \xB7 "),n=typeof s.entity_picture=="string"?s.entity_picture:"",l=Number(s.media_duration)||0,a=Bt(e,this._now),d=e.state==="playing",p=this._supports($.PLAY)||this._supports($.PAUSE),c=Number(s.volume_level),f=s.live_control===!1?"Live control is off":typeof s.source=="string"?"Nothing playing":"No Aurral player open";return u`<div class="now">
        ${n?u`<img class="cover" src=${n} alt="" />`:u`<div class="cover placeholder">${x(m.note)}</div>`}
        <div class="meta">
          <div class="track">${i||f}</div>
          <div class="sub">${i?o:typeof s.source=="string"?s.source:""}</div>
          ${p?u`<div class="controls">
                <button
                  aria-label="Previous"
                  ?disabled=${!this._supports($.PREVIOUS)}
                  @click=${()=>this._player("media_previous_track")}
                >
                  ${x(m.previous)}
                </button>
                <button
                  class="main"
                  aria-label=${d?"Pause":"Play"}
                  @click=${()=>this._player(d?"media_pause":"media_play")}
                >
                  ${x(d?m.pause:m.play)}
                </button>
                <button
                  aria-label="Next"
                  ?disabled=${!this._supports($.NEXT)}
                  @click=${()=>this._player("media_next_track")}
                >
                  ${x(m.next)}
                </button>
              </div>`:h}
        </div>
      </div>
      ${i&&l>0?u`<div class="progress-row">
            <span>${Et(a)}</span>
            <div
              class="progress ${this._supports($.SEEK)?"seekable":""}"
              role="slider"
              aria-label="Position"
              aria-valuemin="0"
              aria-valuemax=${Math.round(l)}
              aria-valuenow=${Math.round(a)}
              @click=${this._seek}
            >
              <div class="bar"><div class="fill" style="width:${a/l*100}%"></div></div>
            </div>
            <span>${Et(l)}</span>
          </div>`:h}
      ${this._config?.show_volume&&this._supports($.VOLUME_SET)&&Number.isFinite(c)?u`<label class="volume">
            ${x(m.volume)}
            <input
              type="range"
              min="0"
              max="1"
              step="0.02"
              aria-label="Volume"
              .value=${String(c)}
              @change=${g=>this._player("volume_set",{volume_level:Number(g.target.value)})}
            />
          </label>`:h}`}render(){if(!this._config||!this.hass)return h;let e=this._stateObj;return e?u`<ha-card .header=${this._config.title||void 0}>
      <div class="content">
        ${e.state==="unavailable"?u`<div class="empty">Aurral is unavailable</div>`:this._renderPlayer(e)}
        ${this._config.show_search?u`<form class="search" @submit=${this._search}>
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
                ${this._results||this._query?u`<button type="button" aria-label="Clear" @click=${this._clear}>${x(m.close)}</button>`:h}
                <button type="submit" class="primary" aria-label="Search" ?disabled=${this._searching}>
                  ${x(m.search)}
                </button>
              </form>
              ${this._searching?u`<div class="empty">Searching…</div>`:this._renderResults()}`:h}
        ${this._error?u`<div class="message" role="alert">${this._error}</div>`:h}
      </div>
    </ha-card>`:u`<ha-card><div class="empty">Entity ${this._config.entity} was not found</div></ha-card>`}};_.styles=Y`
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
    .controls {
      display: flex;
      gap: 12px;
      margin-top: 8px;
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
  `,y([W({attribute:!1})],_.prototype,"hass",2),y([v()],_.prototype,"_config",2),y([v()],_.prototype,"_now",2),y([v()],_.prototype,"_query",2),y([v()],_.prototype,"_results",2),y([v()],_.prototype,"_searching",2),y([v()],_.prototype,"_error",2),y([v()],_.prototype,"_status",2),y([v()],_.prototype,"_images",2),_=y([St(at)],_);window.customCards=window.customCards||[];window.customCards.some(r=>r.type===at)||window.customCards.push({type:at,name:"Aurral",description:"Now playing, playback control, search, and add to library for Aurral.",preview:!1,documentationURL:"https://github.com/cladkins/HA-Aurral"});export{_ as AurralCard,Bt as currentPosition,Et as formatTime};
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
