import{r as m,j as e,u as A,b as T,i as Y,L}from"./react-vendor-B05JBlQZ.js";import{c as k,u as q,a as I}from"./index-De1F3yWP.js";import{f as B,m as F,e as P,a as U}from"./motion-vendor-ChdCfnr-.js";import{Y as X,_ as D,$ as K}from"./ui-vendor-DTLQdHhD.js";let j;function z(n){j==null||j();const a=n.closest(".markdown-sys-container"),h=window.matchMedia("(prefers-reduced-motion: reduce)").matches,d=Math.abs(n.getBoundingClientRect().top);if(!(a!=null&&a.querySelector(".math-section"))||d<window.innerHeight){n.scrollIntoView({behavior:h?"instant":"smooth"});return}n.classList.add("sys-reveal-visible"),n.dataset.jump="";const p=()=>n.scrollIntoView({behavior:"instant"});let x=0;const b=new ResizeObserver(()=>{cancelAnimationFrame(x),x=requestAnimationFrame(p)}),l=new AbortController,r=()=>{l.abort(),b.disconnect(),cancelAnimationFrame(x),window.clearTimeout(o),delete n.dataset.jump,j=void 0},o=window.setTimeout(r,1500);for(const u of["wheel","touchstart","pointerdown","keydown"])window.addEventListener(u,r,{passive:!0,signal:l.signal});j=r,b.observe(a),p()}const S=".markdown-sys-container h1, .markdown-sys-container h2, .markdown-sys-container h3, .markdown-sys-container h4, .markdown-sys-container h5, .markdown-sys-container h6",W=({isOpen:n,setIsOpen:a,isMobile:h})=>{const[d,p]=m.useState([]),x=m.useRef(!1),b=m.useRef(null),l=m.useRef(null),r=m.useRef(new Map),o=B(0,{stiffness:300,damping:30,mass:.8});m.useEffect(()=>{if(!n||x.current)return;x.current=!0;const t=Array.from(document.querySelectorAll(S)),s=[],i=[];t.forEach(c=>{if(!c.id)return;const g=parseInt(c.tagName[1]),w={id:c.id,text:c.textContent||"Untitled",level:g,children:[]};for(;i.length>0&&i[i.length-1].level>=g;)i.pop();i.length===0?s.push(w):i[i.length-1].children.push(w),i.push(w)}),p(s)},[n]),m.useEffect(()=>{if(!n||!d.length)return;const t=Array.from(document.querySelectorAll(S)).filter(y=>y.id),s=l.current;if(!s||!t.length)return;const i=window.matchMedia("(prefers-reduced-motion: reduce)").matches;let c,g=0;const w=()=>{g=0;let y=0,C=t.length;for(;y<C;){const R=y+C>>>1;t[R].getBoundingClientRect().top<=110?y=R+1:C=R}const v=r.current.get(t[Math.max(0,y-1)].id);if(!v||v===c)return;const E=v.getBoundingClientRect().top-s.getBoundingClientRect().top+s.scrollTop;i?o.jump(E+6):o.set(E+6),s.scrollTo({top:E-s.clientHeight/2+14,behavior:i?"auto":"smooth"}),c==null||c.classList.remove("toc-item-active"),v.classList.add("toc-item-active"),c=v},N=()=>{g||(g=requestAnimationFrame(w))};return N(),window.addEventListener("scroll",N,{passive:!0}),()=>{cancelAnimationFrame(g),window.removeEventListener("scroll",N)}},[d,n,o]);const u=m.useCallback(t=>{const s=document.getElementById(t);if(!s)return;const i=s.closest(".markdown-sys-container"),c=b.current;(h||i&&c&&c.getBoundingClientRect().left<i.getBoundingClientRect().right)&&a(!1),z(s)},[h,a]),f=({node:t})=>{const s=t.level===1?"pl-2":t.level===2?"pl-6":"pl-10",i=t.level===1?"font-bold tracking-wider uppercase text-[13px]":"";return e.jsxs("li",{ref:c=>{c?r.current.set(t.id,c):r.current.delete(t.id)},className:"relative py-1.5",children:[e.jsx("button",{type:"button",onClick:()=>u(t.id),title:t.text,className:k("toc-node-container group flex items-center cursor-pointer transition-colors duration-300 w-full relative z-10",s),children:e.jsx("span",{className:k("truncate pr-2 text-left font-mono text-xs",i),children:t.text})}),t.children.length>0&&e.jsx("ul",{className:"relative mt-1",children:t.children.map(c=>e.jsx(f,{node:c},c.id))})]})};return e.jsxs(e.Fragment,{children:[e.jsx("style",{children:`
        .custom-scrollbar::-webkit-scrollbar { width: 3px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(8, 145, 178, 0.3); border-radius: 2px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(34, 211, 238, 0.8); }

        .toc-node-container { color: var(--text-mid); }
        .toc-node-container:hover { color: var(--accent-cyan-bright); }
        .toc-item-active > .toc-node-container { color: var(--accent-cyan); }
        nav[data-visible="true"] ~ main .toc-trigger {
          bottom: calc(7.5rem + env(safe-area-inset-bottom));
        }
      `}),e.jsx("button",{"aria-label":"Table of contents","aria-expanded":n,className:k("fixed right-0 z-40 flex h-11 w-11 items-center justify-end text-[var(--accent-cyan-bright)] transition-colors hover:text-white min-[1152px]:right-8",h?"toc-trigger bottom-[max(1.25rem,env(safe-area-inset-bottom))]":"top-28",n&&"invisible"),onClick:()=>a(!n),children:e.jsx("span",{className:"flex h-10 w-8 items-center justify-center border border-r-0 border-[var(--line-cyan)] bg-[var(--surface-1)] min-[1152px]:w-10 min-[1152px]:border-r",children:e.jsx(X,{"aria-hidden":!0,className:"h-4 w-4"})})}),e.jsxs("div",{ref:b,"aria-hidden":!n,className:k("fixed z-[60] site-panel backdrop-blur-xl flex flex-col transition-all duration-500 will-change-transform transform-gpu",h?"inset-x-0 bottom-0 border-b-0 h-[65vh]":"top-28 right-8 rounded-sm w-72 max-h-[calc(100dvh-9rem)]"),style:{transitionTimingFunction:"cubic-bezier(0.16, 1, 0.3, 1)",transform:n?"translateY(0) translateX(0)":h?"translateY(100%)":"translateX(120%)",opacity:n?1:0,pointerEvents:n?"auto":"none"},children:[e.jsxs("div",{className:"p-4 border-b border-cyan-900/30 flex justify-between items-center bg-cyan-950/10",children:[e.jsx("span",{className:"text-xs font-bold uppercase tracking-widest text-[var(--accent-cyan)]",children:"Contents"}),e.jsx("button",{"aria-label":"Close table of contents",tabIndex:n?0:-1,onClick:()=>a(!1),className:"h-6 w-6 flex items-center justify-center rounded hover:bg-cyan-900/30 text-[var(--accent-muted)] hover:text-cyan-300 transition-colors",children:e.jsx(D,{className:k("h-4 w-4 transition-transform",h?"rotate-90":"")})})]}),e.jsx("div",{className:"relative flex min-h-0 flex-1 flex-col overflow-hidden p-2",children:e.jsxs("div",{ref:l,className:"overflow-y-auto custom-scrollbar font-mono pr-2 relative",children:[n&&d.length>0&&e.jsx(F.div,{className:"absolute left-0 top-0 z-20 h-5 w-0.5 bg-cyan-400 pointer-events-none",style:{y:o}}),e.jsx("ul",{className:"space-y-1 relative pb-2",children:n&&d.map(t=>e.jsx(f,{node:t},t.id))}),n&&d.length===0&&e.jsx("p",{className:"py-6 text-center text-xs text-[var(--text-low)]",children:"No headings"})]})})]}),h&&n&&e.jsx("div",{className:"fixed inset-0 bg-black/60 backdrop-blur-sm z-[55] transition-opacity duration-300",onClick:()=>a(!1)})]})},M=m.memo(({content:n})=>{const a=A(),h=T(),d=q("(prefers-reduced-motion: reduce)"),p=m.useRef(null),{scrollYProgress:x}=P(),b=B(x,{stiffness:200,damping:25,mass:.5});return m.useEffect(()=>{const l=p.current;if(!l)return;l.querySelectorAll('a[href^="http"]:not(.external-cyber-link)').forEach(o=>{o.setAttribute("target","_blank"),o.setAttribute("rel","noopener noreferrer"),o.classList.add("external-cyber-link")})},[n]),m.useEffect(()=>{if(!p.current||d)return;const l=p.current.querySelectorAll("p, h1, h2, h3, h4, li, blockquote, img, table, pre"),r=new IntersectionObserver(o=>{o.forEach(u=>{u.isIntersecting&&(u.target.classList.add("sys-reveal-visible"),r.unobserve(u.target))})},{rootMargin:"0px 0px -40px 0px",threshold:0});return l.forEach(o=>r.observe(o)),()=>r.disconnect()},[n,d]),m.useEffect(()=>{const l=p.current;if(!l)return;const r=o=>{const u=o.target.closest("a");if(!u)return;const f=u.getAttribute("href");if(f!=null&&f.startsWith("#")&&!f.startsWith("#/")){o.preventDefault();let t=f.slice(1);try{t=decodeURIComponent(t)}catch{}const s=document.getElementById(t);if(s){d||s.animate([{filter:"brightness(2.5)",transform:"translateX(12px)",textShadow:"0 0 20px #22d3ee"},{filter:"brightness(1)",transform:"translateX(0)",textShadow:"0 0 0 transparent"}],{duration:1100,easing:"cubic-bezier(0.16, 1, 0.3, 1)"});const i=new URLSearchParams(a.search);i.set("scrollTo",t),i.toString()===a.search.slice(1)?z(s):h(`${a.pathname}?${i.toString()}`,{replace:!0,preventScrollReset:!0,state:a.state})}}};return l.addEventListener("click",r),()=>l.removeEventListener("click",r)},[a,h,d]),m.useEffect(()=>{const r=new URLSearchParams(a.search).get("scrollTo");if(r){const o=document.getElementById(r);o&&z(o)}},[a.search]),e.jsxs(e.Fragment,{children:[e.jsx("style",{children:`
        .markdown-sys-container {
          font-family: 'Segoe UI', 'PingFang SC', 'Noto Sans SC', sans-serif;
          color: #cbd5e1;
          overflow-wrap: anywhere;
          line-height: 1.85;
          font-size: 1.05rem;
        }
        .markdown-sys-container > * + * {
          margin-top: 1.45rem;
        }
        .markdown-sys-container h1,
        .markdown-sys-container h2,
        .markdown-sys-container h3 {
          font-family: var(--font-mono);
          color: var(--text-high);
          font-weight: 700;
          letter-spacing: -0.025em;
          position: relative;
          padding-left: 0.85em;
          line-height: 1.3;
        }
        .markdown-sys-container h1,
        .markdown-sys-container h2 {
          margin-top: 3.4rem;
          margin-bottom: 1.2rem;
        }
        .markdown-sys-container h3,
        .markdown-sys-container h4 {
          margin-top: 2.4rem;
          margin-bottom: 0.9rem;
        }
        .markdown-sys-container > :is(h1,h2,h3):first-child,
        .markdown-sys-container > div:first-child > :first-child { margin-top: 0; }
        .markdown-sys-container :is(h1,h2,h3)::before {
          content: "";
          position: absolute;
          top: 0.48em;
          left: 0;
          width: 0.32em;
          height: 0.32em;
          border: 1px solid var(--accent-cyan);
        }
        .markdown-sys-container h1::before { background: var(--accent-cyan); }
        .markdown-sys-container h3::before { height: 1px; top: 0.65em; border-width: 1px 0 0; }
        .markdown-sys-container p,
        .markdown-sys-container li {
          letter-spacing: 0.01em;
        }
        .markdown-sys-container ul,
        .markdown-sys-container ol {
          padding-left: 1.25rem;
        }
        .markdown-sys-container hr {
          border: none;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(34, 211, 238, 0.35), transparent);
          margin: 3rem 0;
        }

        .markdown-sys-container pre {
          background: var(--bg-void);
          border: 1px solid var(--line-soft);
          overflow-x: auto;
        }

        .markdown-sys-container [id] { scroll-margin-top: 5rem; }
        .markdown-sys-container [data-jump] { transition: none; }
        .markdown-sys-container img { max-width: 100%; height: auto; margin-inline: auto; }
        @media screen {
          .markdown-sys-container .math-section {
            content-visibility: auto;
            contain-intrinsic-block-size: auto var(--wide-height);
          }
          .markdown-sys-container .math-section > :first-child { margin-top: 0; }
          .markdown-sys-container .math-section > :last-child { margin-bottom: 0; }
        }
        @media screen and (max-width: 767px) {
          .markdown-sys-container .math-section {
            contain-intrinsic-block-size: auto var(--narrow-height);
          }
        }
        @media screen and (prefers-reduced-motion: no-preference) {
        /* 段落揭示 - 数据流效果 */
        .markdown-sys-container p:not(.sys-reveal-visible),
        .markdown-sys-container h1:not(.sys-reveal-visible),
        .markdown-sys-container h2:not(.sys-reveal-visible),
        .markdown-sys-container h3:not(.sys-reveal-visible),
        .markdown-sys-container h4:not(.sys-reveal-visible),
        .markdown-sys-container li:not(.sys-reveal-visible),
        .markdown-sys-container blockquote:not(.sys-reveal-visible),
        .markdown-sys-container img:not(.sys-reveal-visible),
        .markdown-sys-container table:not(.sys-reveal-visible),
        .markdown-sys-container pre:not(.sys-reveal-visible) {
          opacity: 0;
          transform: translateY(18px);
          transition: none;
        }
        .sys-reveal-visible {
          opacity: 1;
          transform: translateY(0);
          transition: 
            opacity 0.7s cubic-bezier(0.16, 1, 0.3, 1),
            transform 0.9s cubic-bezier(0.16, 1, 0.3, 1);
        }

        }
        @media (max-width: 767px) {
          .markdown-sys-container { font-size: 1rem; }
          .markdown-sys-container h1 { font-size: clamp(1.45rem, 6.4vw, 2rem); }
          .markdown-sys-container h2 { font-size: 1.3rem; }
          .markdown-sys-container h3 { font-size: 1.1rem; }
          .markdown-sys-container :is(h1, h2, h3) { padding-left: 1.25rem; line-height: 1.28; }
        }

        .external-cyber-link {
          color: var(--accent-cyan);
          text-decoration: none;
          border-bottom: 1px dashed rgba(66, 220, 238, 0.4);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .external-cyber-link:hover {
          border-bottom-style: solid;
          background: rgba(66, 220, 238, 0.08);
        }

        /* ==================== 表格赛博终端风格 ==================== */
        .markdown-sys-container :not(.katex-display) > .katex {
          display: inline-block;
          max-width: 100%;
          vertical-align: middle;
          overflow-x: auto;
          overflow-y: hidden;
        }
        .markdown-sys-container .katex-display,
        .markdown-sys-container .table-scroll {
          overflow-x: auto;
          overflow-y: hidden;
          padding-block: 0.25em;
        }
        .markdown-sys-container table {
          overflow-wrap: normal;
          width: 100%;
          border-collapse: collapse;
          background: var(--bg-void) !important;
          border: 1px solid rgba(66, 220, 238, 0.25);
          border-radius: 2px;
          overflow-x: auto;
          margin: 2.5rem 0;
        }

        .markdown-sys-container th,
        .markdown-sys-container td {
          padding: clamp(0.6rem, 2vw, 1rem) clamp(0.75rem, 2vw, 1.25rem);
          border-bottom: 1px solid rgba(66, 220, 238, 0.15);
          text-align: left;
          vertical-align: top;
          font-size: 1.02rem;
          line-height: 1.7;
        }

        .markdown-sys-container th {
          background: rgba(66, 220, 238, 0.08);
          font-family: var(--font-mono);
          font-weight: 600;
          color: var(--text-high);
          text-transform: uppercase;
          letter-spacing: 0.5px;
          font-size: 0.95rem;
        }

        .markdown-sys-container tr:last-child td {
          border-bottom: none;
        }

        .markdown-sys-container tr:hover {
          background: rgba(66, 220, 238, 0.06);
        }

        /* 表格内多行 <br> 增强可读性 */
        .markdown-sys-container td br {
          display: block;
          margin: 0.4em 0;
          content: '';
        }
      `}),e.jsx(F.div,{style:{scaleX:d?x:b},className:"fixed top-0 left-0 w-full h-[2px] bg-[var(--accent-cyan)] origin-left z-[90] pointer-events-none will-change-transform"}),e.jsx("div",{className:"markdown-sys-container relative w-full max-w-none",ref:p,dangerouslySetInnerHTML:{__html:n}})]})});M.displayName="MarkdownContent";function _(){return e.jsxs("div",{className:"site-page flex min-h-screen flex-col items-center justify-center gap-6 px-6",children:[e.jsx("h1",{className:"site-title text-3xl",children:"Post not found"}),e.jsx(L,{to:"/",viewTransition:I(),className:"site-control px-5 py-3",children:"Back to World"})]})}function Q(){const n=Y(),a=T(),h=A(),d=m.useRef(null),p=U(d,{initial:!0}),[x,b]=m.useState(!1),l=q("(max-width: 1023px)");if(!n)return e.jsx(_,{});const{post:r,article:o}=n,u=Math.max(1,Math.ceil(o.length/400)),f=r.excerpt||o.summary;return e.jsxs("div",{className:"site-page relative min-h-screen w-full text-slate-300",children:[e.jsxs("div",{className:"relative z-10 mx-auto max-w-5xl px-5 pb-24 pt-12 sm:px-6 md:pt-28",children:[e.jsxs("header",{className:"mb-8 md:mb-10",children:[e.jsxs("div",{className:"mb-5 flex flex-wrap items-center gap-x-5 gap-y-3 font-mono text-xs uppercase tracking-wider",children:[e.jsxs(L,{to:"/",viewTransition:I(),"aria-label":"Back to World",onClick:t=>{var s;(s=h.state)!=null&&s.fromArchive&&t.button===0&&!t.ctrlKey&&!t.metaKey&&!t.altKey&&!t.shiftKey&&(t.preventDefault(),a(-1))},className:"inline-flex items-center gap-2 py-1 text-[var(--text-mid)] transition-colors hover:text-cyan-200",children:[e.jsx(K,{"aria-hidden":!0,className:"h-4 w-4"}),"World"]}),e.jsx("span",{"data-post-category":!0,className:"text-[var(--accent-cyan)]",children:r.category})]}),e.jsx("h1",{ref:d,"data-shared-title":p||void 0,className:"site-title w-fit max-w-4xl text-balance text-[clamp(1.7rem,5vw,3.5rem)] leading-[1.14]",children:r.title}),f&&f!==r.title&&e.jsx("p",{className:"mt-4 max-w-3xl text-sm leading-7 text-[var(--text-mid)] [overflow-wrap:anywhere] md:text-base",children:f}),e.jsxs("div",{className:"mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs tracking-wide text-[var(--text-low)]",children:[e.jsx("time",{children:r.date}),e.jsxs("span",{children:[u," min read"]}),r.author&&r.author!=="Anonymous"&&e.jsx("span",{children:r.author})]})]}),e.jsx("article",{className:"site-panel relative overflow-hidden px-4 py-6 sm:px-6 md:px-8 md:py-10",children:e.jsx("div",{className:`
              prose prose-invert prose-lg max-w-none
              prose-headings:font-bold prose-headings:tracking-tight prose-headings:uppercase
              prose-h1:text-cyan-50 prose-h2:text-cyan-100 prose-h3:text-cyan-200
              prose-p:text-slate-300 prose-p:leading-[1.8] prose-p:font-sans
              prose-a:text-cyan-400 prose-a:no-underline hover:prose-a:text-cyan-300
              prose-pre:bg-[#020617] prose-pre:border prose-pre:border-cyan-900/30 prose-pre:rounded-sm
              prose-blockquote:border-l-4 prose-blockquote:border-cyan-500 prose-blockquote:bg-cyan-950/20 prose-blockquote:py-1 prose-blockquote:px-4 prose-blockquote:text-slate-400 prose-blockquote:font-mono prose-blockquote:not-italic
              prose-img:rounded-sm prose-img:border prose-img:border-white/10
              prose-code:text-cyan-200 prose-code:bg-cyan-950/40 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-sm prose-code:font-mono prose-code:before:content-none prose-code:after:content-none
              marker:text-cyan-500
          `,children:e.jsx(M,{content:o.html})})})]}),e.jsx(W,{isOpen:x,setIsOpen:b,isMobile:l},r.contentKey)]})}export{Q as default};
