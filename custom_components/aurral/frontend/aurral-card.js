var Tt=Object.defineProperty;var Vt=Object.getOwnPropertyDescriptor;var p=(a,s,t,e)=>{for(var i=e>1?void 0:e?Vt(s,t):s,r=a.length-1,o;r>=0;r--)(o=a[r])&&(i=(e?o(s,t,i):o(i))||i);return e&&i&&Tt(s,t,i),i};var z=globalThis,B=z.ShadowRoot&&(z.ShadyCSS===void 0||z.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Y=Symbol(),ht=new WeakMap,T=class{constructor(s,t,e){if(this._$cssResult$=!0,e!==Y)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=s,this.t=t}get styleSheet(){let s=this.o,t=this.t;if(B&&s===void 0){let e=t!==void 0&&t.length===1;e&&(s=ht.get(t)),s===void 0&&((this.o=s=new CSSStyleSheet).replaceSync(this.cssText),e&&ht.set(t,s))}return s}toString(){return this.cssText}},dt=a=>new T(typeof a=="string"?a:a+"",void 0,Y),Q=(a,...s)=>{let t=a.length===1?a[0]:s.reduce((e,i,r)=>e+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+a[r+1],a[0]);return new T(t,a,Y)},ut=(a,s)=>{if(B)a.adoptedStyleSheets=s.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of s){let e=document.createElement("style"),i=z.litNonce;i!==void 0&&e.setAttribute("nonce",i),e.textContent=t.cssText,a.appendChild(e)}},K=B?a=>a:a=>a instanceof CSSStyleSheet?(s=>{let t="";for(let e of s.cssRules)t+=e.cssText;return dt(t)})(a):a;var{is:jt,defineProperty:qt,getOwnPropertyDescriptor:Dt,getOwnPropertyNames:Nt,getOwnPropertySymbols:Ot,getPrototypeOf:Ut}=Object,Z=globalThis,pt=Z.trustedTypes,It=pt?pt.emptyScript:"",zt=Z.reactiveElementPolyfillSupport,V=(a,s)=>a,j={toAttribute(a,s){switch(s){case Boolean:a=a?It:null;break;case Object:case Array:a=a==null?a:JSON.stringify(a)}return a},fromAttribute(a,s){let t=a;switch(s){case Boolean:t=a!==null;break;case Number:t=a===null?null:Number(a);break;case Object:case Array:try{t=JSON.parse(a)}catch{t=null}}return t}},W=(a,s)=>!jt(a,s),_t={attribute:!0,type:String,converter:j,reflect:!1,useDefault:!1,hasChanged:W};Symbol.metadata??=Symbol("metadata"),Z.litPropertyMetadata??=new WeakMap;var $=class extends HTMLElement{static addInitializer(s){this._$Ei(),(this.l??=[]).push(s)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(s,t=_t){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(s)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(s,t),!t.noAccessor){let e=Symbol(),i=this.getPropertyDescriptor(s,e,t);i!==void 0&&qt(this.prototype,s,i)}}static getPropertyDescriptor(s,t,e){let{get:i,set:r}=Dt(this.prototype,s)??{get(){return this[t]},set(o){this[t]=o}};return{get:i,set(o){let n=i?.call(this);r?.call(this,o),this.requestUpdate(s,n,e)},configurable:!0,enumerable:!0}}static getPropertyOptions(s){return this.elementProperties.get(s)??_t}static _$Ei(){if(this.hasOwnProperty(V("elementProperties")))return;let s=Ut(this);s.finalize(),s.l!==void 0&&(this.l=[...s.l]),this.elementProperties=new Map(s.elementProperties)}static finalize(){if(this.hasOwnProperty(V("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(V("properties"))){let t=this.properties,e=[...Nt(t),...Ot(t)];for(let i of e)this.createProperty(i,t[i])}let s=this[Symbol.metadata];if(s!==null){let t=litPropertyMetadata.get(s);if(t!==void 0)for(let[e,i]of t)this.elementProperties.set(e,i)}this._$Eh=new Map;for(let[t,e]of this.elementProperties){let i=this._$Eu(t,e);i!==void 0&&this._$Eh.set(i,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(s){let t=[];if(Array.isArray(s)){let e=new Set(s.flat(1/0).reverse());for(let i of e)t.unshift(K(i))}else s!==void 0&&t.push(K(s));return t}static _$Eu(s,t){let e=t.attribute;return e===!1?void 0:typeof e=="string"?e:typeof s=="string"?s.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(s=>this.enableUpdating=s),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(s=>s(this))}addController(s){(this._$EO??=new Set).add(s),this.renderRoot!==void 0&&this.isConnected&&s.hostConnected?.()}removeController(s){this._$EO?.delete(s)}_$E_(){let s=new Map,t=this.constructor.elementProperties;for(let e of t.keys())this.hasOwnProperty(e)&&(s.set(e,this[e]),delete this[e]);s.size>0&&(this._$Ep=s)}createRenderRoot(){let s=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return ut(s,this.constructor.elementStyles),s}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(s=>s.hostConnected?.())}enableUpdating(s){}disconnectedCallback(){this._$EO?.forEach(s=>s.hostDisconnected?.())}attributeChangedCallback(s,t,e){this._$AK(s,e)}_$ET(s,t){let e=this.constructor.elementProperties.get(s),i=this.constructor._$Eu(s,e);if(i!==void 0&&e.reflect===!0){let r=(e.converter?.toAttribute!==void 0?e.converter:j).toAttribute(t,e.type);this._$Em=s,r==null?this.removeAttribute(i):this.setAttribute(i,r),this._$Em=null}}_$AK(s,t){let e=this.constructor,i=e._$Eh.get(s);if(i!==void 0&&this._$Em!==i){let r=e.getPropertyOptions(i),o=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:j;this._$Em=i;let n=o.fromAttribute(t,r.type);this[i]=n??this._$Ej?.get(i)??n,this._$Em=null}}requestUpdate(s,t,e,i=!1,r){if(s!==void 0){let o=this.constructor;if(i===!1&&(r=this[s]),e??=o.getPropertyOptions(s),!((e.hasChanged??W)(r,t)||e.useDefault&&e.reflect&&r===this._$Ej?.get(s)&&!this.hasAttribute(o._$Eu(s,e))))return;this.C(s,t,e)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(s,t,{useDefault:e,reflect:i,wrapped:r},o){e&&!(this._$Ej??=new Map).has(s)&&(this._$Ej.set(s,o??t??this[s]),r!==!0||o!==void 0)||(this._$AL.has(s)||(this.hasUpdated||e||(t=void 0),this._$AL.set(s,t)),i===!0&&this._$Em!==s&&(this._$Eq??=new Set).add(s))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let s=this.scheduleUpdate();return s!=null&&await s,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[i,r]of this._$Ep)this[i]=r;this._$Ep=void 0}let e=this.constructor.elementProperties;if(e.size>0)for(let[i,r]of e){let{wrapped:o}=r,n=this[i];o!==!0||this._$AL.has(i)||n===void 0||this.C(i,void 0,r,n)}}let s=!1,t=this._$AL;try{s=this.shouldUpdate(t),s?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(e){throw s=!1,this._$EM(),e}s&&this._$AE(t)}willUpdate(s){}_$AE(s){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(s)),this.updated(s)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(s){return!0}update(s){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(s){}firstUpdated(s){}};$.elementStyles=[],$.shadowRootOptions={mode:"open"},$[V("elementProperties")]=new Map,$[V("finalized")]=new Map,zt?.({ReactiveElement:$}),(Z.reactiveElementVersions??=[]).push("2.1.2");var rt=globalThis,mt=a=>a,F=rt.trustedTypes,gt=F?F.createPolicy("lit-html",{createHTML:a=>a}):void 0,wt="$lit$",S=`lit$${Math.random().toFixed(9).slice(2)}$`,xt="?"+S,Bt=`<${xt}>`,L=document,D=()=>L.createComment(""),N=a=>a===null||typeof a!="object"&&typeof a!="function",at=Array.isArray,Zt=a=>at(a)||typeof a?.[Symbol.iterator]=="function",G=`[ 	
\f\r]`,q=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,yt=/-->/g,ft=/>/g,E=RegExp(`>|${G}(?:([^\\s"'>=/]+)(${G}*=${G}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),bt=/'/g,vt=/"/g,At=/^(?:script|style|textarea|title)$/i,ot=a=>(s,...t)=>({_$litType$:a,strings:s,values:t}),l=ot(1),ce=ot(2),he=ot(3),R=Symbol.for("lit-noChange"),h=Symbol.for("lit-nothing"),$t=new WeakMap,k=L.createTreeWalker(L,129);function St(a,s){if(!at(a)||!a.hasOwnProperty("raw"))throw Error("invalid template strings array");return gt!==void 0?gt.createHTML(s):s}var Wt=(a,s)=>{let t=a.length-1,e=[],i,r=s===2?"<svg>":s===3?"<math>":"",o=q;for(let n=0;n<t;n++){let c=a[n],m,b,u=-1,v=0;for(;v<c.length&&(o.lastIndex=v,b=o.exec(c),b!==null);)v=o.lastIndex,o===q?b[1]==="!--"?o=yt:b[1]!==void 0?o=ft:b[2]!==void 0?(At.test(b[2])&&(i=RegExp("</"+b[2],"g")),o=E):b[3]!==void 0&&(o=E):o===E?b[0]===">"?(o=i??q,u=-1):b[1]===void 0?u=-2:(u=o.lastIndex-b[2].length,m=b[1],o=b[3]===void 0?E:b[3]==='"'?vt:bt):o===vt||o===bt?o=E:o===yt||o===ft?o=q:(o=E,i=void 0);let A=o===E&&a[n+1].startsWith("/>")?" ":"";r+=o===q?c+Bt:u>=0?(e.push(m),c.slice(0,u)+wt+c.slice(u)+S+A):c+S+(u===-2?n:A)}return[St(a,r+(a[t]||"<?>")+(s===2?"</svg>":s===3?"</math>":"")),e]},O=class a{constructor({strings:s,_$litType$:t},e){let i;this.parts=[];let r=0,o=0,n=s.length-1,c=this.parts,[m,b]=Wt(s,t);if(this.el=a.createElement(m,e),k.currentNode=this.el.content,t===2||t===3){let u=this.el.content.firstChild;u.replaceWith(...u.childNodes)}for(;(i=k.nextNode())!==null&&c.length<n;){if(i.nodeType===1){if(i.hasAttributes())for(let u of i.getAttributeNames())if(u.endsWith(wt)){let v=b[o++],A=i.getAttribute(u).split(S),I=/([.?@])?(.*)/.exec(v);c.push({type:1,index:r,name:I[2],strings:A,ctor:I[1]==="."?tt:I[1]==="?"?et:I[1]==="@"?st:M}),i.removeAttribute(u)}else u.startsWith(S)&&(c.push({type:6,index:r}),i.removeAttribute(u));if(At.test(i.tagName)){let u=i.textContent.split(S),v=u.length-1;if(v>0){i.textContent=F?F.emptyScript:"";for(let A=0;A<v;A++)i.append(u[A],D()),k.nextNode(),c.push({type:2,index:++r});i.append(u[v],D())}}}else if(i.nodeType===8)if(i.data===xt)c.push({type:2,index:r});else{let u=-1;for(;(u=i.data.indexOf(S,u+1))!==-1;)c.push({type:7,index:r}),u+=S.length-1}r++}}static createElement(s,t){let e=L.createElement("template");return e.innerHTML=s,e}};function P(a,s,t=a,e){if(s===R)return s;let i=e!==void 0?t._$Co?.[e]:t._$Cl,r=N(s)?void 0:s._$litDirective$;return i?.constructor!==r&&(i?._$AO?.(!1),r===void 0?i=void 0:(i=new r(a),i._$AT(a,t,e)),e!==void 0?(t._$Co??=[])[e]=i:t._$Cl=i),i!==void 0&&(s=P(a,i._$AS(a,s.values),i,e)),s}var X=class{constructor(s,t){this._$AV=[],this._$AN=void 0,this._$AD=s,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(s){let{el:{content:t},parts:e}=this._$AD,i=(s?.creationScope??L).importNode(t,!0);k.currentNode=i;let r=k.nextNode(),o=0,n=0,c=e[0];for(;c!==void 0;){if(o===c.index){let m;c.type===2?m=new U(r,r.nextSibling,this,s):c.type===1?m=new c.ctor(r,c.name,c.strings,this,s):c.type===6&&(m=new it(r,this,s)),this._$AV.push(m),c=e[++n]}o!==c?.index&&(r=k.nextNode(),o++)}return k.currentNode=L,i}p(s){let t=0;for(let e of this._$AV)e!==void 0&&(e.strings!==void 0?(e._$AI(s,e,t),t+=e.strings.length-2):e._$AI(s[t])),t++}},U=class a{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(s,t,e,i){this.type=2,this._$AH=h,this._$AN=void 0,this._$AA=s,this._$AB=t,this._$AM=e,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let s=this._$AA.parentNode,t=this._$AM;return t!==void 0&&s?.nodeType===11&&(s=t.parentNode),s}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(s,t=this){s=P(this,s,t),N(s)?s===h||s==null||s===""?(this._$AH!==h&&this._$AR(),this._$AH=h):s!==this._$AH&&s!==R&&this._(s):s._$litType$!==void 0?this.$(s):s.nodeType!==void 0?this.T(s):Zt(s)?this.k(s):this._(s)}O(s){return this._$AA.parentNode.insertBefore(s,this._$AB)}T(s){this._$AH!==s&&(this._$AR(),this._$AH=this.O(s))}_(s){this._$AH!==h&&N(this._$AH)?this._$AA.nextSibling.data=s:this.T(L.createTextNode(s)),this._$AH=s}$(s){let{values:t,_$litType$:e}=s,i=typeof e=="number"?this._$AC(s):(e.el===void 0&&(e.el=O.createElement(St(e.h,e.h[0]),this.options)),e);if(this._$AH?._$AD===i)this._$AH.p(t);else{let r=new X(i,this),o=r.u(this.options);r.p(t),this.T(o),this._$AH=r}}_$AC(s){let t=$t.get(s.strings);return t===void 0&&$t.set(s.strings,t=new O(s)),t}k(s){at(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,e,i=0;for(let r of s)i===t.length?t.push(e=new a(this.O(D()),this.O(D()),this,this.options)):e=t[i],e._$AI(r),i++;i<t.length&&(this._$AR(e&&e._$AB.nextSibling,i),t.length=i)}_$AR(s=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);s!==this._$AB;){let e=mt(s).nextSibling;mt(s).remove(),s=e}}setConnected(s){this._$AM===void 0&&(this._$Cv=s,this._$AP?.(s))}},M=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(s,t,e,i,r){this.type=1,this._$AH=h,this._$AN=void 0,this.element=s,this.name=t,this._$AM=i,this.options=r,e.length>2||e[0]!==""||e[1]!==""?(this._$AH=Array(e.length-1).fill(new String),this.strings=e):this._$AH=h}_$AI(s,t=this,e,i){let r=this.strings,o=!1;if(r===void 0)s=P(this,s,t,0),o=!N(s)||s!==this._$AH&&s!==R,o&&(this._$AH=s);else{let n=s,c,m;for(s=r[0],c=0;c<r.length-1;c++)m=P(this,n[e+c],t,c),m===R&&(m=this._$AH[c]),o||=!N(m)||m!==this._$AH[c],m===h?s=h:s!==h&&(s+=(m??"")+r[c+1]),this._$AH[c]=m}o&&!i&&this.j(s)}j(s){s===h?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,s??"")}},tt=class extends M{constructor(){super(...arguments),this.type=3}j(s){this.element[this.name]=s===h?void 0:s}},et=class extends M{constructor(){super(...arguments),this.type=4}j(s){this.element.toggleAttribute(this.name,!!s&&s!==h)}},st=class extends M{constructor(s,t,e,i,r){super(s,t,e,i,r),this.type=5}_$AI(s,t=this){if((s=P(this,s,t,0)??h)===R)return;let e=this._$AH,i=s===h&&e!==h||s.capture!==e.capture||s.once!==e.once||s.passive!==e.passive,r=s!==h&&(e===h||i);i&&this.element.removeEventListener(this.name,this,e),r&&this.element.addEventListener(this.name,this,s),this._$AH=s}handleEvent(s){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,s):this._$AH.handleEvent(s)}},it=class{constructor(s,t,e){this.element=s,this.type=6,this._$AN=void 0,this._$AM=t,this.options=e}get _$AU(){return this._$AM._$AU}_$AI(s){P(this,s)}};var Ft=rt.litHtmlPolyfillSupport;Ft?.(O,U),(rt.litHtmlVersions??=[]).push("3.3.3");var Et=(a,s,t)=>{let e=t?.renderBefore??s,i=e._$litPart$;if(i===void 0){let r=t?.renderBefore??null;e._$litPart$=i=new U(s.insertBefore(D(),r),r,void 0,t??{})}return i._$AI(a),i};var nt=globalThis,w=class extends ${constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let s=super.createRenderRoot();return this.renderOptions.renderBefore??=s.firstChild,s}update(s){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(s),this._$Do=Et(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return R}};w._$litElement$=!0,w.finalized=!0,nt.litElementHydrateSupport?.({LitElement:w});var Jt=nt.litElementPolyfillSupport;Jt?.({LitElement:w});(nt.litElementVersions??=[]).push("4.2.2");var lt=a=>(s,t)=>{t!==void 0?t.addInitializer(()=>{customElements.define(a,s)}):customElements.define(a,s)};var Yt={attribute:!0,type:String,converter:j,reflect:!1,hasChanged:W},Qt=(a=Yt,s,t)=>{let{kind:e,metadata:i}=t,r=globalThis.litPropertyMetadata.get(i);if(r===void 0&&globalThis.litPropertyMetadata.set(i,r=new Map),e==="setter"&&((a=Object.create(a)).wrapped=!0),r.set(t.name,a),e==="accessor"){let{name:o}=t;return{set(n){let c=s.get.call(this);s.set.call(this,n),this.requestUpdate(o,c,a,!0,n)},init(n){return n!==void 0&&this.C(o,void 0,a,n),n}}}if(e==="setter"){let{name:o}=t;return function(n){let c=this[o];s.call(this,n),this.requestUpdate(o,c,a,!0,n)}}throw Error("Unsupported decorator location: "+e)};function H(a){return(s,t)=>typeof t=="object"?Qt(a,s,t):((e,i,r)=>{let o=i.hasOwnProperty(r);return i.constructor.createProperty(r,e),o?Object.getOwnPropertyDescriptor(i,r):void 0})(a,s,t)}function y(a){return H({...a,state:!0,attribute:!1})}var Rt="0.7.2",ct="aurral-card",x="aurral",f={PAUSE:1,SEEK:2,VOLUME_SET:4,PREVIOUS:16,NEXT:32,PLAY_MEDIA:512,SELECT_SOURCE:2048,PLAY:16384,SHUFFLE_SET:32768,REPEAT_SET:262144},d={dj:"M9,5A4,4 0 0,1 13,9A4,4 0 0,1 9,13A4,4 0 0,1 5,9A4,4 0 0,1 9,5M9,15C11.67,15 17,16.34 17,19V21H1V19C1,16.34 6.33,15 9,15M16.76,5.36C18.78,7.56 18.78,10.61 16.76,12.63L15.08,10.94C15.92,9.76 15.92,8.23 15.08,7.05L16.76,5.36M20.07,2C24,6.05 23.97,12.11 20.07,16L18.44,14.37C21.21,11.19 21.21,6.65 18.44,3.63L20.07,2Z",radio:"M12,10A2,2 0 0,1 14,12C14,12.5 13.82,12.94 13.53,13.29L16.7,22H14.57L12,14.93L9.43,22H7.3L10.47,13.29C10.18,12.94 10,12.5 10,12A2,2 0 0,1 12,10M12,8A4,4 0 0,0 8,12C8,12.5 8.1,13 8.28,13.46L7.4,15.86C6.53,14.81 6,13.47 6,12A6,6 0 0,1 12,6A6,6 0 0,1 18,12C18,13.47 17.47,14.81 16.6,15.86L15.72,13.46C15.9,13 16,12.5 16,12A4,4 0 0,0 12,8M12,4A8,8 0 0,0 4,12C4,14.36 5,16.5 6.64,17.94L5.92,19.94C3.54,18.11 2,15.23 2,12A10,10 0 0,1 12,2A10,10 0 0,1 22,12C22,15.23 20.46,18.11 18.08,19.94L17.36,17.94C19,16.5 20,14.36 20,12A8,8 0 0,0 12,4Z",play:"M8,5.14V19.14L19,12.14L8,5.14Z",pause:"M14,19H18V5H14M6,19H10V5H6V19Z",next:"M16,18H18V6H16M6,18L14.5,12L6,6V18Z",previous:"M6,18V6H8V18H6M9.5,12L18,6V18L9.5,12Z",search:"M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z",plus:"M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",check:"M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z",queue:"M3 16H10V14H3M18 14V10H16V14H12V16H16V20H18V16H22V14M14 6H3V8H14M14 10H3V12H14V10Z",close:"M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",note:"M12,3V12.26C11.5,12.09 11,12 10.5,12C8,12 6,14 6,16.5C6,19 8,21 10.5,21C13,21 15,19 15,16.5V6H19V3H12Z",album:"M12,11A1,1 0 0,0 11,12A1,1 0 0,0 12,13A1,1 0 0,0 13,12A1,1 0 0,0 12,11M12,16.5C9.5,16.5 7.5,14.5 7.5,12C7.5,9.5 9.5,7.5 12,7.5C14.5,7.5 16.5,9.5 16.5,12C16.5,14.5 14.5,16.5 12,16.5M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z",home:"M10,20V14H14V20H19V12H22L12,3L2,12H5V20H10Z",refresh:"M17.65,6.35C16.2,4.9 14.21,4 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20C15.73,20 18.84,17.45 19.73,14H17.65C16.83,16.33 14.61,18 12,18A6,6 0 0,1 6,12A6,6 0 0,1 12,6C13.66,6 15.14,6.69 16.22,7.78L13,11H20V4L17.65,6.35Z",playlistPlay:"M19,9H2V11H19V9M19,5H2V7H19V5M2,15H15V13H2V15M17,13V19L22,16L17,13Z",queueList:"M15,6H3V8H15V6M15,10H3V12H15V10M3,16H11V14H3V16M17,6V14.18C16.69,14.07 16.35,14 16,14A3,3 0 0,0 13,17A3,3 0 0,0 16,20A3,3 0 0,0 19,17V8H22V6H17Z",shuffle:"M14.83,13.41L13.42,14.82L16.55,17.95L14.5,20H20V14.5L17.96,16.54L14.83,13.41M14.5,4L16.54,6.04L4,18.59L5.41,20L17.96,7.46L20,9.5V4M10.59,9.17L5.41,4L4,5.41L9.17,10.58L10.59,9.17Z",repeat:"M17,17H7V14L3,18L7,22V19H19V13H17M7,7H17V10L21,6L17,2V5H5V11H7V7Z",repeatOne:"M13,15V9H12L10,10V11H11.5V15M17,17H7V14L3,18L7,22V19H19V13H17M7,7H17V10L21,6L17,2V5H5V11H7V7Z",speaker:"M12,12A3,3 0 0,0 9,15A3,3 0 0,0 12,18A3,3 0 0,0 15,15A3,3 0 0,0 12,12M12,20A5,5 0 0,1 7,15A5,5 0 0,1 12,10A5,5 0 0,1 17,15A5,5 0 0,1 12,20M12,4A2,2 0 0,1 14,6A2,2 0 0,1 12,8C10.89,8 10,7.1 10,6C10,4.89 10.89,4 12,4M17,2H7C5.89,2 5,2.89 5,4V20A2,2 0 0,0 7,22H17A2,2 0 0,0 19,20V4C19,2.89 18.1,2 17,2Z",volume:"M14,3.23V5.29C16.89,6.15 19,8.83 19,12C19,15.17 16.89,17.84 14,18.7V20.77C18,19.86 21,16.28 21,12C21,7.72 18,4.14 14,3.23M16.5,12C16.5,10.23 15.5,8.71 14,7.97V16C15.5,15.29 16.5,13.76 16.5,12M3,9V15H7L12,20V4L7,9H3Z"},kt=a=>{let s=Math.max(0,Math.floor(Number.isFinite(a)?a:0)),t=Math.floor(s/60),e=String(s%60).padStart(2,"0");return t>=60?`${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}:${e}`:`${t}:${e}`},Kt=(a,s)=>{let t=Number(a.attributes.media_position);if(!Number.isFinite(t))return 0;let e=Number(a.attributes.media_duration)||1/0,i=Date.parse(String(a.attributes.media_position_updated_at??"")),r=a.state==="playing"&&Number.isFinite(i)?(s-i)/1e3:0;return Math.min(e,Math.max(0,t+r))},g=a=>l`<svg viewBox="0 0 24 24" aria-hidden="true"><path d=${a}></path></svg>`,Ct="aurral-card-editor",Gt=6e4,Pt=640,Mt=380,Ht=2e3,Lt=a=>{let s=Number(a?.height);return Number.isFinite(s)&&s>0?Math.min(Ht,Math.max(Mt,Math.round(s))):Pt},Xt={show_search:!0,show_volume:!0,show_devices:!0,show_queue:!0,show_library:!0,show_playlists:!0,show_radio:!0,show_dj:!1},te={entity:"Aurral player",title:"Title (optional)",show_search:"Show the Search button",show_volume:"Show the volume slider",show_devices:"Show the playback device chips",devices:"Devices to show (optional)",default_device:"Default playback device (optional)",show_queue:"Show the Queue button",show_library:"Show the Library button",show_playlists:"Show the Playlists button",show_radio:"Show the Start radio buttons",show_dj:"Show the DJ button",height:"Card height (optional)",library_sort:"Library album order"},ee=a=>{let s=a?.attributes.source_list;return Array.isArray(s)?s.filter(t=>typeof t=="string"&&t!==""):[]},se=(a,s)=>{let t=Array.isArray(s.devices)?s.devices.filter(o=>typeof o=="string"):[],e=typeof s.default_device=="string"?s.default_device:"",i=o=>{let n=new Set(a.map(c=>c.toLowerCase()));return[...a,...o.filter(c=>c&&!n.has(c.toLowerCase()))]},r=o=>({value:o,label:o});return[{name:"entity",required:!0,selector:{entity:{filter:{domain:"media_player",integration:x}}}},{name:"title",selector:{text:{}}},{name:"show_search",selector:{boolean:{}}},{name:"show_volume",selector:{boolean:{}}},{name:"show_devices",selector:{boolean:{}}},{name:"devices",selector:{select:a.length?{multiple:!0,mode:"list",options:i(t).map(r)}:{multiple:!0,custom_value:!0,options:t.map(r)}}},{name:"default_device",selector:{select:{mode:"dropdown",custom_value:!0,options:[{value:"",label:"No default"},...i([e]).map(r)]}}},{name:"show_queue",selector:{boolean:{}}},{name:"show_library",selector:{boolean:{}}},{name:"show_playlists",selector:{boolean:{}}},{name:"show_radio",selector:{boolean:{}}},{name:"show_dj",selector:{boolean:{}}},{name:"height",selector:{number:{min:Mt,max:Ht,step:10,mode:"box",unit_of_measurement:"px"}}},{name:"library_sort",selector:{select:{mode:"dropdown",options:[{value:"default",label:"Aurral default"},{value:"played",label:"Recently played"},{value:"plays",label:"Most played"},{value:"released",label:"Newest release"},{value:"random",label:"Random"}]}}}]},ie=async()=>{if(customElements.get("ha-form"))return!0;try{(await window.loadCardHelpers?.())?.createCardElement?.({type:"button"}),await customElements.whenDefined("hui-button-card"),await customElements.get("hui-button-card")?.getConfigElement?.()}catch{}return Promise.race([customElements.whenDefined("ha-form").then(()=>!0),new Promise(a=>window.setTimeout(()=>a(!1),5e3))])},C=class extends w{constructor(){super(...arguments);this._form="loading"}setConfig(t){this._config=t}connectedCallback(){super.connectedCallback(),ie().then(t=>{this._form=t?"ready":"missing"})}_changed(t){t.stopPropagation();let e={...this._config,...t.detail.value};(!Array.isArray(e.devices)||!e.devices.length)&&delete e.devices,(typeof e.default_device!="string"||!e.default_device.trim())&&delete e.default_device,e.title||delete e.title,(e.height===void 0||e.height===null||e.height==="")&&delete e.height,this._config=e,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:e},bubbles:!0,composed:!0}))}render(){if(!this._config||!this.hass)return h;if(this._form==="loading")return l`<p>Loading the editor</p>`;if(this._form==="missing")return l`<p>The visual editor did not load. Reload the page, or edit the card in YAML.</p>`;let t=ee(this.hass.states[this._config.entity]),e=t.length?"":" This player lists no devices yet. Add speakers in the Aurral integration options, or type a name.",i={devices:`Tick the devices this card shows as chips. Leave all unticked to show every device.${e}`,default_device:`Music started from this card goes to this device. Pick "No default" to keep the device in use.${e}`,show_dj:"Songs from your Library with a short spoken break ahead of every few. Needs the DJ plugin installed and turned on in Aurral 3.5.0 or newer.",height:`The card keeps this height in every view. Leave empty for ${Pt} px. On a Sections dashboard this is ignored. Set the size on the Layout tab there.`};return l`<ha-form
      .hass=${this.hass}
      .data=${{...Xt,library_sort:"default",devices:[],default_device:"",...this._config}}
      .schema=${se(t,this._config)}
      .computeLabel=${r=>te[r.name]}
      .computeHelper=${r=>i[r.name]}
      @value-changed=${this._changed}
    ></ha-form>`}};p([H({attribute:!1})],C.prototype,"hass",2),p([y()],C.prototype,"_config",2),p([y()],C.prototype,"_form",2),C=p([lt(Ct)],C);var _=class extends w{constructor(){super(...arguments);this._now=Date.now();this._query="";this._searching=!1;this._error="";this._status={};this._images={};this._view="home";this._queueSeq=0;this._albums=[];this._libraryMore=!1;this._libraryLoading=!1;this._libraryPage=0;this._playlistsLoading=!1;this._djRequest="";this._djBusy=!1;this._djNote="";this._searchSeq=0}static getConfigElement(){return document.createElement(Ct)}static getStubConfig(t){return{entity:Object.keys(t.states).find(i=>i.startsWith("media_player.")&&t.entities?.[i]?.platform===x)??"",show_search:!0,show_volume:!0,show_devices:!0,show_queue:!0,show_library:!0,show_playlists:!0,show_radio:!0}}setConfig(t){if(!t||typeof t.entity!="string"||!t.entity.startsWith("media_player."))throw new Error("Pick the Aurral media player entity");this._config={show_search:!0,show_volume:!0,show_devices:!0,show_queue:!0,show_library:!0,show_playlists:!0,show_radio:!0,...t},this._albums=[],this._libraryPage=0,this._libraryMore=!1,this._view==="library"&&this._loadLibrary(!0),this._view!=="home"&&!this._tabs().some(e=>e.view===this._view)&&(this._view="home")}getCardSize(){return Math.ceil(Lt(this._config)/50)}getGridOptions(){return{columns:12,min_columns:6,rows:10,min_rows:6}}willUpdate(){this.style.height=this.layout==="grid"?"100%":`${Lt(this._config)}px`}connectedCallback(){super.connectedCallback(),this._resize=new ResizeObserver(t=>{let e=t[0]?.contentRect.height??0;this.toggleAttribute("short",e>0&&e<560),this.toggleAttribute("tiny",e>0&&e<480)}),this._resize.observe(this),this._timer=window.setInterval(()=>{this._stateObj?.state==="playing"&&(this._now=Date.now())},1e3)}disconnectedCallback(){super.disconnectedCallback(),window.clearInterval(this._timer),window.clearTimeout(this._djNoteTimer),this._resize?.disconnect(),Object.values(this._images).forEach(t=>URL.revokeObjectURL(t)),this._images={}}get _stateObj(){return this._config?this.hass?.states[this._config.entity]:void 0}_supports(t){return(Number(this._stateObj?.attributes.supported_features)&t)!==0}get _entryId(){let t=this._stateObj?.attributes.config_entry_id;return typeof t=="string"?t:void 0}async _player(t,e={}){try{this._error="",await this.hass.callService("media_player",t,{entity_id:this._config.entity,...e})}catch(i){this._error=this._message(i)}}_message(t){let e=t?.message;return typeof e=="string"&&e?e:"Something went wrong"}_seek(t){let e=Number(this._stateObj?.attributes.media_duration);if(!this._supports(f.SEEK)||!(e>0))return;let r=t.currentTarget.getBoundingClientRect(),o=Math.min(1,Math.max(0,(t.clientX-r.left)/r.width));this._player("media_seek",{seek_position:Math.round(o*e)})}_renderDevices(t){if(!this._config?.show_devices)return h;let e=t.attributes.source_list,i=Array.isArray(e)?e.filter(c=>typeof c=="string"):[],r=this._shownDevices(i),o=typeof t.attributes.source=="string"?t.attributes.source:"";if(!i.length){let c=t.attributes.live_control===!0?"Open Aurral on a device, or add speakers in the Aurral integration options":"Add speakers in the Aurral integration options";return l`<div class="hint">${g(d.speaker)}<span>${c}</span></div>`}if(!r.length)return h;let n=this._supports(f.SELECT_SOURCE);return l`<div class="chips" role="listbox" aria-label="Playback devices">
      ${r.map(c=>l`<button
            class="chip ${c===o?"selected":""}"
            role="option"
            aria-selected=${c===o?"true":"false"}
            ?disabled=${!n||c===o}
            @click=${()=>this._selectDevice(c)}
          >
            ${g(c===o?d.check:d.speaker)}
            <span>${c}</span>
            ${c===this._defaultDevice?l`<span class="chip-default">default</span>`:h}
          </button>`)}
    </div>`}get _stale(){let t=this._stateObj?.attributes.integration_version;return typeof t=="string"&&t!==""&&t!==Rt}async _reload(){try{if("caches"in window){let t=await caches.keys();await Promise.all(t.map(e=>caches.delete(e)))}}catch{}window.location.reload()}_setView(t){this._view=t,this._error="",t==="queue"&&this._loadQueue(),t==="library"&&!this._albums.length&&this._loadLibrary(!0),t==="playlists"&&this._loadPlaylists()}updated(){let t=this._stateObj?.attributes.queue_signature;this._view==="queue"&&typeof t=="string"&&t!==this._queueSignature&&this._loadQueue()}async _loadQueue(){if(!this.hass)return;let t=this._stateObj?.attributes.queue_signature;this._queueSignature=typeof t=="string"?t:void 0;let e=++this._queueSeq;try{let i={};this._entryId&&(i.config_entry_id=this._entryId);let r=await this.hass.callWS({type:"call_service",domain:x,service:"get_queue",service_data:i,return_response:!0});if(e!==this._queueSeq)return;this._queue=r.response,r.response.tracks.forEach(o=>void this._loadImage(o.image_path))}catch(i){e===this._queueSeq&&(this._error=this._message(i))}}async _queueAction(t,e){if(this.hass){try{this._error="";let i={index:e};this._entryId&&(i.config_entry_id=this._entryId),await this.hass.callService(x,t,i)}catch(i){this._error=this._message(i)}this._loadQueue()}}_renderQueue(){if(!this._config?.show_queue)return h;let t=this._queue;return l`${this._view==="queue"&&t?t.tracks.length?l`<ul class="results queue">
              ${t.tracks.map(e=>l`<li class=${e.is_current?"current":""}>
                    ${this._art(e)}
                    <div class="text">
                      <div class="primary-text">${e.title}</div>
                      <div class="secondary-text">${[e.artist,e.album].filter(Boolean).join(" \xB7 ")}</div>
                    </div>
                    ${t.editable?l`${e.is_current?l`<span class="badge">Playing</span>`:l`<button
                                class="action"
                                title="Play this"
                                aria-label=${`Play ${e.title}`}
                                @click=${()=>this._queueAction("queue_jump",e.index)}
                              >
                                ${g(d.play)}
                              </button>`}
                          <button
                            class="action"
                            title="Remove from queue"
                            aria-label=${`Remove ${e.title}`}
                            @click=${()=>this._queueAction("queue_remove",e.index)}
                          >
                            ${g(d.close)}
                          </button>`:e.is_current?l`<span class="badge">Last played</span>`:h}
                  </li>`)}
            </ul>
            ${t.total>t.tracks.length?l`<div class="empty">Showing ${t.tracks.length} of ${t.total}</div>`:h}`:l`<div class="empty">The queue is empty</div>`:h}`}_shownDevices(t){let e=this._config?.devices;if(!Array.isArray(e))return t;let i=new Set(e.filter(r=>typeof r=="string").map(r=>r.trim().toLowerCase()).filter(Boolean));return i.size?t.filter(r=>i.has(r.trim().toLowerCase())):t}get _defaultDevice(){let t=(this._config?.default_device??"").trim().toLowerCase(),e=this._stateObj?.attributes.source_list;if(!t||!Array.isArray(e))return"";let i=e.find(r=>typeof r=="string"&&r.trim().toLowerCase()===t);return typeof i=="string"?i:""}async _useDefaultDevice(t){let e=this._stateObj,i=this._defaultDevice;if(!e||!i||e.attributes.source===i)return;if(this._pickedDevice!==void 0){if(e.attributes.source===this._pickedDevice)return;this._pickedDevice=void 0}(e.state==="playing"||e.state==="paused"||e.state==="buffering")&&!t||this._supports(f.SELECT_SOURCE)&&await this.hass.callService("media_player","select_source",{entity_id:this._config.entity,source:i})}async _playPause(t){if(!t)try{await this._useDefaultDevice(!1)}catch(e){this._error=this._message(e);return}await this._player(t?"media_pause":"media_play")}async _selectDevice(t){this._pickedDevice=t,await this._player("select_source",{source:t})}async _search(t){t?.preventDefault();let e=this._query.trim();if(!e||!this.hass)return;let i=++this._searchSeq;this._searching=!0,this._error="";try{let r={query:e,limit:8};this._entryId&&(r.config_entry_id=this._entryId);let o=await this.hass.callWS({type:"call_service",domain:x,service:"search",service_data:r,return_response:!0});if(i!==this._searchSeq)return;this._results=o.response,this._status={},[...o.response.tracks,...o.response.albums,...o.response.playlists??[]].forEach(n=>void this._loadImage(n.image_path))}catch(r){i===this._searchSeq&&(this._error=this._message(r))}finally{i===this._searchSeq&&(this._searching=!1)}}_clear(){this._searchSeq++,this._query="",this._results=void 0,this._searching=!1,this._error=""}async _loadImage(t){if(!(!t||this._images[t]||!this.hass||!this._entryId))try{let e=`/api/aurral/image/${encodeURIComponent(this._entryId)}?path=${encodeURIComponent(t)}`,i=await this.hass.fetchWithAuth(e);if(!i.ok)return;let r=await i.blob();if(!r.type.startsWith("image/"))return;this._images={...this._images,[t]:URL.createObjectURL(r)}}catch{}}async _act(t,e,i){if(!(this._status[t]==="busy"||!this.hass)){this._status={...this._status,[t]:"busy"};try{e.startsWith("play_")&&await this._useDefaultDevice(i.enqueue===void 0),this._entryId&&(i.config_entry_id=this._entryId),await this.hass.callService(x,e,i),this._status={...this._status,[t]:"done"},e!=="add_track"&&e!=="add_album"&&window.setTimeout(()=>{let{[t]:r,...o}=this._status;this._status=o},2500)}catch(r){this._status={...this._status,[t]:"error"},this._error=this._message(r)}}}async _startDj(t,e=!1){if(t?.preventDefault(),!(this._djBusy||!this.hass)){this._djBusy=!0,this._error="",this._djNote="",window.clearTimeout(this._djNoteTimer);try{await this._useDefaultDevice(!0);let i={},r=e?"":this._djRequest.trim();r&&(i.request=r),this._entryId&&(i.config_entry_id=this._entryId);let n=(await this.hass.callWS({type:"call_service",domain:x,service:"play_dj",service_data:i,return_response:!0}))?.response;n&&n.breaks===0&&typeof n.message=="string"&&n.message&&(this._djNote=n.message,this._djNoteTimer=window.setTimeout(()=>this._djNote="",Gt)),this._view==="dj"&&(this._view="home")}catch(i){this._error=this._message(i)}finally{this._djBusy=!1}}}_art(t){let e=t.image_url??(t.image_path?this._images[t.image_path]:void 0);return e?l`<img class="thumb" src=${e} alt="" loading="lazy" referrerpolicy="no-referrer" />`:l`<div class="thumb placeholder">${g(d.note)}</div>`}_button(t,e,i,r,o=!1){let n=this._status[t];return l`<button
      class="action ${o?"primary":""} ${n??""}"
      title=${e}
      aria-label=${e}
      ?disabled=${n==="busy"||n==="done"}
      @click=${r}
    >
      ${g(n==="done"?d.check:i)}
    </button>`}_trackRow(t,e){let i=`t${e}`,r=t.in_library&&this._supports(f.PLAY_MEDIA),o={library_album_id:t.library_album_id,library_track_id:t.library_track_id};return l`<li>
      ${this._art(t)}
      <div class="text">
        <div class="primary-text">${t.title}</div>
        <div class="secondary-text">${[t.artist,t.album].filter(Boolean).join(" \xB7 ")}</div>
      </div>
      ${t.in_library?r?l`${this._radioButton(`${i}r`,`Start radio from ${t.title}`,{...o})}
            ${this._button(`${i}q`,"Add to queue",d.queue,()=>this._act(`${i}q`,"play_track",{...o,enqueue:"add"}))}
            ${this._button(`${i}p`,"Play",d.play,()=>this._act(`${i}p`,"play_track",{...o}),!0)}`:l`<span class="badge">In library</span>`:this._button(`${i}a`,"Add to library",d.plus,()=>this._act(`${i}a`,"add_track",{artist:t.artist??"",title:t.title,...t.album?{album:t.album}:{},...t.artist_mbid?{artist_mbid:t.artist_mbid}:{},...t.album_mbid?{album_mbid:t.album_mbid}:{},...t.track_mbid?{track_mbid:t.track_mbid}:{}}),!0)}
    </li>`}async _loadLibrary(t){if(!(!this.hass||this._libraryLoading)){this._libraryLoading=!0;try{let e=t?1:this._libraryPage+1,i={page:e,page_size:24,sort:this._config?.library_sort??"default"};this._entryId&&(i.config_entry_id=this._entryId);let r=await this.hass.callWS({type:"call_service",domain:x,service:"browse_albums",service_data:i,return_response:!0});this._libraryPage=e,this._albums=t?r.response.albums:[...this._albums,...r.response.albums],this._libraryMore=r.response.has_more,r.response.albums.forEach(o=>void this._loadImage(o.image_path))}catch(e){this._error=this._message(e)}finally{this._libraryLoading=!1}}}async _loadPlaylists(){if(!(!this.hass||this._playlistsLoading)){this._playlistsLoading=!0;try{let t={};this._entryId&&(t.config_entry_id=this._entryId);let e=await this.hass.callWS({type:"call_service",domain:x,service:"browse_playlists",service_data:t,return_response:!0});this._playlists=e.response.playlists,e.response.playlists.forEach(i=>void this._loadImage(i.image_path))}catch(t){this._error=this._message(t),this._playlists=this._playlists??[]}finally{this._playlistsLoading=!1}}}_playlistRow(t,e,i){let r=`${e}${t.playlist_id}`,o=t.track_count===null?"":`${t.track_count} ${t.track_count===1?"song":"songs"}`;return l`<li>
      ${this._art(t)}
      <div class="text">
        <div class="primary-text">${t.name}</div>
        <div class="secondary-text">${["Playlist",t.owner,o].filter(Boolean).join(" \xB7 ")}</div>
      </div>
      ${i?l`${this._button(`${r}s`,`Shuffle ${t.name}`,d.shuffle,()=>this._act(`${r}s`,"play_playlist",{playlist_id:t.playlist_id,shuffle:!0}))}
            ${this._button(r,`Play ${t.name}`,d.play,()=>this._act(r,"play_playlist",{playlist_id:t.playlist_id}),!0)}`:h}
    </li>`}_renderPlaylists(){if(!this._config?.show_playlists)return h;let t=this._supports(f.PLAY_MEDIA),e=this._playlists;return l`${this._view==="playlists"?this._playlistsLoading&&!e?l`<div class="empty">Loading…</div>`:e&&e.length?l`${t?h:l`<div class="empty">Pick a playback device to play a playlist</div>`}
                <ul class="results">
                  ${e.map(i=>this._playlistRow(i,"p",t))}
                </ul>`:l`<div class="empty">No playlists yet. Add usernames in the Aurral integration options.</div>`:h}`}_renderLibrary(){if(!this._config?.show_library)return h;let t=this._supports(f.PLAY_MEDIA);return l`${this._view==="library"?l`${!t&&this._albums.length?l`<div class="empty">Pick a playback device to play an album</div>`:h}
            <div class="grid">
              ${this._albums.map(e=>{let i=`l${e.library_album_id}`,r=e.image_path?this._images[e.image_path]:void 0;return l`<button
                  class="tile ${this._status[i]??""}"
                  aria-label=${`Play album ${e.title}`}
                  ?disabled=${!t||this._status[i]==="busy"}
                  @click=${()=>this._act(i,"play_album",{library_album_id:e.library_album_id})}
                >
                  ${r?l`<img src=${r} alt="" loading="lazy" />`:l`<div class="tile-art placeholder">${g(d.note)}</div>`}
                  <span class="tile-title">${e.title}</span>
                  <span class="tile-sub">${e.artist??""}</span>
                </button>`})}
            </div>
            ${this._libraryLoading?l`<div class="empty">Loading…</div>`:h}
            ${!this._libraryLoading&&!this._albums.length?l`<div class="empty">No albums in the library yet</div>`:h}
            ${this._libraryMore&&!this._libraryLoading?l`<div class="device-row center">
                  <button class="device" @click=${()=>this._loadLibrary(!1)}>${g(d.plus)}<span>More albums</span></button>
                </div>`:h}`:h}`}_radioButton(t,e,i){return this._config?.show_radio===!1||!this._supports(f.PLAY_MEDIA)?h:this._button(t,e,d.radio,()=>this._act(t,"play_radio",i))}_artistRow(t,e){let i=`r${e}`;return l`<li>
      ${this._art(t)}
      <div class="text">
        <div class="primary-text">${t.name}</div>
        <div class="secondary-text">Artist</div>
      </div>
      ${this._radioButton(i,`Start radio from ${t.name}`,{artist_name:t.name,...t.artist_mbid?{artist_mbid:t.artist_mbid}:{}})}
    </li>`}_albumRow(t,e){let i=`a${e}`;return t.in_library?l`<li>
      ${this._art(t)}
      <div class="text">
        <div class="primary-text">${t.title}</div>
        <div class="secondary-text">${["Album",t.artist].filter(Boolean).join(" \xB7 ")}</div>
      </div>
      ${this._radioButton(`${i}r`,`Start radio from ${t.title}`,{library_album_id:t.library_album_id})}
      ${this._button(i,"Play album",d.play,()=>this._act(i,"play_album",{library_album_id:t.library_album_id}),!0)}
    </li>`:l`<li>
        ${this._art(t)}
        <div class="text">
          <div class="primary-text">${t.title}</div>
          <div class="secondary-text">${["Album",t.artist].filter(Boolean).join(" \xB7 ")}</div>
        </div>
        ${this._button(i,"Add album to library",d.plus,()=>this._act(i,"add_album",{album_mbid:t.album_mbid,album_name:t.title,artist_mbid:t.artist_mbid,artist_name:t.artist??""}),!0)}
      </li>`}_renderResults(){if(!this._results)return h;let t=this._results.tracks.filter(n=>n.in_library||n.artist),e=this._supports(f.PLAY_MEDIA),i=this._results.albums.filter(n=>n.in_library?e:!!(n.album_mbid&&n.artist_mbid&&n.artist)),r=this._results.playlists??[],o=this._config?.show_radio!==!1&&e?(this._results.artists??[]).filter(n=>n.name):[];return!t.length&&!i.length&&!r.length&&!o.length?l`<div class="empty">No results</div>`:l`<ul class="results">
      ${r.map(n=>this._playlistRow(n,"sp",e))}
      ${t.map((n,c)=>this._trackRow(n,c))}
      ${i.map((n,c)=>this._albumRow(n,c))}
      ${o.map((n,c)=>this._artistRow(n,c))}
    </ul>`}_renderControls(t){let e=t.attributes;if(!this._supports(f.PLAY)&&!this._supports(f.PAUSE))return h;let i=t.state==="playing",r=e.repeat==="all"||e.repeat==="one"?e.repeat:"off",o=this._supports(f.SHUFFLE_SET),n=this._supports(f.REPEAT_SET);return l`<div class="controls">
      <button
        class="toggle ${e.shuffle===!0?"on":""}"
        aria-label="Shuffle"
        aria-pressed=${e.shuffle===!0?"true":"false"}
        ?disabled=${!o}
        @click=${()=>this._player("shuffle_set",{shuffle:e.shuffle!==!0})}
      >
        ${g(d.shuffle)}
      </button>
      <button
        class="skip"
        aria-label="Previous"
        ?disabled=${!this._supports(f.PREVIOUS)}
        @click=${()=>this._player("media_previous_track")}
      >
        ${g(d.previous)}
      </button>
      <button
        class="main"
        aria-label=${i?"Pause":"Play"}
        @click=${()=>this._playPause(i)}
      >
        ${g(i?d.pause:d.play)}
      </button>
      <button
        class="skip"
        aria-label="Next"
        ?disabled=${!this._supports(f.NEXT)}
        @click=${()=>this._player("media_next_track")}
      >
        ${g(d.next)}
      </button>
      <button
        class="toggle ${r!=="off"?"on":""}"
        aria-label=${`Repeat: ${r}`}
        ?disabled=${!n}
        @click=${()=>this._player("repeat_set",{repeat:r==="off"?"all":r==="all"?"one":"off"})}
      >
        ${g(r==="one"?d.repeatOne:d.repeat)}
      </button>
    </div>`}_renderNowRadio(t){let e=/^aurral:track:(\d+):(\d+)$/.exec(String(t.attributes.media_content_id??""));if(!e||!t.attributes.media_title)return h;let i=this._radioButton("nowr","Start radio from this song",{library_album_id:Number(e[1]),library_track_id:Number(e[2])});return i===h?h:l`<div class="now-radio">${i}</div>`}_renderNowDj(){if(this._config?.show_dj!==!0||!this._supports(f.PLAY_MEDIA))return h;let t=this._djBusy;return l`<div class="now-dj">
      <button
        class="action dj ${t?"busy":""}"
        title="Start the DJ"
        aria-label="Start the DJ"
        ?disabled=${t}
        @click=${()=>this._startDj(void 0,!0)}
      >
        <span class="dj-label">DJ</span>
      </button>
    </div>`}_renderHome(t){let e=t.attributes,i=typeof e.media_title=="string"?e.media_title:"",r=[e.media_album_name,e.media_artist].filter(u=>typeof u=="string"&&u).join(" \u2022 "),o=typeof e.entity_picture=="string"?e.entity_picture:"",n=Number(e.media_duration)||0,c=Kt(t,this._now),m=Number(e.volume_level),b=typeof e.source=="string"?"Nothing playing":"Pick a playback device";return l`${this._renderDevices(t)}
      <div class="cover-box">
        ${o?l`<img class="cover" src=${o} alt="" />`:l`<div class="cover placeholder">${g(d.note)}</div>`}
      </div>
      <div class="titles">
        <div class="track">${i||b}</div>
        <div class="sub">${i?r:""}</div>
        ${this._renderNowDj()}
        ${this._renderNowRadio(t)}
      </div>
      ${this._djBusy?l`<div class="note" role="status">Building a DJ set. Up to two minutes.</div>`:this._djNote?l`<div class="note" role="status">${this._djNote}</div>`:h}
      <div class="progress-block">
        <div
          class="progress ${this._supports(f.SEEK)?"seekable":""}"
          role="slider"
          aria-label="Position"
          aria-valuemin="0"
          aria-valuemax=${Math.round(n)}
          aria-valuenow=${Math.round(c)}
          @click=${this._seek}
        >
          <div class="bar">
            <div class="fill" style="width:${n>0?c/n*100:0}%"></div>
          </div>
        </div>
        <div class="times">
          <span>${i&&n>0?kt(c):""}</span>
          <span class="where">${typeof e.source=="string"?e.source:""}</span>
          <span>${i&&n>0?kt(n):""}</span>
        </div>
      </div>
      ${this._renderControls(t)}
      ${this._config?.show_volume&&this._supports(f.VOLUME_SET)&&Number.isFinite(m)?l`<label class="volume">
            ${g(d.volume)}
            <input
              type="range"
              min="0"
              max="1"
              step="0.02"
              aria-label="Volume"
              style="--level:${Math.round(m*100)}%"
              .value=${String(m)}
              @input=${u=>u.target.style.setProperty("--level",`${Math.round(Number(u.target.value)*100)}%`)}
              @change=${u=>this._player("volume_set",{volume_level:Number(u.target.value)})}
            />
          </label>`:h}`}_renderMini(t){let e=t.attributes,i=typeof e.media_title=="string"?e.media_title:"",r=typeof e.media_artist=="string"?e.media_artist:"",o=typeof e.entity_picture=="string"?e.entity_picture:"",n=t.state==="playing",c=this._supports(f.PLAY)||this._supports(f.PAUSE);return l`<div class="mini">
      ${o?l`<img class="thumb" src=${o} alt="" />`:l`<div class="thumb placeholder">${g(d.note)}</div>`}
      <div class="text">
        <div class="primary-text">${i||"Nothing playing"}</div>
        <div class="secondary-text">${i?r:typeof e.source=="string"?e.source:""}</div>
      </div>
      ${c?l`<button
            class="action primary"
            aria-label=${n?"Pause":"Play"}
            @click=${()=>this._playPause(n)}
          >
            ${g(n?d.pause:d.play)}
          </button>`:h}
    </div>`}_renderSearch(){return l`<form class="search" @submit=${this._search}>
        <input
          type="search"
          enterkeyhint="search"
          autocomplete="off"
          placeholder="Search songs, albums, playlists"
          aria-label="Search Aurral"
          maxlength="200"
          .value=${this._query}
          @input=${t=>this._query=t.target.value}
        />
        ${this._results||this._query?l`<button type="button" aria-label="Clear" @click=${this._clear}>${g(d.close)}</button>`:h}
        <button type="submit" class="primary" aria-label="Search" ?disabled=${this._searching}>
          ${g(d.search)}
        </button>
      </form>
      ${this._searching?l`<div class="empty">Searching…</div>`:this._renderResults()}`}_renderDj(){let t=this._djBusy;return l`<form class="search" @submit=${this._startDj}>
        <input
          type="text"
          enterkeyhint="go"
          autocomplete="off"
          placeholder="What to play, such as 90s rock"
          aria-label="DJ request"
          maxlength="200"
          .value=${this._djRequest}
          ?disabled=${t}
          @input=${e=>this._djRequest=e.target.value}
        />
        <button
          type="submit"
          class="primary ${t?"busy":""}"
          title="Start the DJ"
          aria-label="Start the DJ"
          ?disabled=${t||!this._supports(f.PLAY_MEDIA)}
        >
          ${g(d.dj)}
        </button>
      </form>
      <div class="empty" role="status">
        ${t?"The DJ is putting a set together. This takes up to two minutes.":"Songs from your Library with a short spoken break ahead of every few. Leave the box empty for a mix built from your own plays."}
      </div>`}_tabs(){let t=this._config;return[{view:"home",label:"Now playing",path:d.home,show:!0},{view:"search",label:"Search",path:d.search,show:t.show_search!==!1},{view:"library",label:"Library",path:d.album,show:t.show_library!==!1},{view:"playlists",label:"Playlists",path:d.queueList,show:t.show_playlists!==!1},{view:"dj",label:"DJ",path:d.dj,show:t.show_dj===!0},{view:"queue",label:"Queue",path:d.playlistPlay,show:t.show_queue!==!1}].filter(i=>i.show)}_renderView(t){switch(this._view){case"search":return this._renderSearch();case"library":return this._renderLibrary();case"playlists":return this._renderPlaylists();case"dj":return this._renderDj();case"queue":return this._renderQueue();default:return this._renderHome(t)}}render(){if(!this._config||!this.hass)return h;let t=this._stateObj;if(!t)return l`<ha-card><div class="empty">Entity ${this._config.entity} was not found</div></ha-card>`;let e=this._tabs(),i=e.some(o=>o.view===this._view)?this._view:"home",r=e.find(o=>o.view===i)?.label??"";return l`<ha-card .header=${this._config.title||void 0}>
      ${this._stale?l`<div class="stale" role="status">
            <span>This card is out of date. Aurral was updated to ${String(t.attributes.integration_version)}.</span>
            <button class="device" @click=${this._reload}>${g(d.refresh)}<span>Reload</span></button>
          </div>`:h}
      <div class="content ${i}">
        ${t.state==="unavailable"?l`<div class="empty">Aurral is unavailable</div>`:i==="home"?this._renderHome(t):l`${this._renderMini(t)}
                <h3 class="heading">${r}</h3>
                <div class="pane">${this._renderView(t)}</div>`}
        ${this._error?l`<div class="message" role="alert">${this._error}</div>`:h}
      </div>
      ${e.length>1?l`<nav class="footer" aria-label="Aurral views">
            ${e.map(o=>l`<button
                  class="tab ${o.view===i?"active":""}"
                  aria-label=${o.label}
                  aria-current=${o.view===i?"page":"false"}
                  @click=${()=>this._setView(o.view)}
                >
                  ${g(o.path)}
                </button>`)}
          </nav>`:h}
    </ha-card>`}};_.styles=Q`
    :host {
      display: block;
      box-sizing: border-box;
      --aurral-touch: 56px;
      --aurral-soft: var(--secondary-background-color, rgba(127, 127, 127, 0.15));
    }
    /* The card is one fixed box. The header, the stale bar, and the footer keep their
       height. The content takes what is left and scrolls inside itself when needed. */
    ha-card {
      overflow: hidden;
      height: 100%;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
    }
    .content {
      padding: 16px 16px 12px;
      display: flex;
      flex-direction: column;
      gap: 14px;
      flex: 1 1 0;
      min-height: 0;
      overflow-y: auto;
      overscroll-behavior: contain;
    }
    .content > * {
      flex: none;
    }
    .content > .cover-box {
      /* The cover gives up height first, so the controls always fit. */
      flex: 1 1 0;
      min-height: 72px;
      display: flex;
      justify-content: center;
    }
    .content > .pane {
      flex: 1 1 0;
    }
    .stale,
    .footer {
      flex: none;
    }
    :host([short]) .volume,
    :host([tiny]) .cover-box {
      display: none;
    }
    svg {
      width: 28px;
      height: 28px;
      fill: currentColor;
      display: block;
      flex: none;
    }
    button {
      font: inherit;
      color: var(--primary-text-color);
      background: var(--aurral-soft);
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
      opacity: 0.35;
      cursor: default;
    }
    button.primary {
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

    /* Playback device chips */
    .chips {
      display: flex;
      gap: 8px;
      overflow-x: auto;
      scrollbar-width: none;
      margin: 0 -16px;
      padding: 0 16px;
    }
    .chips::-webkit-scrollbar {
      display: none;
    }
    .chip {
      width: auto;
      border-radius: 28px;
      padding: 0 18px 0 14px;
      gap: 8px;
      white-space: nowrap;
    }
    .chip svg {
      width: 20px;
      height: 20px;
    }
    .chip-default {
      font-size: 0.75em;
      opacity: 0.75;
      border: 1px solid currentColor;
      border-radius: 10px;
      padding: 0 6px;
      line-height: 1.5;
    }
    .chip.selected,
    .chip.selected[disabled] {
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
      opacity: 1;
    }
    .hint {
      display: flex;
      align-items: center;
      gap: 10px;
      color: var(--secondary-text-color);
    }

    /* Now playing */
    .cover {
      height: 100%;
      max-width: 100%;
      aspect-ratio: 1;
      border-radius: 14px;
      object-fit: cover;
      background: linear-gradient(135deg, var(--primary-color), var(--accent-color, var(--primary-color)));
    }
    .placeholder {
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--secondary-text-color);
    }
    .cover.placeholder {
      color: var(--text-primary-color, #fff);
    }
    .cover.placeholder svg {
      width: 30%;
      height: 30%;
      opacity: 0.85;
    }
    .titles {
      text-align: center;
      min-width: 0;
      position: relative;
      /* Room on both sides, so the DJ and radio buttons never cover the text and the text stays centred. */
      padding: 0 60px;
    }
    .now-dj,
    .now-radio {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
    }
    .now-dj {
      left: 0;
    }
    .now-radio {
      right: 0;
    }
    .dj-label {
      font-weight: 700;
      letter-spacing: 0.04em;
    }
    button.busy .dj-label {
      animation: pulse 1s ease-in-out infinite;
    }
    .note {
      color: var(--secondary-text-color);
      text-align: center;
    }
    .track {
      font-size: 1.35em;
      font-weight: 700;
      line-height: 1.3;
    }
    .sub {
      margin-top: 4px;
      min-height: 1.3em;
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
    .progress {
      height: 24px;
      display: flex;
      align-items: center;
    }
    .progress.seekable {
      cursor: pointer;
    }
    .bar {
      width: 100%;
      height: 5px;
      border-radius: 3px;
      background: var(--divider-color, rgba(127, 127, 127, 0.3));
      overflow: hidden;
    }
    .fill {
      height: 100%;
      background: var(--primary-text-color);
      opacity: 0.75;
    }
    .times {
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      gap: 8px;
      font-variant-numeric: tabular-nums;
      color: var(--secondary-text-color);
      font-size: 0.9em;
      min-height: 1.3em;
    }
    .times span:last-child {
      text-align: right;
    }
    .where {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      max-width: 50vw;
    }
    .controls {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 4px;
    }
    .controls button {
      background: none;
    }
    .controls .toggle {
      color: var(--secondary-text-color);
    }
    .controls .toggle svg {
      width: 24px;
      height: 24px;
    }
    .controls .toggle.on {
      color: var(--primary-color);
      background: var(--aurral-soft);
    }
    .controls .skip svg {
      width: 40px;
      height: 40px;
    }
    .controls .main {
      width: 76px;
      height: 76px;
      background: var(--primary-text-color);
      color: var(--card-background-color, var(--ha-card-background, #1c1c1c));
    }
    .controls .main svg {
      width: 40px;
      height: 40px;
    }
    .volume {
      display: flex;
      align-items: center;
      gap: 14px;
      color: var(--secondary-text-color);
    }
    .volume svg {
      width: 22px;
      height: 22px;
    }
    .volume input {
      flex: 1;
      min-width: 0;
      height: 40px;
      margin: 0;
      -webkit-appearance: none;
      appearance: none;
      border-radius: 10px;
      cursor: pointer;
      background: linear-gradient(
        to right,
        var(--primary-color) var(--level, 0%),
        var(--aurral-soft) var(--level, 0%)
      );
    }
    .volume input::-webkit-slider-thumb {
      -webkit-appearance: none;
      width: 6px;
      height: 22px;
      border-radius: 3px;
      background: var(--card-background-color, #000);
      box-shadow: 0 0 0 1px rgba(127, 127, 127, 0.4);
    }
    .volume input::-moz-range-thumb {
      width: 6px;
      height: 22px;
      border: none;
      border-radius: 3px;
      background: var(--card-background-color, #000);
    }

    /* Search, library, playlists and queue views */
    .mini {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .heading {
      margin: 0;
      font-size: 1.15em;
      font-weight: 700;
    }
    .pane {
      display: flex;
      flex-direction: column;
      gap: 12px;
      min-height: 0;
      overflow-y: auto;
      overscroll-behavior: contain;
    }
    .search {
      display: flex;
      gap: 10px;
      align-items: center;
      position: sticky;
      top: 0;
      z-index: 1;
      background: var(--card-background-color, var(--ha-card-background, transparent));
      padding-bottom: 4px;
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
      background: var(--aurral-soft);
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
      background: var(--aurral-soft);
    }
    .text {
      flex: 1;
      min-width: 0;
    }
    .primary-text {
      font-size: 1.05em;
    }
    .queue li.current .primary-text {
      color: var(--primary-color);
      font-weight: 600;
    }
    .badge {
      color: var(--secondary-text-color);
      font-size: 0.85em;
      white-space: nowrap;
    }
    .device-row {
      display: flex;
    }
    .device-row.center {
      justify-content: center;
    }
    .device {
      width: auto;
      border-radius: 28px;
      padding: 0 18px 0 14px;
      gap: 10px;
    }
    .device svg {
      width: 22px;
      height: 22px;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(132px, 1fr));
      gap: 12px;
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
      background: var(--aurral-soft);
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
    .empty {
      color: var(--secondary-text-color);
      padding: 12px 0;
      text-align: center;
    }
    .message {
      color: var(--error-color, #db4437);
      text-align: center;
    }

    .stale {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 16px;
      background: var(--warning-color, #ffa600);
      color: #000;
    }
    .stale span {
      flex: 1;
      min-width: 0;
    }
    .stale .device {
      background: rgba(0, 0, 0, 0.15);
      color: #000;
    }

    /* Function buttons */
    .footer {
      display: flex;
      justify-content: space-around;
      align-items: center;
      padding: 8px 12px;
      border-top: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
    }
    .tab {
      background: none;
      color: var(--secondary-text-color);
    }
    .tab.active {
      background: var(--aurral-soft);
      color: var(--primary-text-color);
    }
`,p([H({attribute:!1})],_.prototype,"hass",2),p([H({attribute:!1})],_.prototype,"layout",2),p([y()],_.prototype,"_config",2),p([y()],_.prototype,"_now",2),p([y()],_.prototype,"_query",2),p([y()],_.prototype,"_results",2),p([y()],_.prototype,"_searching",2),p([y()],_.prototype,"_error",2),p([y()],_.prototype,"_status",2),p([y()],_.prototype,"_images",2),p([y()],_.prototype,"_view",2),p([y()],_.prototype,"_queue",2),p([y()],_.prototype,"_albums",2),p([y()],_.prototype,"_libraryMore",2),p([y()],_.prototype,"_libraryLoading",2),p([y()],_.prototype,"_playlists",2),p([y()],_.prototype,"_playlistsLoading",2),p([y()],_.prototype,"_djRequest",2),p([y()],_.prototype,"_djBusy",2),p([y()],_.prototype,"_djNote",2),_=p([lt(ct)],_);console.info(`%c AURRAL-CARD %c ${Rt} `,"background:#1f2a44;color:#f5c26b","");window.customCards=window.customCards||[];window.customCards.some(a=>a.type===ct)||window.customCards.push({type:ct,name:"Aurral",description:"Now playing, playback control, search, and add to library for Aurral.",preview:!1,documentationURL:"https://github.com/cladkins/HA-Aurral"});export{_ as AurralCard,C as AurralCardEditor,Rt as CARD_VERSION,Kt as currentPosition,se as editorSchema,kt as formatTime};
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
