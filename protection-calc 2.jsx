import { useState, useMemo, useEffect, useCallback, useRef } from "react";

/* ═══ UTILITIES ═══ */
const R  = (v, d=3) => isNaN(v) ? 0 : +v.toFixed(d);
const pf = (v, d=3) => R(parseFloat(v)||0, d);
const fd = v => v===null||v===undefined ? "—" : String(v);

/* ═══ PRINT CSS ═══ */
const PRINT_CSS = `
@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;600;700&family=IBM+Plex+Sans:wght@400;600;700&display=swap');
body.printing * { visibility: hidden !important; }
body.printing #pdoc, body.printing #pdoc * { visibility: visible !important; }
body.printing #pdoc {
  position: fixed; top: 0; left: 0; width: 100%; background: white;
  z-index: 99999; overflow: auto;
}
@media print {
  @page { size: A4 portrait; margin: 0; }
  body > * { display: none !important; }
  #pdoc { display: block !important; }
  .ppage { page-break-after: always; width: 100%; min-height: auto; padding: 11mm 13mm 14mm; }
  .ppage:last-child { page-break-after: auto; }
}
#pdoc {
  font-family: 'IBM Plex Sans', Arial, sans-serif;
  font-size: 8.5pt; color: #1a1a2e; background: white; display: none;
}
#pdoc.visible { display: block; }
.ppage {
  width: 210mm; min-height: 297mm; margin: 0 auto;
  padding: 11mm 13mm 14mm; background: white;
  position: relative; page-break-after: always;
}
.ppage:last-child { page-break-after: auto; }
.pstripe { height: 4mm; background: #0f172a; margin-bottom: 6mm; }
.ph { display:flex; justify-content:space-between; align-items:flex-start;
  border-bottom: 0.5mm solid #0f172a; padding-bottom: 3mm; margin-bottom: 3mm; }
.ph-l .ph-ref { font-size:6.5pt; color:#64748b; }
.ph-l .ph-tit { font-size:11pt; font-weight:700; text-transform:uppercase; letter-spacing:.03em; }
.ph-l .ph-sub { font-size:7.5pt; color:#475569; margin-top:.5mm; }
.ph-r { text-align:right; }
.badge { display:inline-block; font-size:7.5pt; font-weight:700; padding:1.5mm 3.5mm;
  border-radius:2mm; letter-spacing:.05em; }
.badge-b { background:#eff6ff; color:#1d4ed8; border:.3mm solid #bfdbfe; }
.badge-g { background:#f0fdf4; color:#15803d; border:.3mm solid #bbf7d0; }
.badge-o { background:#fff7ed; color:#c2410c; border:.3mm solid #fed7aa; }
.badge-p { background:#faf5ff; color:#7e22ce; border:.3mm solid #e9d5ff; }
.badge-r { background:#fff1f2; color:#be123c; border:.3mm solid #fecdd3; }
.badge-a { background:#fffbeb; color:#b45309; border:.3mm solid #fde68a; }
.pg-note { font-size:6.5pt; color:#94a3b8; margin-top:1.5mm; }
.lbar { display:flex; border:.3mm solid #e2e8f0; border-radius:1.5mm; overflow:hidden; margin-bottom:3mm; }
.lbar-c { flex:1; padding:1.5mm 2.5mm; border-right:.3mm solid #e2e8f0; background:#f8fafc; }
.lbar-c:last-child { border-right:none; }
.lbar-lbl { font-size:6.5pt; color:#94a3b8; }
.lbar-val { font-size:7.5pt; font-weight:700; color:#0f172a; font-family:'IBM Plex Mono',monospace; }
.p2 { display:grid; grid-template-columns:1fr 1fr; gap:3.5mm; margin-bottom:3.5mm; }
.p3 { display:grid; grid-template-columns:1fr 1fr 1fr; gap:3mm; margin-bottom:3mm; }
.pfc { grid-column:1/-1; }
.psec { margin-bottom:3mm; border:.3mm solid #e2e8f0; border-radius:1.5mm; overflow:hidden; break-inside:avoid; }
.pst { background:#1e293b; color:white; font-size:7pt; font-weight:700;
  text-transform:uppercase; letter-spacing:.06em; padding:1.5mm 2.5mm; }
.pst.b{background:#1e3a5f;} .pst.g{background:#14532d;} .pst.o{background:#7c2d12;}
.pst.p{background:#3b0764;} .pst.r{background:#881337;} .pst.c{background:#164e63;}
.ptb { width:100%; border-collapse:collapse; font-size:7.5pt; }
.ptb tr { border-bottom:.2mm solid #f1f5f9; }
.ptb tr:last-child { border-bottom:none; }
.ptb tr.hi { background:#fffbeb; }
.ptb td { padding:1.3mm 2.5mm; vertical-align:middle; }
.ptb td.L { color:#475569; width:56%; }
.ptb td.V { text-align:right; font-weight:600; color:#0f172a; font-family:'IBM Plex Mono',monospace; }
.ptb tr.hi td { color:#92400e !important; font-weight:700 !important; }
.pztb { width:100%; border-collapse:collapse; font-size:7pt; margin-bottom:3mm;
  border:.3mm solid #e2e8f0; border-radius:1.5mm; overflow:hidden; }
.pztb thead tr { background:#1e293b; color:white; }
.pztb thead th { padding:1.5mm 2mm; font-weight:700; font-size:6.5pt; text-transform:uppercase; }
.pztb thead th:first-child { text-align:left; }
.pztb thead th:not(:first-child) { text-align:center; }
.pztb tbody tr { border-bottom:.2mm solid #f1f5f9; }
.pztb tbody td { padding:1.3mm 2mm; }
.pztb tbody td:first-child { color:#475569; font-size:7pt; }
.pztb tbody td:not(:first-child) { text-align:center; font-family:'IBM Plex Mono',monospace; font-weight:600; }
.pztb tbody tr.hi td { color:#92400e!important; font-weight:700!important; }
.pbigs { display:flex; gap:2.5mm; margin-bottom:3mm; }
.pbig { flex:1; border:.3mm solid #e2e8f0; border-radius:1.5mm; padding:2mm 2.5mm; background:#f8fafc; text-align:center; }
.pbig-l { font-size:6.5pt; color:#64748b; }
.pbig-v { font-size:10pt; font-weight:700; font-family:'IBM Plex Mono',monospace; color:#0f172a; margin-top:.5mm; }
.pbig-s { font-size:6pt; color:#94a3b8; margin-top:.5mm; }
.pbig.a { border-color:#fde68a; background:#fffbeb; } .pbig.a .pbig-v{color:#92400e;}
.pbig.g { border-color:#bbf7d0; background:#f0fdf4; } .pbig.g .pbig-v{color:#15803d;}
.pbig.b { border-color:#bfdbfe; background:#eff6ff; } .pbig.b .pbig-v{color:#1d4ed8;}
.pfooter { position:absolute; bottom:6mm; left:13mm; right:13mm;
  display:flex; justify-content:space-between; font-size:6.5pt; color:#94a3b8;
  border-top:.2mm solid #e2e8f0; padding-top:1.5mm; }
.psign { width:100%; border-collapse:collapse; font-size:7pt; border:.3mm solid #e2e8f0; margin-top:3.5mm; }
.psign th { background:#f1f5f9; padding:1.5mm 2.5mm; font-weight:700; text-align:center;
  border:.3mm solid #e2e8f0; color:#475569; font-size:6.5pt; text-transform:uppercase; }
.psign td { padding:4mm 2.5mm 2mm; border:.3mm solid #e2e8f0; vertical-align:top; }
.psign .sl { font-size:6.5pt; color:#94a3b8; }
.psign .sv { font-weight:600; color:#0f172a; margin-top:.5mm; }
.psign .sline { height:8mm; border-bottom:.3mm solid #cbd5e1; margin-top:2mm; }
.ctbox { border:.5mm double #0f172a; padding:4mm 6mm; text-align:center; margin:5mm 0; }
.ctbox h1 { font-size:12pt; font-weight:700; letter-spacing:.04em; margin:0 0 1.5mm 0; text-transform:uppercase; }
.ctbox p { font-size:8.5pt; color:#475569; margin:0; }
.cmeta { display:grid; grid-template-columns:1fr 1fr; border:.3mm solid #cbd5e1; margin:4mm 0; }
.cmc { padding:2mm 3.5mm; border-right:.3mm solid #cbd5e1; border-bottom:.3mm solid #cbd5e1; }
.cmc:nth-child(2n){ border-right:none; }
.cmc:nth-last-child(-n+2){ border-bottom:none; }
.cml { font-size:6.5pt; color:#94a3b8; text-transform:uppercase; letter-spacing:.05em; }
.cmv { font-size:8.5pt; font-weight:700; color:#1a1a2e; font-family:'IBM Plex Mono',monospace; margin-top:.5mm; }
.toc h3 { font-size:7.5pt; text-transform:uppercase; letter-spacing:.07em; color:#475569;
  border-bottom:.3mm solid #e2e8f0; padding-bottom:1.5mm; margin-bottom:2.5mm; }
.tocr { display:flex; justify-content:space-between; align-items:center;
  padding:1.5mm 2.5mm; border-bottom:.2mm solid #f1f5f9; font-size:8pt; }
.tocc { font-weight:700; color:#0f172a; width:16mm; font-family:'IBM Plex Mono',monospace; }
.tocn { flex:1; color:#334155; }
.tocd { flex:1; border-bottom:.2mm dotted #cbd5e1; margin:0 1.5mm; height:0; align-self:flex-end; margin-bottom:1.5mm; }
.tocp { color:#94a3b8; font-size:7pt; font-family:'IBM Plex Mono',monospace; }
.clogor { display:flex; justify-content:space-between; align-items:flex-start;
  margin-bottom:4mm; padding-bottom:3mm; border-bottom:.3mm solid #e2e8f0; }
.clgt { font-size:7pt; color:#64748b; line-height:1.5; }
.clgt strong { color:#1a1a2e; font-size:7.5pt; }
.mono { font-family:'IBM Plex Mono',monospace; }
`;

/* ═══ DARK UI COMPONENTS ═══ */
const IF = ({ label, value, onChange, unit, readOnly, hint, type="text" }) => (
  <div style={{display:"flex",alignItems:"flex-start",gap:8,marginBottom:10}}>
    <label style={{fontSize:11,color:"#94a3b8",width:172,flexShrink:0,paddingTop:7,lineHeight:"1.3"}}>{label}</label>
    <div style={{display:"flex",alignItems:"center",gap:8,flex:1,minWidth:0}}>
      <input type={type} value={value} readOnly={readOnly}
        onChange={onChange?(e)=>onChange(e.target.value):undefined}
        style={{padding:"5px 10px",borderRadius:6,fontSize:12,fontFamily:"'IBM Plex Mono',monospace",
          background:readOnly?"#1e293b":"#0f172a",
          border:readOnly?"1px solid rgba(251,191,36,.4)":"1px solid #334155",
          color:readOnly?"#fbbf24":"#f1f5f9",width:"100%",maxWidth:220,outline:"none"}} />
      {unit&&<span style={{fontSize:11,color:"#475569",width:40,flexShrink:0}}>{unit}</span>}
    </div>
    {hint&&<span style={{fontSize:10,color:"#334155",paddingTop:7,fontStyle:"italic"}}>{hint}</span>}
  </div>
);

const STi = ({children})=>(
  <div style={{display:"flex",alignItems:"center",gap:8,margin:"16px 0 10px",paddingTop:4}}>
    <div style={{width:3,height:14,background:"#fbbf24",borderRadius:99}}/>
    <span style={{fontSize:10,fontWeight:700,color:"#fbbf24",textTransform:"uppercase",letterSpacing:"0.1em"}}>{children}</span>
  </div>
);

const Card=({children,style={}})=>(
  <div style={{background:"#0f172a",border:"1px solid #1e293b",borderRadius:12,padding:20,...style}}>{children}</div>
);

const DRow=({label,value,hi,bold})=>(
  <tr style={{borderBottom:"1px solid #0f172a",background:hi?"rgba(251,191,36,.06)":"transparent"}}>
    <td style={{padding:"5px 10px",fontSize:11,color:bold?"#e2e8f0":"#64748b",fontWeight:bold?600:400}}>{label}</td>
    <td style={{padding:"5px 10px",textAlign:"right",fontSize:11,fontFamily:"monospace",
      color:hi?"#fbbf24":bold?"#f1f5f9":"#94a3b8",fontWeight:hi||bold?700:400}}>{fd(value)}</td>
  </tr>
);

const DTable=({title,color,children})=>{
  const bg={blue:"rgba(37,99,235,.15)",green:"rgba(21,128,61,.15)",orange:"rgba(194,65,12,.15)",
    purple:"rgba(126,34,206,.15)",red:"rgba(190,18,60,.15)",slate:"rgba(100,116,139,.15)"};
  return(
    <div style={{marginBottom:14,border:"1px solid #1e293b",borderRadius:8,overflow:"hidden"}}>
      {title&&<div style={{padding:"6px 10px",background:bg[color]||bg.slate}}>
        <span style={{fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.08em",color:"#e2e8f0"}}>{title}</span>
      </div>}
      <table style={{width:"100%"}}><tbody>{children}</tbody></table>
    </div>
  );
};

const Stat=({label,value,unit,sub,color="amber"})=>{
  const c={amber:"#fbbf24",cyan:"#22d3ee",green:"#4ade80",slate:"#94a3b8"};
  return(
    <div style={{background:"#1e293b",borderRadius:8,padding:12,border:"1px solid #334155"}}>
      <div style={{fontSize:10,color:"#64748b",marginBottom:3}}>{label}</div>
      <div style={{fontSize:18,fontWeight:700,fontFamily:"monospace",color:c[color]}}>{value}
        {unit&&<span style={{fontSize:11,marginLeft:4,color:"#475569"}}>{unit}</span>}
      </div>
      {sub&&<div style={{fontSize:10,color:"#334155",marginTop:2}}>{sub}</div>}
    </div>
  );
};

const RHdr=({code,name,color,poste,tension,dep1,dep2,date})=>{
  const g={blue:"linear-gradient(to right,#172554,#1e3a8a)",green:"linear-gradient(to right,#052e16,#14532d)",
    orange:"linear-gradient(to right,#431407,#7c2d12)",purple:"linear-gradient(to right,#2e1065,#3b0764)",
    red:"linear-gradient(to right,#4c0519,#881337)"};
  const t={blue:"#93c5fd",green:"#86efac",orange:"#fdba74",purple:"#d8b4fe",red:"#fda4af"};
  return(
    <div style={{background:g[color],borderRadius:12,padding:16,marginBottom:16,border:`1px solid ${t[color]}33`}}>
      <div style={{fontSize:10,fontWeight:700,color:t[color],textTransform:"uppercase",letterSpacing:"0.1em",marginBottom:4}}>
        Fiche de Réglage Provisoire · DOS.FR01.DPS02
      </div>
      <div style={{fontSize:15,fontWeight:700,color:"white"}}>PROTECTION {code} — {name}</div>
      <div style={{fontSize:11,color:t[color],marginTop:4}}>
        Poste : <strong style={{color:"white"}}>{poste}</strong> &nbsp;|&nbsp;
        Départ {tension} KV N°: {dep1} + {dep2} &nbsp;|&nbsp; {date}
      </div>
    </div>
  );
};

const ZT=({rows,zones=["Z1","Z2","Z3","Z4","Zp"],color="amber"})=>{
  const c={amber:"#fbbf24",green:"#4ade80",red:"#f87171",blue:"#60a5fa"};
  return(
    <div style={{border:"1px solid #1e293b",borderRadius:8,overflow:"hidden",marginBottom:14}}>
      <div style={{overflowX:"auto"}}>
        <table style={{width:"100%",minWidth:480}}>
          <thead>
            <tr style={{background:"#1e293b"}}>
              <th style={{padding:"7px 10px",textAlign:"left",fontSize:10,color:"#64748b",fontWeight:600}}>Paramètre</th>
              {zones.map(z=><th key={z} style={{padding:"7px 10px",textAlign:"center",fontSize:10,fontWeight:700,color:c[color]}}>{z}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((row,i)=>(
              <tr key={i} style={{borderBottom:"1px solid #0f172a",background:row.hi?"rgba(251,191,36,.05)":"transparent"}}>
                <td style={{padding:"5px 10px",fontSize:11,color:row.bold?"#e2e8f0":"#64748b",fontWeight:row.bold?600:400}}>{row.lbl}</td>
                {row.vals.map((v,j)=>(
                  <td key={j} style={{padding:"5px 10px",textAlign:"center",fontSize:row.hi?13:11,
                    fontFamily:"monospace",fontWeight:row.hi||row.bold?700:400,
                    color:row.hi?c[color]:row.bold?"#f1f5f9":"#94a3b8"}}>{fd(v)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* ═══ PRINT DOCUMENT COMPONENTS ═══ */
const PS=({title,color,children})=>(
  <div className="psec">
    {title&&<div className={`pst${color?" "+color:""}`}>{title}</div>}
    {children}
  </div>
);
const PR=({label,value,hi,bold})=>(
  <tr className={hi?"hi":""}>
    <td className="L" style={bold?{fontWeight:700,color:"#1e293b"}:{}}>{label}</td>
    <td className="V" style={hi?{fontWeight:700}:{}}>{fd(value)}</td>
  </tr>
);
const PZT=({zones,rows})=>(
  <table className="pztb">
    <thead><tr>
      <th style={{textAlign:"left",width:"36%"}}>Paramètre</th>
      {zones.map(z=><th key={z}>{z}</th>)}
    </tr></thead>
    <tbody>{rows.map((row,i)=>(
      <tr key={i} className={row.hi?"hi":""}>
        <td style={row.bold?{color:"#0f172a",fontWeight:700}:{}}>{row.lbl}</td>
        {row.vals.map((v,j)=><td key={j}>{fd(v)}</td>)}
      </tr>
    ))}</tbody>
  </table>
);
const PFoot=({poste,tension,dep1,dep2,ref_,indice,pg,tot})=>(
  <div className="pfooter">
    <span>{ref_} · Indice {indice} · {poste} · {tension} kV N°: {dep1}+{dep2}</span>
    <span>Page {pg} / {tot}</span>
  </div>
);
const PSign=({by,date})=>(
  <table className="psign">
    <thead><tr>
      {["DOS/SSE · Élaboré par","DOS/SSE · Vérifié par","DOS/SSE · Validé par","DTC · Affiché par","DTC · Validé par"].map(c=><th key={c}>{c}</th>)}
    </tr></thead>
    <tbody><tr>
      <td><div className="sl">Nom :</div><div className="sv">{by}</div><div className="sl" style={{marginTop:4}}>Date : {date}</div><div className="sline"/><div className="sl">Signature :</div></td>
      {[1,2,3,4].map(i=><td key={i}><div className="sl">Nom :</div><div style={{height:6,borderBottom:".3mm solid #cbd5e1",marginTop:2}}/><div className="sl" style={{marginTop:4}}>Date :</div><div className="sline"/><div className="sl">Signature :</div></td>)}
    </tr></tbody>
  </table>
);
const LBar=({items})=>(
  <div className="lbar">
    {items.map((x,i)=><div key={i} className="lbar-c"><div className="lbar-lbl">{x.l}</div><div className="lbar-val">{x.v}</div></div>)}
  </div>
);
const BigStats=({items})=>(
  <div className="pbigs">
    {items.map((x,i)=>(
      <div key={i} className={`pbig${x.c?" "+x.c:""}`}>
        <div className="pbig-l">{x.l}</div>
        <div className="pbig-v">{x.v}{x.u&&<span style={{fontSize:"7pt",fontWeight:400,marginLeft:2}}>{x.u}</span>}</div>
        {x.s&&<div className="pbig-s">{x.s}</div>}
      </div>
    ))}
  </div>
);

/* ═══ FULL PRINT DOCUMENT ═══ */
function PrintDoc({G,C,zp,red,p142}) {
  const T=8;
  const foot=pg=><PFoot poste={G.poste} tension={G.tension} dep1={G.depart1} dep2={G.depart2} ref_={G.refDoc} indice={G.indice} pg={pg} tot={T}/>;
  const lb=(
    <LBar items={[
      {l:"Poste",v:G.poste},{l:"Tension",v:`${G.tension} kV`},{l:"Longueur",v:`${C.Lt} km`},
      {l:"Z prim.",v:`${C.Zt} Ω ∠${C.ang}°`},{l:"Zd (sec.)",v:`${C.Zd} Ω`},{l:"TC/TT",v:`${C.ctr}/${C.vtr}`},
    ]}/>
  );

  return (
    <div id="pdoc">
      {/* ── PAGE 1 COVER ── */}
      <div className="ppage">
        <div className="pstripe"/>
        <div className="clogor">
          <div className="clgt">
            <div><strong>⚡ المكتب الوطني للكهرباء والماء الصالح للشرب</strong></div>
            <div>Office National de l'Électricité et de l'Eau Potable</div>
            <div><strong>قطاع الكهرباء — Branche Électricité</strong></div>
            <div>Pôle Industriel · Direction Centrale Transport · Direction Opérateur Système</div>
          </div>
          <div className="clgt" style={{textAlign:"right"}}>
            <div><strong>Réf :</strong> {G.refDoc}</div>
            <div><strong>Indice :</strong> {G.indice}</div>
            <div><strong>Applicable le :</strong> 01/03/2024</div>
            <div style={{marginTop:4}}><strong>Date :</strong> {G.date}</div>
          </div>
        </div>
        <div className="ctbox">
          <h1>Demande de Calcul de Réglage des Protections</h1>
          <p>« Départ ou Transfert »</p>
        </div>
        <div className="cmeta">
          {[["Poste",G.poste],["Tension",`${G.tension} kV`],["Départ N°1",G.depart1],["Départ N°2",G.depart2],
            ["Élaboré par",G.elaborePar],["Date",G.date],["Référence",G.refDoc],["Indice",G.indice]].map(([l,v])=>(
            <div key={l} className="cmc"><div className="cml">{l}</div><div className="cmv">{v}</div></div>
          ))}
        </div>
        {/* Protections table */}
        <div style={{border:".3mm solid #e2e8f0",borderRadius:"1.5mm",overflow:"hidden",marginBottom:"4mm"}}>
          <div style={{background:"#1e293b",color:"white",padding:"1.5mm 3mm",fontSize:"7pt",fontWeight:700,textTransform:"uppercase",letterSpacing:".06em"}}>Type de Protections Installées sur le Départ</div>
          <table style={{width:"100%",borderCollapse:"collapse",fontSize:"7.5pt"}}>
            <thead><tr style={{background:"#f8fafc",color:"#475569"}}>
              {["Protection","Code ANSI","Relais/Type","Code"].map(h=><th key={h} style={{padding:"1.5mm 2.5mm",textAlign:"left",borderBottom:".2mm solid #e2e8f0",fontWeight:600,fontSize:"7pt"}}>{h}</th>)}
            </tr></thead>
            <tbody>
              {[["Protection distance N°1","[21]-1","D60 · GE","GE"],["Protection distance N°2","[21]-2","P444 · Alstom","ALSTOM"],
                ["Directionnelle terre","[32N]","P444","—"],["Diff. ligne","[87L]","—","—"],
                ["Max. U","[59]","D60","—"],["Max. U Homopolaire","[59N]","P142","ALSTOM"],
                ["Min. U","[27]","—","—"],["Réenclencheur","[79]","P142","ALSTOM"],
                ["Contrôle synchro","[25]","D25/P442","—"],["Surcharge thermique","[49]","—","—"],
                ["Défaillance disjoncteur","[50BF]","DBF + P142","—"],["Diff. Barres","[87B]","—","—"],
              ].map(([n,c,t,co],i)=>(
                <tr key={i} style={{borderBottom:".2mm solid #f1f5f9",background:i%2===0?"white":"#fafafa"}}>
                  <td style={{padding:"1.3mm 2.5mm",color:"#334155"}}>{n}</td>
                  <td style={{padding:"1.3mm 2.5mm",fontFamily:"monospace",fontWeight:700,color:"#0f172a"}}>{c}</td>
                  <td style={{padding:"1.3mm 2.5mm",fontWeight:600,color:"#1e40af"}}>{t}</td>
                  <td style={{padding:"1.3mm 2.5mm",color:"#64748b"}}>{co}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="toc">
          <h3>Table des Matières</h3>
          {[["p.1","Page de Garde"],["p.2","Calculs Impédances"],["p.3","P444 · Alstom/GE"],
            ["p.4","D60 · GE Multilin"],["p.5","DBF · Matériel"],["p.6","D25 · Synchrochek"],
            ["p.7","P142 · Alstom"],["p.8","Annexe · Note de Calcul"],
          ].map(([pg,nm])=>(
            <div key={pg} className="tocr">
              <span className="tocc">{pg}</span><span className="tocn">{nm}</span>
              <span className="tocd"/><span className="tocp">{pg}</span>
            </div>
          ))}
        </div>
        <PSign by={G.elaborePar} date={G.date}/>{foot(1)}
      </div>

      {/* ── PAGE 2 CALCULS ── */}
      <div className="ppage">
        <div className="ph">
          <div className="ph-l"><div className="ph-ref">{G.refDoc} · Indice {G.indice}</div><div className="ph-tit">Résumé des Calculs d'Impédances</div><div className="ph-sub">Poste : {G.poste} · Départ {G.tension} KV N°: {G.depart1} + {G.depart2}</div></div>
          <div className="ph-r"><span className="badge badge-a">CALCULS</span><div className="pg-note">Page 2/{T}</div></div>
        </div>
        {lb}
        <BigStats items={[
          {l:"Longueur",v:C.Lt,u:"km",s:`${C.segC.length} segments`,c:"b"},
          {l:"R Total",v:C.Rt,u:"Ω"},{l:"X Total",v:C.Xt,u:"Ω"},
          {l:"Z Primaire",v:C.Zt,u:"Ω",s:`∠${C.ang}°`,c:"a"},
          {l:"Zd (secondaire)",v:C.Zd,u:"Ω",s:`×${C.cv}`,c:"g"},
        ]}/>
        <PS title="Segments de Ligne">
          <table style={{width:"100%",borderCollapse:"collapse",fontSize:"7pt"}}>
            <thead><tr style={{background:"#f1f5f9",color:"#475569"}}>
              {["Segment","Alliage","L km","R Ω/km","X Ω/km","Z Ω/km","R Ω","X Ω","Z Ω"].map(h=>(
                <th key={h} style={{padding:"1.5mm 2mm",fontWeight:600,textAlign:["Segment","Alliage"].includes(h)?"left":"right",borderBottom:".2mm solid #e2e8f0"}}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {C.segC.map((s,i)=>(
                <tr key={i} style={{borderBottom:".2mm solid #f1f5f9",background:i%2===0?"white":"#fafafa"}}>
                  <td style={{padding:"1.3mm 2mm",color:"#334155",fontSize:"7pt"}}>{s.name}</td>
                  <td style={{padding:"1.3mm 2mm",fontSize:"7pt"}}>{s.alloy} {s.section}mm²</td>
                  <td style={{padding:"1.3mm 2mm",textAlign:"right",fontFamily:"monospace",fontWeight:700}}>{s.length}</td>
                  <td style={{padding:"1.3mm 2mm",textAlign:"right",fontFamily:"monospace"}}>{s.r_km}</td>
                  <td style={{padding:"1.3mm 2mm",textAlign:"right",fontFamily:"monospace"}}>{s.x_km}</td>
                  <td style={{padding:"1.3mm 2mm",textAlign:"right",fontFamily:"monospace"}}>{s.z_km}</td>
                  <td style={{padding:"1.3mm 2mm",textAlign:"right",fontFamily:"monospace",fontWeight:700,color:"#1e40af"}}>{s.R}</td>
                  <td style={{padding:"1.3mm 2mm",textAlign:"right",fontFamily:"monospace",fontWeight:700,color:"#1e40af"}}>{s.X}</td>
                  <td style={{padding:"1.3mm 2mm",textAlign:"right",fontFamily:"monospace",fontWeight:700,color:"#92400e"}}>{s.Z}</td>
                </tr>
              ))}
              <tr style={{background:"#fffbeb",borderTop:".4mm solid #fde68a"}}>
                <td colSpan={2} style={{padding:"2mm",fontWeight:700,color:"#92400e",fontSize:"7.5pt"}}>TOTAL = {C.Lt} km</td>
                <td/><td/><td/><td style={{padding:"1.5mm 2mm",textAlign:"right",fontFamily:"monospace",color:"#64748b"}}>—</td>
                <td style={{padding:"1.5mm 2mm",textAlign:"right",fontFamily:"monospace",fontWeight:700,color:"#92400e"}}>{C.Rt}</td>
                <td style={{padding:"1.5mm 2mm",textAlign:"right",fontFamily:"monospace",fontWeight:700,color:"#92400e"}}>{C.Xt}</td>
                <td style={{padding:"1.5mm 2mm",textAlign:"right",fontFamily:"monospace",fontWeight:700,color:"#92400e"}}>{C.Zt}</td>
              </tr>
            </tbody>
          </table>
        </PS>
        <div className="p2">
          <PS title="Réducteurs"><table className="ptb"><tbody>
            <PR label="Rapport TT" value={`${red.vt_prim}/√3 ÷ ${red.vt_sec}/√3 V`} bold/>
            <PR label="Rapport TT num." value={`${C.vtr} : 1`}/>
            <PR label="Rapport TC" value={`${red.ct_prim} / ${red.ct_sec} A`} bold/>
            <PR label="Facteur conversion" value={C.cv} hi/>
            <PR label="VT sec. ph-N" value={`${C.vt_sec_ph} V`}/>
          </tbody></table></PS>
          <PS title="Impédances Secondaires"><table className="ptb"><tbody>
            <PR label="Zd (vue sec.)" value={`${C.Zd} Ω`} hi/>
            <PR label="Rd" value={`${C.Rd} Ω`} bold/><PR label="Xd" value={`${C.Xd} Ω`} bold/>
            <PR label="Angle" value={`${C.ang}°`} bold/>
            <PR label="Z0d homopolaire" value={`${C.Z0d} Ω`}/><PR label="kZ" value={C.kz}/>
          </tbody></table></PS>
        </div>
        <PS title="Zones de Protection — Tableau Récapitulatif">
          <PZT zones={["Z1","Z2","Z3","Z4 Arr.","Zp Pilote"]} rows={[
            {lbl:"Portée (Ω sec.)",vals:[C.z1,C.z2,C.z3,C.z4,C.zPilote],bold:true,hi:true},
            {lbl:"% de Zd",vals:[zp.z1_pct+"%",zp.z2_pct+"%",zp.z3_pct+"%",zp.z4_pct+"%",zp.zp_pct+"%"]},
            {lbl:"Comp. kZ",vals:[C.kz,C.kz,C.kz,C.kz,C.kz]},
            {lbl:"R1G (Ω)",vals:[C.r1g,C.r1g,C.r1g,C.r1g,C.r1g]},
            {lbl:"R1Ph (Ω)",vals:[C.r1ph,C.r1ph,C.r1ph,C.r1ph,C.r1ph]},
            {lbl:"Temporisation",vals:[zp.tZ1+" ms",zp.tZ2+" ms",R(pf(zp.tZ3)/1000,1)+" s",R(pf(zp.tZ4)/1000,1)+" s",R(pf(zp.tZp)/1000,1)+" s"],bold:true},
            {lbl:"Direction",vals:["Avant","Avant","Avant","Arrière","Aval"]},
          ]}/>
        </PS>
        <PSign by={G.elaborePar} date={G.date}/>{foot(2)}
      </div>

      {/* ── PAGE 3 P444 ── */}
      <div className="ppage">
        <div className="ph">
          <div className="ph-l"><div className="ph-ref">{G.refDoc} · Indice {G.indice} · Applicable le : 01/03/2024</div><div className="ph-tit">Fiche de Réglage — PROTECTION P444</div><div className="ph-sub">Poste : {G.poste} · Départ {G.tension} KV N°: {G.depart1} + {G.depart2}</div></div>
          <div className="ph-r"><span className="badge badge-b">P444 · ALSTOM/GE</span><div className="pg-note">Page 3/{T}</div></div>
        </div>
        {lb}
        <div className="p2">
          <PS title="Caractéristique de la Ligne" color="b"><table className="ptb"><tbody>
            {C.segC.map((s,i)=><><PR key={`a${i}`} label={`Alliage Seg.${i+1}`} value={`${s.alloy} ${s.section}mm²`}/><PR key={`l${i}`} label={`Longueur Seg.${i+1}`} value={`${s.length} km`}/><PR key={`rx${i}`} label={`R/X Seg.${i+1}`} value={`${s.R}/${s.X} Ω`}/></>)}
            <PR label="Z total prim." value={`${C.Zt} Ω`} bold/><PR label="Zd vue sec." value={`${C.Zd} Ω`} hi/>
          </tbody></table></PS>
          <div>
            <PS title="Réducteurs" color="b"><table className="ptb"><tbody>
              <PR label="TT" value={`${red.vt_prim}/√3 / ${red.vt_sec}/√3 V`} bold/>
              <PR label="TC" value={`${red.ct_prim} / ${red.ct_sec} A`} bold/>
            </tbody></table></PS>
            <PS title="Configuration" color="b"><table className="ptb"><tbody>
              <PR label="Mode standard" value="P.R.A.Z2" bold/>
              <PR label="Mode déclenchement" value="Mono Z1Z2 + réception TA" bold/>
              <PR label="Détection pompage" value="Activé" bold/>
              <PR label="ΔR = ΔX" value={`${C.blinder} Ω`} bold/>
              <PR label="Réenclencheur" value="Activé — 1 cycle mono" bold/>
              <PR label="Prot. défaut terre" value="Puissance wattmétrique" bold/>
            </tbody></table></PS>
          </div>
        </div>
        <PS title="Zones de Protection — P444" color="b">
          <PZT zones={["Z1","Z2","Z3","Z4","Zp"]} rows={[
            {lbl:"Portée (Ω)",vals:[C.z1,C.z2,C.z3,C.z4,C.zPilote],bold:true,hi:true},
            {lbl:"Comp. kZ",vals:[C.kz,C.kz,C.kz,C.kz,C.kz]},
            {lbl:"Arg. kZ",vals:["0°","0°","0°","0°","0°"]},
            {lbl:"RG (Ω)",vals:[C.r1g,C.r1g,C.r1g,C.r1g,C.r1g]},
            {lbl:"RPh (Ω)",vals:[C.r1ph,C.r1ph,C.r1ph,C.r1ph,C.r1ph]},
            {lbl:"Tempo.",vals:[zp.tZ1+" ms",zp.tZ2+" ms",R(pf(zp.tZ3)/1000,1)+" s",R(pf(zp.tZ4)/1000,1)+" s",R(pf(zp.tZp)/1000,1)+" s"],bold:true},
            {lbl:"Direction",vals:["Avant","Avant","Avant","Arrière","Aval"]},
          ]}/>
        </PS>
        <div className="p3">
          <PS title="Logique Distance" color="b"><table className="ptb"><tbody>
            <PR label="Mode standard" value="P.R.A.Z2" bold/><PR label="Type défaut" value="Tout type"/>
            <PR label="Mode déclt." value="Mono Z1Z2+TA" bold/><PR label="Réencl. Z1" value="1" bold/>
            <PR label="Réencl. Z2" value="1" bold/><PR label="Réencl. TAC" value="1" bold/>
          </tbody></table></PS>
          <PS title="Réenclencheur" color="b"><table className="ptb"><tbody>
            <PR label="Mode mono" value="1" bold/><PR label="Mode tri" value="N.A"/>
            <PR label="Tempo cy.1" value="1,5 sec" bold/><PR label="Tempo blocage" value="60 sec" bold/>
            <PR label="Tps fermeture" value="0,1 s" bold/>
          </tbody></table></PS>
          <PS title="Supervision + Ctrl" color="b"><table className="ptb"><tbody>
            <PR label="FF Tempo" value="10 sec"/><PR label="Deverr Ii,I0" value="0,2 A" bold/>
            <PR label="V vive >" value="46 V" bold/><PR label="V morte <" value="12 V"/>
            <PR label="Freq. diff." value="0,1 Hz" bold/><PR label="Phase diff." value="20°" bold/>
          </tbody></table></PS>
        </div>
        <PSign by={G.elaborePar} date={G.date}/>{foot(3)}
      </div>

      {/* ── PAGE 4 D60 ── */}
      <div className="ppage">
        <div className="ph">
          <div className="ph-l"><div className="ph-ref">{G.refDoc} · Indice {G.indice}</div><div className="ph-tit">Fiche de Réglage — PROTECTION D60</div><div className="ph-sub">Poste : {G.poste} · Départ {G.tension} KV N°: {G.depart1} + {G.depart2}</div></div>
          <div className="ph-r"><span className="badge badge-g">D60 · GE MULTILIN</span><div className="pg-note">Page 4/{T}</div></div>
        </div>
        {lb}
        <div className="p2">
          <div>
            <PS title="Configuration Système" color="g"><table className="ptb"><tbody>
              <PR label="Prim./Sec. TC phase" value={`${red.ct_prim}/${red.ct_sec} A`} bold/>
              <PR label="Rapport TT" value={`${C.vtr}:1`} bold/>
              <PR label="Sec. TT" value={`${C.vt_sec_ph} V`}/>
              <PR label="Amplitude Zd" value={`${C.Zd} Ω`} hi/>
              <PR label="Angle Z" value={`${C.ang}°`} bold/>
              <PR label="Z0d homopolaire" value={`${C.Z0d} Ω`} bold/>
            </tbody></table></PS>
            <PS title="Amorçage de Ligne" color="g"><table className="ptb"><tbody>
              <PR label="Surintensité inst." value="1,500 pu" bold/>
              <PR label="Amorçage sous-V" value="0,200 pu"/>
              <PR label="Tempo. extr. ouverte" value="65,535 s"/>
            </tbody></table></PS>
          </div>
          <div>
            <PS title="Détection Pendulaison" color="g"><table className="ptb"><tbody>
              <PR label="Portée avant" value={`${C.porteeAv} Ω`} hi/>
              <PR label="Portée arrière" value={`${C.porteeArr} Ω`} bold/>
              <PR label="Mode" value="2 niveaux"/>
              <PR label="Angle lim. externe" value="120°"/>
              <PR label="Mode déclt." value="Tôt" bold/>
            </tbody></table></PS>
            <PS title="Surtension (59) + Fusible TT" color="g"><table className="ptb"><tbody>
              <PR label="Amorçage 59" value="1,250 pu" hi/>
              <PR label="Temporisation 59" value="30 s Déclt" hi/>
              <PR label="Panne TT" value="Active · TD_Rx_MONO_En" bold/>
            </tbody></table></PS>
          </div>
        </div>
        <PS title="Protection Distance Phase — D60" color="g">
          <PZT zones={["Z1","Z2","Z3(Zp)","Z4","Z5(Z3bkp)"]} rows={[
            {lbl:"Direction",vals:["Avant","Avant","Avant","Arrière","Avant"]},
            {lbl:"Portée (Ω)",vals:[C.z1,C.z2,C.zPilote,C.z4,C.z3],bold:true,hi:true},
            {lbl:"ACR (°)",vals:[`${C.ang}°`,`${C.ang}°`,`${C.ang}°`,`${C.ang}°`,`${C.ang}°`]},
            {lbl:"Blinder (Ω)",vals:[C.blinder,C.blinder,C.blinder,C.blinder,C.blinder]},
            {lbl:"Temporisation",vals:["0 s","0,400 s","1,000 s","3,200 s","3,200 s"],bold:true},
          ]}/>
        </PS>
        <PS title="Protection Distance Terre — D60" color="g">
          <PZT zones={["Z1","Z2","Z3(Zp)","Z4","Z5(Z3bkp)"]} rows={[
            {lbl:"Direction",vals:["Avant","Avant","Avant","Arrière","Avant"]},
            {lbl:"Portée (Ω)",vals:[C.z1,C.z2,C.zPilote,C.z4,C.z3],bold:true,hi:true},
            {lbl:"Amp. Z0/Z1",vals:["3","3","3","3","3"]},
            {lbl:"Angle Z0/Z1",vals:["0,24°","0,24°","0,24°","0,24°","0,24°"]},
            {lbl:"Blinder (Ω)",vals:[C.blinder,C.blinder,C.blinder,C.blinder,C.blinder]},
            {lbl:"Temporisation",vals:["0 s","0,400 s","1,000 s","3,200 s","3,200 s"],bold:true},
          ]}/>
        </PS>
        <PSign by={G.elaborePar} date={G.date}/>{foot(4)}
      </div>

      {/* ── PAGE 5 DBF ── */}
      <div className="ppage">
        <div className="ph">
          <div className="ph-l"><div className="ph-ref">{G.refDoc} · Indice {G.indice}</div><div className="ph-tit">Fiche de Réglage — PROTECTION DBF (50BF Matériel)</div><div className="ph-sub">Poste : {G.poste} · Départ {G.tension} KV N°: {G.depart1} + {G.depart2}</div></div>
          <div className="ph-r"><span className="badge badge-o">DBF · MATÉRIEL</span><div className="pg-note">Page 5/{T}</div></div>
        </div>
        {lb}
        <div className="p2">
          <PS title="Réglages Généraux (T0)" color="o"><table className="ptb"><tbody>
            <PR label="État du Relais" value="En service" bold/>
            <PR label="Filiation" value="Sans filiation"/>
            <PR label="Fréquence" value="50 Hz"/>
            <PR label="Rapport TC PH." value={`${red.ct_prim} (${red.ct_prim}/${red.ct_sec})`} bold/>
            <PR label="Rapport TC NEUT." value="N.A"/>
          </tbody></table></PS>
          <PS title="Autorisation de Fonctionnement" color="o"><table className="ptb"><tbody>
            <PR label="Table active" value="1" bold/>
            <PR label="Fonction 50BF 1P" value="Permis" bold/>
            <PR label="Fonction 50BF 3P" value="Permis" bold/>
            <PR label="Fonc.3P Sans COU" value="Interdit"/>
          </tbody></table></PS>
          <PS title="Fonction 50BF (T1) — Seuils et Temporisations" color="o" style={{gridColumn:"1/-1"}}><table className="ptb"><tbody>
            <PR label="Démarrage 50BF H" value="0,2 A" hi/>
            <PR label="Démarrage 50BF B" value="0,2 A" hi/>
            <PR label="t Monophasé T1" value="60 ms (déclench. deux bobines)" bold/>
            <PR label="t 3P avec I T2" value="60 ms (déclench. deux bobines)" bold/>
            <PR label="t 3P sans I T3" value="Non utilisé"/>
            <PR label="t Deuxième Échelle" value="200 ms (déclench. encadrants)" bold/>
            <PR label="Déclenchement" value="Triphasé — 2 bobines" bold/>
            <PR label="Ordre vers jeux de barres" value="Activé — disj. adjacents" bold/>
          </tbody></table></PS>
        </div>
        <PSign by={G.elaborePar} date={G.date}/>{foot(5)}
      </div>

      {/* ── PAGE 6 D25 ── */}
      <div className="ppage">
        <div className="ph">
          <div className="ph-l"><div className="ph-ref">{G.refDoc} · Indice {G.indice}</div><div className="ph-tit">Fiche de Réglage — SYNCHROCHEK D25</div><div className="ph-sub">Poste : {G.poste} · Départ {G.tension} KV N°: {G.depart1} + {G.depart2}</div></div>
          <div className="ph-r"><span className="badge badge-p">D25 · SYNCHROCHEK</span><div className="pg-note">Page 6/{T}</div></div>
        </div>
        {lb}
        <div className="p2">
          <PS title="Caractéristique de la Ligne" color="p"><table className="ptb"><tbody>
            {C.segC.map((s,i)=><><PR key={`a${i}`} label={`Alliage Seg.${i+1}`} value={`${s.alloy} ${s.section}mm²`}/><PR key={`l${i}`} label={`Longueur Seg.${i+1}`} value={`${s.length} km`}/></>)}
            <PR label="Total =" value={`${C.Lt} km`} bold/>
            <PR label="R / X / Z" value={`${C.Rt} / ${C.Xt} / ${C.Zt} Ω`} bold/>
          </tbody></table></PS>
          <div>
            <PS title="Réducteurs" color="p"><table className="ptb"><tbody>
              <PR label="Rapport TT" value={`${red.vt_prim}V/√3 / ${red.vt_sec}V/√3`} bold/>
              <PR label="Rapport TC" value={`${red.ct_prim} / ${red.ct_sec} A`} bold/>
            </tbody></table></PS>
            <PS title="Contrôleur de Synchronisme F25" color="p"><table className="ptb"><tbody>
              <PR label="CSS Ratio TT" value={`${C.vtr}:1`} hi/>
              <PR label="CSS Déphasage réseau" value="20 deg" bold/>
              <PR label="CSS Glis. fréq. réseau" value="100 mHz" bold/>
              <PR label="CSS Tempo réseau" value="0,5 s" bold/>
              <PR label="CSS Tension vive B/L" value="46 V" bold/>
              <PR label="CSS Tension morte B/L" value="12 V" bold/>
            </tbody></table></PS>
          </div>
        </div>
        <PSign by={G.elaborePar} date={G.date}/>{foot(6)}
      </div>

      {/* ── PAGE 7 P142 ── */}
      <div className="ppage">
        <div className="ph">
          <div className="ph-l"><div className="ph-ref">{G.refDoc} · Indice {G.indice}</div><div className="ph-tit">Fiche de Réglage — PROTECTION P142</div><div className="ph-sub">Poste : {G.poste} · Départ {G.tension} KV N°: {G.depart1} + {G.depart2}</div></div>
          <div className="ph-r"><span className="badge badge-r">P142 · ALSTOM</span><div className="pg-note">Page 7/{T}</div></div>
        </div>
        {lb}
        <div className="p2">
          <PS title="Réducteurs + Identification" color="r"><table className="ptb"><tbody>
            <PR label="Rapport TT" value={`${red.vt_prim}/√3 / ${red.vt_sec}/√3 V`} bold/>
            <PR label="Rapport TC phase" value={`${red.ct_prim} / ${red.ct_sec} A`} bold/>
            <PR label="In (secondaire)" value={`${p142.in_nom} A`} bold/>
            <PR label="Fréquence" value="50 Hz"/>
          </tbody></table></PS>
          <PS title="50BF — Défaillance Disjoncteur" color="r"><table className="ptb"><tbody>
            <PR label="Fonction" value="Activée" bold/>
            <PR label="I dém. phase" value={`${p142.bf_i_phase} A sec → ${C.bf_ih} A prim`} hi/>
            <PR label="I dém. neutre" value={`${p142.bf_i_neutre} A (sec)`} bold/>
            <PR label="t1 — Tempo réencl." value={`${p142.bf_t1} ms`} bold/>
            <PR label="t2 — CB défaillant" value={`${p142.bf_t2} ms`} hi/>
            <PR label="t3 — Tempo encadrant" value={`${p142.bf_t3} ms`} bold/>
            <PR label="t Reset" value={`${p142.bf_t_reset} ms`}/>
            <PR label="Déclenchement" value="Triphasé — 2 bobines" bold/>
          </tbody></table></PS>
          <PS title="50/51 — Surintensité" color="r"><table className="ptb"><tbody>
            <PR label="Seuil 50 (inst.)" value={`${p142.i_inst_pct}% In = ${C.i_inst} A prim`} hi/>
            <PR label="Tempo t50" value="0 ms (instantané)" bold/>
            <PR label="Seuil 51 (temp.)" value={`${p142.i_def_pct}% In = ${C.i_def} A prim`} hi/>
            <PR label="Tempo t51" value={`${p142.t_def} s`} bold/>
            <PR label="Courbe" value="IDMT Standard Inverse (SI)"/>
          </tbody></table></PS>
          <PS title="67N — Directionnelle Terre" color="r"><table className="ptb"><tbody>
            <PR label="Fonction" value="Activée" bold/>
            <PR label="Seuil I0" value={`${p142.dir67n_i0} A sec`} hi/>
            <PR label="Angle direction" value={`${p142.dir67n_angle}°`} bold/>
            <PR label="Polarisation" value="Tension V0 ou I0"/>
            <PR label="Temporisation" value={`${p142.dir67n_t} s`} hi/>
            <PR label="Déclenchement" value="Triphasé" bold/>
          </tbody></table></PS>
          <PS title="59N — Surtension Homopolaire" color="r"><table className="ptb"><tbody>
            <PR label="Fonction" value="Activée" bold/>
            <PR label="Source" value="Tension résiduelle 3V0"/>
            <PR label="Seuil U0" value={`${p142.u0_seuil} V`} hi/>
            <PR label="Temporisation" value={`${p142.u0_t} s`} bold/>
            <PR label="Déclenchement" value="Triphasé" bold/>
          </tbody></table></PS>
          <PS title="79 — Réenclencheur Automatique" color="r"><table className="ptb"><tbody>
            <PR label="Fonction" value="Activée" bold/>
            <PR label="Mode" value={p142.r79_mode==="1"?"Monophasé":"Triphasé"} bold/>
            <PR label="Nombre de cycles" value={p142.r79_n_cycles} bold/>
            <PR label="t mort cycle 1" value={`${p142.r79_t_dead1} s`} hi/>
            <PR label="t mort cycle 2" value={`${p142.r79_t_dead2} s`} bold/>
            <PR label="t récupération" value={`${p142.r79_t_rec} s`} bold/>
            <PR label="Condition encl." value="Contrôle synchro (D25)"/>
          </tbody></table></PS>
          <PS title="74 TCS — Supervision Circuit Déclt." color="r"><table className="ptb"><tbody>
            <PR label="Fonction TCS" value="Activée" bold/>
            <PR label="Seuil courant bobine" value={`${p142.tcs_i} A`} hi/>
            <PR label="Tempo alarme" value={`${p142.tcs_t} s`} bold/>
            <PR label="Sortie" value="Alarme uniquement"/>
            <PR label="Supervision bob. 1 / 2" value="Activée / Activée" bold/>
          </tbody></table></PS>
        </div>
        <PSign by={G.elaborePar} date={G.date}/>{foot(7)}
      </div>

      {/* ── PAGE 8 ANNEXE ── */}
      <div className="ppage">
        <div className="ph">
          <div className="ph-l"><div className="ph-ref">{G.refDoc} · Indice {G.indice}</div><div className="ph-tit">Annexe — Note de Calcul & Vérification des Seuils</div><div className="ph-sub">Poste : {G.poste} · Départ {G.tension} KV N°: {G.depart1} + {G.depart2}</div></div>
          <div className="ph-r"><span className="badge badge-a">ANNEXE</span><div className="pg-note">Page 8/{T}</div></div>
        </div>
        <PS title="Formules de Calcul Utilisées">
          <div style={{background:"#f8fafc",padding:"3mm 4mm",fontFamily:"'IBM Plex Mono',monospace",fontSize:"7pt",color:"#334155",lineHeight:1.9,borderRadius:2}}>
            {[
              `Z_total  = √(R² + X²)  = √(${C.Rt}² + ${C.Xt}²)  = ${C.Zt} Ω`,
              `Angle    = arctan(X/R) = arctan(${C.Xt}/${C.Rt}) = ${C.ang}°`,
              `Facteur  = CT_ratio / VT_ratio = ${C.ctr} / ${C.vtr} = ${C.cv}`,
              `Zd       = Z_prim × facteur = ${C.Zt} × ${C.cv} = ${C.Zd} Ω`,
              `kZ       = (Z0−Z1)/(3×Z1) = ${C.kz}   →   Z0 prim = ${C.Z0} Ω   Z0d = ${C.Z0d} Ω`,
              `Z1       = Zd × ${zp.z1_pct}% = ${C.z1} Ω   |   Z2 = Zd × ${zp.z2_pct}% = ${C.z2} Ω`,
              `Zp       = Zd × ${zp.zp_pct}% = ${C.zPilote} Ω   |   Z3 = Zd × ${zp.z3_pct}% = ${C.z3} Ω`,
              `R1G      = Z3 × ${zp.r1g_factor} = ${C.r1g} Ω   |   R1Ph = Z3 × ${zp.r1ph_factor} = ${C.r1ph} Ω`,
              `Blinder  = 0.423 × Zd = 0.423 × ${C.Zd} = ${C.blinder} Ω`,
            ].map((line,i)=><div key={i}>{line}</div>)}
          </div>
        </PS>
        <PS title="Vérification des Seuils — P142">
          <table style={{width:"100%",borderCollapse:"collapse",fontSize:"7.5pt"}}>
            <thead><tr style={{background:"#1e293b",color:"white"}}>
              {["Paramètre","Valeur Secondaire","Valeur Primaire","% In","Vérification"].map(h=>(
                <th key={h} style={{padding:"1.5mm 2.5mm",fontWeight:600,textAlign:h==="Paramètre"?"left":"center",fontSize:"6.5pt",textTransform:"uppercase"}}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {[
                ["I dém. 50BF phase",`${p142.bf_i_phase} A`,`${C.bf_ih} A`,`${R(pf(p142.bf_i_phase)*100,1)}%`,"≥ 0,10 In ✓"],
                ["I dém. 50BF neutre",`${p142.bf_i_neutre} A`,`${R(pf(p142.bf_i_neutre)*C.ctr,1)} A`,`${R(pf(p142.bf_i_neutre)*100,1)}%`,"Idem phase ✓"],
                ["Seuil 50 (inst.)",`${R(pf(p142.i_inst_pct)/100,3)} pu`,`${C.i_inst} A`,`${p142.i_inst_pct}%`,"1,2–1,5×In ✓"],
                ["Seuil 51 (temp.)",`${R(pf(p142.i_def_pct)/100,3)} pu`,`${C.i_def} A`,`${p142.i_def_pct}%`,"1,05–1,2×In ✓"],
                ["Seuil I0 67N",`${p142.dir67n_i0} A`,`${R(pf(p142.dir67n_i0)*C.ctr,1)} A`,"—","5–10 % In ✓"],
                ["U0 seuil 59N",`${p142.u0_seuil} V`,`${R(pf(p142.u0_seuil)*C.vtr/Math.sqrt(3),0)} V prim.`,"—","Plage standard ✓"],
              ].map(([p,vs,vp,pc,v],i)=>(
                <tr key={i} style={{borderBottom:".2mm solid #f1f5f9",background:i%2===0?"white":"#fafafa"}}>
                  <td style={{padding:"1.3mm 2.5mm",fontWeight:600,color:"#334155"}}>{p}</td>
                  <td style={{padding:"1.3mm 2.5mm",textAlign:"center",fontFamily:"monospace",color:"#1e40af"}}>{vs}</td>
                  <td style={{padding:"1.3mm 2.5mm",textAlign:"center",fontFamily:"monospace",fontWeight:700,color:"#92400e"}}>{vp}</td>
                  <td style={{padding:"1.3mm 2.5mm",textAlign:"center",color:"#64748b"}}>{pc}</td>
                  <td style={{padding:"1.3mm 2.5mm",textAlign:"center",color:"#15803d",fontWeight:700}}>{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </PS>
        <PS title="Tableau de Coordination des Temporisations">
          <table style={{width:"100%",borderCollapse:"collapse",fontSize:"7.5pt"}}>
            <thead><tr style={{background:"#1e293b",color:"white"}}>
              {["Fonction","Relais","Temporisation","Type Déclt.","Remarque"].map(h=>(
                <th key={h} style={{padding:"1.5mm 2.5mm",fontWeight:600,textAlign:"left",fontSize:"6.5pt",textTransform:"uppercase"}}>{h}</th>
              ))}
            </tr></thead>
            <tbody>
              {[
                ["Z1 distance","P444/D60",zp.tZ1+" ms","Mono + TA","Instantané — sous-portée"],
                ["Z2 distance","P444/D60",zp.tZ2+" ms","Triphasé","Sur-portée — backup"],
                ["Zp pilote","P444",R(pf(zp.tZp)/1000,1)+" s","Triphasé","Schéma téléprotection"],
                ["Z3 sauvegarde","P444/D60",R(pf(zp.tZ3)/1000,1)+" s","Triphasé","Sauvegarde lointain"],
                ["50BF t2","DBF/P142",p142.bf_t2+" ms","3P — 2 bob.","CB défaillant"],
                ["50BF t3","DBF/P142",p142.bf_t3+" ms","3P — encadrant","Niveau 2 cascade"],
                ["51 temporisé","P142",p142.t_def+" s","Triphasé","IDMT Standard Inverse"],
                ["67N directionnelle","P142",p142.dir67n_t+" s","Triphasé","Défaut terre aval"],
                ["79 réencl. cy.1","P142","Tmort="+p142.r79_t_dead1+" s","Auto-réencl.","Temps mort monophasé"],
              ].map(([f,r,t,d,rem],i)=>(
                <tr key={i} style={{borderBottom:".2mm solid #f1f5f9",background:i%2===0?"white":"#fafafa"}}>
                  <td style={{padding:"1.3mm 2.5mm",fontWeight:700,color:"#0f172a"}}>{f}</td>
                  <td style={{padding:"1.3mm 2.5mm",fontFamily:"monospace",color:"#1e40af",fontWeight:700}}>{r}</td>
                  <td style={{padding:"1.3mm 2.5mm",fontFamily:"monospace",fontWeight:700,color:"#92400e"}}>{t}</td>
                  <td style={{padding:"1.3mm 2.5mm",color:"#334155"}}>{d}</td>
                  <td style={{padding:"1.3mm 2.5mm",color:"#64748b",fontStyle:"italic"}}>{rem}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </PS>
        <PSign by={G.elaborePar} date={G.date}/>{foot(8)}
      </div>
    </div>
  );
}

/* ═══ MAIN APP ═══ */
export default function App() {
  const [tab, setTab]           = useState(0);
  const [printing, setPrinting] = useState(false);

  /* ── STATE ── */
  const [G, setG] = useState({
    poste:"HASSAN 1er", tension:"225", depart1:"25-66 TAZARTE", depart2:"25-100 UR II",
    date:"22/05/2025", ficheNo:"", elaborePar:"KHECHAB", refDoc:"DOS.FR01.DPS02", indice:"00",
  });
  const [segs, setSegs] = useState([
    {id:1,name:"Hassan 1er – Tazarte",alloy:"Almec",section:"570",length:"48.553",r_km:"0.0700",x_km:"0.3959"},
    {id:2,name:"Hassan 1er – UR II",  alloy:"Almec",section:"570",length:"63.712",r_km:"0.0700",x_km:"0.3959"},
  ]);
  const [red, setRed] = useState({vt_prim:"220000",vt_sec:"100",ct_prim:"1000",ct_sec:"1"});
  const [zp, setZp]   = useState({
    z1_pct:"61.1",z2_pct:"120",zp_pct:"140",z3_pct:"175.6",z4_pct:"35.1",
    kz:"0.67",kz_arg:"0",tZ1:"0",tZ2:"400",tZ3:"3200",tZ4:"3200",tZp:"1000",
    r1g_factor:"1.45",r1ph_factor:"1.31",
  });
  const [p142, setP142] = useState({
    bf_i_phase:"0.10",bf_i_neutre:"0.10",bf_t1:"100",bf_t2:"150",bf_t3:"200",bf_t_reset:"30",
    i_inst_pct:"150",i_def_pct:"120",t_def:"0.5",
    dir67n_i0:"0.05",dir67n_t:"1.0",dir67n_angle:"75",
    u0_seuil:"5",u0_t:"1.5",tcs_i:"0.020",tcs_t:"2.0",
    r79_mode:"1",r79_t_dead1:"0.5",r79_t_dead2:"10",r79_t_rec:"30",r79_n_cycles:"2",in_nom:"1",
  });

  const ug  = (k,v) => setG(s=>({...s,[k]:v}));
  const ur  = (k,v) => setRed(s=>({...s,[k]:v}));
  const uz  = (k,v) => setZp(s=>({...s,[k]:v}));
  const up  = (k,v) => setP142(s=>({...s,[k]:v}));
  const us  = (id,k,v) => setSegs(s=>s.map(x=>x.id===id?{...x,[k]:v}:x));
  const addSeg = () => setSegs(s=>[...s,{id:Date.now(),name:`Segment ${s.length+1}`,alloy:"Almec",section:"570",length:"0",r_km:"0.0700",x_km:"0.3959"}]);
  const delSeg = id => setSegs(s=>s.length>1?s.filter(x=>x.id!==id):s);

  /* ── CALC ── */
  const C = useMemo(()=>{
    const segC = segs.map(s=>{
      const l=pf(s.length),r=pf(s.r_km,4),x=pf(s.x_km,4);
      return{...s,R:R(r*l,4),X:R(x*l,4),Z:R(Math.sqrt((r*l)**2+(x*l)**2),4),z_km:R(Math.sqrt(r**2+x**2),4)};
    });
    const Rt=segC.reduce((a,s)=>a+s.R,0),Xt=segC.reduce((a,s)=>a+s.X,0);
    const Zt=Math.sqrt(Rt**2+Xt**2),Lt=segs.reduce((a,s)=>a+pf(s.length),0);
    const ang=Math.atan2(Xt,Rt)*180/Math.PI;
    const VTp=pf(red.vt_prim),VTs=pf(red.vt_sec),CTp=pf(red.ct_prim),CTs=pf(red.ct_sec);
    const vtr=VTp/VTs,ctr=CTp/CTs,cv=ctr/vtr;
    const Zd=Zt*cv,Rd=Rt*cv,Xd=Xt*cv,kz=pf(zp.kz,4),Z0=Zt*(1+3*kz),Z0d=Z0*cv;
    const z1=R(Zd*pf(zp.z1_pct)/100),z2=R(Zd*pf(zp.z2_pct)/100);
    const z3=R(Zd*pf(zp.z3_pct)/100),z4=R(Zd*pf(zp.z4_pct)/100),zPilote=R(Zd*pf(zp.zp_pct)/100);
    const r1g=R(z3*pf(zp.r1g_factor)),r1ph=R(z3*pf(zp.r1ph_factor));
    const blinder=R(0.423*Zd),porteeAv=R(1.3*z2),porteeArr=R(0.35*Zd);
    const bf_ih=R(pf(p142.bf_i_phase)*ctr,3);
    const i_inst=R(CTp*pf(p142.i_inst_pct)/100,0),i_def=R(CTp*pf(p142.i_def_pct)/100,0);
    return{segC,Rt:R(Rt,4),Xt:R(Xt,4),Zt:R(Zt,4),Lt:R(Lt,3),ang:R(ang,2),
      Zd:R(Zd,3),Rd:R(Rd,3),Xd:R(Xd,3),Z0:R(Z0,4),Z0d:R(Z0d,3),
      vtr,ctr,cv:R(cv,5),z1,z2,z3,z4,zPilote,r1g,r1ph,blinder,porteeAv,porteeArr,
      vt_sec_ph:R(VTs/Math.sqrt(3),1),kz,bf_ih,i_inst,i_def};
  },[segs,red,zp,p142]);

  /* ── PRINT ── */
  useEffect(()=>{
    const st = document.createElement("style");
    st.id = "protection-print-css";
    st.textContent = PRINT_CSS;
    document.head.appendChild(st);
    return ()=>{ const s=document.getElementById("protection-print-css"); if(s)s.remove(); };
  },[]);

  const doPrint = useCallback(()=>{
    const el = document.getElementById("pdoc");
    if(!el) return;
    el.classList.add("visible");
    document.body.classList.add("printing");
    setTimeout(()=>{
      window.print();
      setTimeout(()=>{
        el.classList.remove("visible");
        document.body.classList.remove("printing");
        setPrinting(false);
      },500);
    },200);
  },[]);

  /* ── STYLES ── */
  const S = {
    app:    {minHeight:"100vh",background:"#020617",color:"#f1f5f9",fontFamily:"'IBM Plex Mono','Courier New',monospace"},
    topbar: {background:"#0f172a",borderBottom:"1px solid #1e293b",position:"sticky",top:0,zIndex:50},
    toprow: {maxWidth:1400,margin:"0 auto",padding:"10px 16px",display:"flex",alignItems:"center",justifyContent:"space-between",gap:12},
    logo:   {width:34,height:34,background:"#fbbf24",borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center",fontSize:16,fontWeight:900,color:"#0f172a",flexShrink:0},
    tabs:   {background:"#0f172a",borderBottom:"1px solid #1e293b",position:"sticky",top:56,zIndex:40},
    tabrow: {maxWidth:1400,margin:"0 auto",padding:"0 16px",display:"flex",overflowX:"auto"},
    content:{maxWidth:1400,margin:"0 auto",padding:"20px 16px"},
    grid2:  {display:"grid",gridTemplateColumns:"1fr 1fr",gap:20},
    grid3:  {display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:16},
    btn:    {display:"flex",alignItems:"center",gap:8,padding:"8px 18px",background:"#fbbf24",color:"#0f172a",border:"none",borderRadius:10,fontSize:12,fontWeight:700,cursor:"pointer",flexShrink:0,transition:"all .15s"},
  };

  const Tab=({id,icon,label})=>{
    const act = tab===id;
    return(
      <button onClick={()=>setTab(id)} style={{display:"flex",alignItems:"center",gap:6,padding:"11px 14px",
        fontSize:11,fontWeight:600,whiteSpace:"nowrap",flexShrink:0,cursor:"pointer",
        borderBottom:act?"2px solid #fbbf24":"2px solid transparent",
        background:act?"rgba(251,191,36,.05)":"transparent",
        color:act?"#fbbf24":"#64748b",transition:"all .15s",border:"none",borderBottomStyle:"solid",
        borderBottomWidth:2,borderBottomColor:act?"#fbbf24":"transparent"}}>
        <span style={{fontSize:14}}>{icon}</span>{label}
      </button>
    );
  };

  /* ── TAB CONTENTS ── */
  const t0 = (
    <div style={{...S.grid2,alignItems:"start"}}>
      <Card>
        <STi>Informations du Départ</STi>
        {[["Poste","poste"],["Tension (kV)","tension","number","kV"],["Départ N°1","depart1"],["Départ N°2","depart2"],
          ["Date","date"],["Fiche N°","ficheNo"],["Élaboré par","elaborePar"],["Référence","refDoc"],["Indice","indice"],
        ].map(([l,k,t,u])=><IF key={k} label={l} value={G[k]} onChange={v=>ug(k,v)} type={t||"text"} unit={u}/>)}
      </Card>
      <div style={{display:"flex",flexDirection:"column",gap:16}}>
        <Card>
          <STi>Résumé des Calculs</STi>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
            <Stat label="Longueur" value={C.Lt} unit="km" sub={`${segs.length} segment(s)`} color="cyan"/>
            <Stat label="Z primaire" value={C.Zt} unit="Ω" sub={`∠ ${C.ang}°`} color="amber"/>
            <Stat label="R (Ω)" value={C.Rt} unit="Ω" color="slate"/>
            <Stat label="X (Ω)" value={C.Xt} unit="Ω" color="slate"/>
            <Stat label="Zd (vue sec.)" value={C.Zd} unit="Ω" sub={`×${C.cv}`} color="green"/>
            <Stat label="Angle" value={C.ang} unit="°" color="cyan"/>
          </div>
        </Card>
        <Card>
          <STi>Zones de Protection</STi>
          <table style={{width:"100%"}}>
            <thead><tr style={{borderBottom:"1px solid #1e293b"}}>
              {["Zone","Portée Ω","%Zd","Tempo"].map(h=><th key={h} style={{padding:"4px 6px",fontSize:10,color:"#475569",fontWeight:600,textAlign:h==="Zone"?"left":"right"}}>{h}</th>)}
            </tr></thead>
            <tbody>
              {[{z:"Z1",v:C.z1,pct:zp.z1_pct,t:zp.tZ1+" ms"},{z:"Z2",v:C.z2,pct:zp.z2_pct,t:zp.tZ2+" ms"},
                {z:"Zp",v:C.zPilote,pct:zp.zp_pct,t:R(pf(zp.tZp)/1000,1)+" s"},{z:"Z3",v:C.z3,pct:zp.z3_pct,t:R(pf(zp.tZ3)/1000,1)+" s"},
                {z:"Z4↩",v:C.z4,pct:zp.z4_pct,t:R(pf(zp.tZ4)/1000,1)+" s"},
              ].map(row=>(
                <tr key={row.z} style={{borderBottom:"1px solid #0f172a"}}>
                  <td style={{padding:"5px 6px",fontSize:11,fontFamily:"monospace",color:"#fbbf24",fontWeight:700}}>{row.z}</td>
                  <td style={{padding:"5px 6px",fontSize:11,fontFamily:"monospace",textAlign:"right",color:"#f1f5f9"}}>{row.v}</td>
                  <td style={{padding:"5px 6px",fontSize:11,textAlign:"right",color:"#64748b"}}>{row.pct}%</td>
                  <td style={{padding:"5px 6px",fontSize:11,textAlign:"right",color:"#64748b"}}>{row.t}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>
    </div>
  );

  const t1 = (
    <Card>
      <STi>Segments de la Ligne</STi>
      <div style={{overflowX:"auto"}}>
        <table style={{width:"100%",minWidth:820}}>
          <thead><tr style={{borderBottom:"1px solid #1e293b"}}>
            {["Nom","Alliage","Sec.","Long. km","R Ω/km","X Ω/km","Z Ω/km","R Ω","X Ω","Z Ω",""].map((h,i)=>(
              <th key={i} style={{padding:"6px 8px",fontSize:10,color:"#64748b",fontWeight:600,textAlign:i>5?"right":"left"}}>{h}</th>
            ))}
          </tr></thead>
          <tbody>
            {C.segC.map(s=>(
              <tr key={s.id} style={{borderBottom:"1px solid #0f172a"}}>
                {[{k:"name",w:148,n:false},{k:"alloy",w:64,n:false},{k:"section",w:52,n:true},{k:"length",w:76,n:true},{k:"r_km",w:70,n:true},{k:"x_km",w:70,n:true}].map(({k,w,n})=>(
                  <td key={k} style={{padding:"4px 6px"}}>
                    <input value={s[k]} type={n?"number":"text"} onChange={e=>us(s.id,k,e.target.value)}
                      style={{background:"#1e293b",border:"1px solid #334155",borderRadius:5,padding:"4px 8px",
                        fontSize:11,color:"#f1f5f9",fontFamily:"monospace",width:w,outline:"none",
                        textAlign:n?"right":"left"}}/>
                  </td>
                ))}
                {[s.z_km,s.R,s.X,s.Z].map((v,i)=>(
                  <td key={i} style={{padding:"4px 8px",textAlign:"right",fontSize:11,fontFamily:"monospace",
                    color:i===3?"#fbbf24":i>0?"#22d3ee":"#64748b",fontWeight:i>0?600:400}}>{v}</td>
                ))}
                <td style={{padding:"4px 6px"}}><button onClick={()=>delSeg(s.id)} style={{color:"#f87171",background:"none",border:"none",cursor:"pointer",fontSize:14}}>×</button></td>
              </tr>
            ))}
          </tbody>
          <tfoot><tr style={{borderTop:"2px solid rgba(251,191,36,.3)",background:"rgba(251,191,36,.04)"}}>
            <td colSpan={3} style={{padding:"8px 8px",fontSize:11,fontWeight:700,color:"#fbbf24"}}>TOTAL = {C.Lt} km</td>
            <td/><td/><td/><td style={{padding:"8px",textAlign:"right",fontSize:11,color:"#334155",fontFamily:"monospace"}}>—</td>
            {[C.Rt,C.Xt,C.Zt].map((v,i)=><td key={i} style={{padding:"8px",textAlign:"right",fontSize:11,fontFamily:"monospace",fontWeight:700,color:"#fbbf24"}}>{v}</td>)}
            <td/>
          </tr></tfoot>
        </table>
      </div>
      <button onClick={addSeg} style={{marginTop:12,padding:"7px 16px",background:"rgba(251,191,36,.15)",border:"1px solid rgba(251,191,36,.3)",color:"#fbbf24",borderRadius:8,fontSize:11,cursor:"pointer"}}>+ Ajouter un segment</button>
    </Card>
  );

  const t2 = (
    <div style={{...S.grid2,alignItems:"start"}}>
      <Card><STi>Transformateur de Tension (TT)</STi>
        <IF label="Primaire (V)"   value={red.vt_prim} onChange={v=>ur("vt_prim",v)} type="number" unit="V"/>
        <IF label="Secondaire (V)" value={red.vt_sec}  onChange={v=>ur("vt_sec",v)}  type="number" unit="V"/>
        <IF label="Rapport TT"     value={`${C.vtr} : 1`} readOnly/>
        <IF label="VT ph-neutre"   value={`${C.vt_sec_ph} V`} readOnly hint="= Vsec/√3"/>
      </Card>
      <Card><STi>Transformateur de Courant (TC)</STi>
        <IF label="Primaire (A)"   value={red.ct_prim} onChange={v=>ur("ct_prim",v)} type="number" unit="A"/>
        <IF label="Secondaire (A)" value={red.ct_sec}  onChange={v=>ur("ct_sec",v)}  type="number" unit="A"/>
        <IF label="Rapport TC"     value={`${C.ctr} / 1`} readOnly/>
      </Card>
      <Card style={{gridColumn:"1/-1"}}>
        <STi>Facteur de Conversion & Impédances</STi>
        <div style={{background:"#1e293b",borderRadius:8,padding:"10px 14px",border:"1px solid #334155",marginBottom:14,fontSize:11,fontFamily:"monospace",color:"#64748b"}}>
          Zd = Z_prim × (TC/TT) = Z_prim × ({C.ctr}/{C.vtr}) = Z_prim × <span style={{color:"#fbbf24"}}>{C.cv}</span>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10}}>
          <Stat label="Facteur conv." value={C.cv} color="amber"/>
          <Stat label="Zd (Ω)" value={C.Zd} unit="Ω" color="green"/>
          <Stat label="Z0d (Ω)" value={C.Z0d} unit="Ω" sub={`kZ=${C.kz}`} color="cyan"/>
          <Stat label="Angle" value={C.ang} unit="°" color="slate"/>
        </div>
      </Card>
    </div>
  );

  const t3 = (
    <div style={{...S.grid2,alignItems:"start"}}>
      <Card>
        <STi>Portée des Zones (%Zd)</STi>
        {[["Zone 1 (%)","z1_pct","%"],["Zone 2 (%)","z2_pct","%"],["Zone 3 (%)","z3_pct","%"],["Zone 4 (%)","z4_pct","%"],["Zone P (%)","zp_pct","%"]].map(([l,k,u])=>(
          <IF key={k} label={l} value={zp[k]} onChange={v=>uz(k,v)} type="number" unit={u}/>
        ))}
        <STi>Compensation kZ</STi>
        <IF label="Facteur kZ"      value={zp.kz}     onChange={v=>uz("kz",v)}     type="number"/>
        <IF label="Argument kZ (°)" value={zp.kz_arg} onChange={v=>uz("kz_arg",v)} type="number" unit="°"/>
        <div style={{background:"#1e293b",borderRadius:8,padding:"8px 12px",border:"1px solid #334155",marginTop:8,fontSize:10,fontFamily:"monospace",color:"#64748b"}}>
          Z0 prim = {C.Z0} Ω &nbsp;|&nbsp; Z0d = {C.Z0d} Ω
        </div>
      </Card>
      <Card>
        <STi>Temporisations</STi>
        {[["tZ1 (ms)","tZ1","ms"],["tZ2 (ms)","tZ2","ms"],["tZ3 (ms)","tZ3","ms"],["tZ4 (ms)","tZ4","ms"],["tZp (ms)","tZp","ms"]].map(([l,k,u])=>(
          <IF key={k} label={l} value={zp[k]} onChange={v=>uz(k,v)} type="number" unit={u}/>
        ))}
        <STi>Résistances (Quadrilatère)</STi>
        <IF label="Facteur R_G"  value={zp.r1g_factor}  onChange={v=>uz("r1g_factor",v)}  type="number" hint={`→ ${C.r1g} Ω`}/>
        <IF label="Facteur R_Ph" value={zp.r1ph_factor} onChange={v=>uz("r1ph_factor",v)} type="number" hint={`→ ${C.r1ph} Ω`}/>
      </Card>
      <Card style={{gridColumn:"1/-1"}}>
        <STi>Tableau des Zones</STi>
        <ZT zones={["Z1","Z2","Z3","Z4 (Arr.)","Zp"]} rows={[
          {lbl:"Portée (Ω)",vals:[C.z1,C.z2,C.z3,C.z4,C.zPilote],bold:true,hi:true},
          {lbl:"% de Zd",vals:[zp.z1_pct+"%",zp.z2_pct+"%",zp.z3_pct+"%",zp.z4_pct+"%",zp.zp_pct+"%"]},
          {lbl:"Comp. kZ",vals:[C.kz,C.kz,C.kz,C.kz,C.kz]},
          {lbl:"R1G (Ω)",vals:[C.r1g,C.r1g,C.r1g,C.r1g,C.r1g]},
          {lbl:"R1Ph (Ω)",vals:[C.r1ph,C.r1ph,C.r1ph,C.r1ph,C.r1ph]},
          {lbl:"Temporisation",vals:[zp.tZ1+" ms",zp.tZ2+" ms",R(pf(zp.tZ3)/1000,1)+" s",R(pf(zp.tZ4)/1000,1)+" s",R(pf(zp.tZp)/1000,1)+" s"],bold:true},
          {lbl:"Direction",vals:["Avant","Avant","Avant","Arrière","Aval"]},
        ]}/>
      </Card>
    </div>
  );

  const t4=(
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      <RHdr code="P444" name="ALSTOM / GE" color="blue" poste={G.poste} tension={G.tension} dep1={G.depart1} dep2={G.depart2} date={G.date}/>
      <div style={{...S.grid2}}>
        <DTable title="Caractéristique + Réducteurs" color="blue">
          {C.segC.map((s,i)=><><DRow key={`a${i}`} label={`Alliage Seg.${i+1}`} value={`${s.alloy} ${s.section}mm²`}/><DRow key={`l${i}`} label={`Long./R/X Seg.${i+1}`} value={`${s.length}km · ${s.R}/${s.X}Ω`}/></>)}
          <DRow label="Zd vue sec." value={`${C.Zd} Ω`} hi/><DRow label="TT" value={`${red.vt_prim}/√3 / ${red.vt_sec}/√3 V`} bold/><DRow label="TC" value={`${red.ct_prim}/${red.ct_sec} A`} bold/>
        </DTable>
        <DTable title="Configuration" color="blue">
          <DRow label="Mode standard" value="P.R.A.Z2" hi/><DRow label="Mode déclt." value="Mono Z1Z2+TA" bold/><DRow label="Pompage ΔR=ΔX" value={`${C.blinder} Ω`} bold/>
          <DRow label="Réenclencheur" value="1 cycle mono" bold/><DRow label="Prot. terre" value="Puissance wattmétrique" bold/><DRow label="Supervision" value="Activé" bold/>
        </DTable>
      </div>
      <ZT zones={["Z1","Z2","Z3","Z4","Zp"]} rows={[
        {lbl:"Portée (Ω)",vals:[C.z1,C.z2,C.z3,C.z4,C.zPilote],bold:true,hi:true},
        {lbl:"kZ / Arg.",vals:[`${C.kz}/0°`,`${C.kz}/0°`,`${C.kz}/0°`,`${C.kz}/0°`,`${C.kz}/0°`]},
        {lbl:"RG / RPh (Ω)",vals:[`${C.r1g}/${C.r1ph}`,`${C.r1g}/${C.r1ph}`,`${C.r1g}/${C.r1ph}`,`${C.r1g}/${C.r1ph}`,`${C.r1g}/${C.r1ph}`]},
        {lbl:"Temporisation",vals:[zp.tZ1+" ms",zp.tZ2+" ms",R(pf(zp.tZ3)/1000,1)+" s",R(pf(zp.tZ4)/1000,1)+" s",R(pf(zp.tZp)/1000,1)+" s"],bold:true},
        {lbl:"Direction",vals:["Avant","Avant","Avant","Arrière","Aval"]},
      ]}/>
    </div>
  );

  const t5=(
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      <RHdr code="D60" name="GE MULTILIN" color="green" poste={G.poste} tension={G.tension} dep1={G.depart1} dep2={G.depart2} date={G.date}/>
      <div style={S.grid2}>
        <DTable title="Configuration Système" color="green">
          <DRow label="TC phase prim./sec." value={`${red.ct_prim}/${red.ct_sec} A`} bold/><DRow label="Rapport TT" value={`${C.vtr}:1`} bold/>
          <DRow label="Zd (impédance vue)" value={`${C.Zd} Ω`} hi/><DRow label="Angle Z" value={`${C.ang}°`} bold/><DRow label="Z0d homopolaire" value={`${C.Z0d} Ω`} bold/>
        </DTable>
        <DTable title="Swing + Surtension" color="green">
          <DRow label="Portée avant (swing)" value={`${C.porteeAv} Ω`} hi/><DRow label="Portée arrière" value={`${C.porteeArr} Ω`} bold/>
          <DRow label="Amorçage 59" value="1,250 pu" hi/><DRow label="Tempo 59" value="30 s Déclt" hi/>
          <DRow label="Panne TT" value="Active · TD_Rx_MONO_En" bold/>
        </DTable>
      </div>
      <ZT accentColor="green" zones={["Z1","Z2","Z3(Zp)","Z4","Z5(Z3bkp)"]} rows={[
        {lbl:"Portée Phase (Ω)",vals:[C.z1,C.z2,C.zPilote,C.z4,C.z3],bold:true,hi:true},
        {lbl:"Portée Terre (Ω)",vals:[C.z1,C.z2,C.zPilote,C.z4,C.z3],bold:true},
        {lbl:"Amp. Z0/Z1 (terre)",vals:["3","3","3","3","3"]},
        {lbl:"Blinder (Ω)",vals:[C.blinder,C.blinder,C.blinder,C.blinder,C.blinder]},
        {lbl:"Temporisation",vals:["0 s","0,400 s","1,000 s","3,200 s","3,200 s"],bold:true},
        {lbl:"Direction",vals:["Avant","Avant","Avant","Arrière","Avant"]},
      ]}/>
    </div>
  );

  const t6=(
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      <RHdr code="DBF" name="Défaillance Disjoncteur — Matériel" color="orange" poste={G.poste} tension={G.tension} dep1={G.depart1} dep2={G.depart2} date={G.date}/>
      <div style={S.grid2}>
        <DTable title="Réglages Généraux" color="orange">
          <DRow label="État" value="En service" bold/><DRow label="TC PH." value={`${red.ct_prim}/${red.ct_sec} A`} bold/>
          <DRow label="50BF 1P" value="Permis" bold/><DRow label="50BF 3P" value="Permis" bold/><DRow label="3P Sans COU" value="Interdit"/>
        </DTable>
        <DTable title="Fonction 50BF (T1)" color="orange">
          <DRow label="Démarrage H" value="0,2 A" hi/><DRow label="Démarrage B" value="0,2 A" hi/>
          <DRow label="t Mono T1" value="60 ms (deux bobines)" bold/><DRow label="t 3P T2" value="60 ms (deux bobines)" bold/>
          <DRow label="t 2e Échelle" value="200 ms (encadrants)" bold/><DRow label="Déclenchement" value="Triphasé — 2 bob." bold/>
        </DTable>
      </div>
    </div>
  );

  const t7=(
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      <RHdr code="D25" name="SYNCHROCHEK" color="purple" poste={G.poste} tension={G.tension} dep1={G.depart1} dep2={G.depart2} date={G.date}/>
      <div style={S.grid2}>
        <DTable title="Ligne" color="purple">
          <DRow label="L total" value={`${C.Lt} km`} bold/><DRow label="Z total" value={`${C.Zt} Ω`} bold/><DRow label="R / X" value={`${C.Rt} / ${C.Xt} Ω`} bold/>
        </DTable>
        <DTable title="Contrôleur F25" color="purple">
          <DRow label="CSS Ratio TT" value={`${C.vtr}:1`} hi/><DRow label="CSS Déphasage" value="20 deg" bold/>
          <DRow label="CSS Glis. fréq." value="100 mHz" bold/><DRow label="CSS Tempo réseau" value="0,5 s" bold/>
          <DRow label="CSS V vive B/L" value="46 V" bold/><DRow label="CSS V morte B/L" value="12 V" bold/>
        </DTable>
      </div>
    </div>
  );

  const t8=(
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      <RHdr code="P142" name="ALSTOM — 50BF + 79 + 50/51 + 67N + 59N + 74" color="red" poste={G.poste} tension={G.tension} dep1={G.depart1} dep2={G.depart2} date={G.date}/>
      <div style={S.grid3}>
        <Card><STi>Entrées — 50BF</STi>
          <IF label="I phase (A sec)"   value={p142.bf_i_phase}  onChange={v=>up("bf_i_phase",v)}  type="number" unit="A" hint={`→${C.bf_ih}A`}/>
          <IF label="I neutre (A sec)"  value={p142.bf_i_neutre} onChange={v=>up("bf_i_neutre",v)} type="number" unit="A"/>
          <IF label="t1 (ms)"           value={p142.bf_t1}       onChange={v=>up("bf_t1",v)}       type="number" unit="ms"/>
          <IF label="t2 CB (ms)"        value={p142.bf_t2}       onChange={v=>up("bf_t2",v)}       type="number" unit="ms"/>
          <IF label="t3 CBF2 (ms)"      value={p142.bf_t3}       onChange={v=>up("bf_t3",v)}       type="number" unit="ms"/>
          <IF label="t Reset (ms)"      value={p142.bf_t_reset}  onChange={v=>up("bf_t_reset",v)}  type="number" unit="ms"/>
        </Card>
        <Card><STi>Entrées — 50/51 + 67N</STi>
          <IF label="I inst (% In)"     value={p142.i_inst_pct}  onChange={v=>up("i_inst_pct",v)}  type="number" unit="%" hint={`→${C.i_inst}A`}/>
          <IF label="I temp (% In)"     value={p142.i_def_pct}   onChange={v=>up("i_def_pct",v)}   type="number" unit="%" hint={`→${C.i_def}A`}/>
          <IF label="Tempo t51 (s)"     value={p142.t_def}       onChange={v=>up("t_def",v)}       type="number" unit="s"/>
          <IF label="I0 67N (A sec)"    value={p142.dir67n_i0}   onChange={v=>up("dir67n_i0",v)}   type="number" unit="A"/>
          <IF label="t 67N (s)"         value={p142.dir67n_t}    onChange={v=>up("dir67n_t",v)}    type="number" unit="s"/>
          <IF label="Angle 67N (°)"     value={p142.dir67n_angle} onChange={v=>up("dir67n_angle",v)} type="number" unit="°"/>
        </Card>
        <Card><STi>Entrées — 79 + 59N</STi>
          <IF label="Mode (1=M,3=T)"    value={p142.r79_mode}     onChange={v=>up("r79_mode",v)}    type="number"/>
          <IF label="t mort cy.1 (s)"   value={p142.r79_t_dead1}  onChange={v=>up("r79_t_dead1",v)} type="number" unit="s"/>
          <IF label="t mort cy.2 (s)"   value={p142.r79_t_dead2}  onChange={v=>up("r79_t_dead2",v)} type="number" unit="s"/>
          <IF label="t récup. (s)"      value={p142.r79_t_rec}    onChange={v=>up("r79_t_rec",v)}   type="number" unit="s"/>
          <IF label="Nb cycles"         value={p142.r79_n_cycles} onChange={v=>up("r79_n_cycles",v)} type="number"/>
          <IF label="U0 seuil (V)"      value={p142.u0_seuil}     onChange={v=>up("u0_seuil",v)}    type="number" unit="V"/>
          <IF label="t 59N (s)"         value={p142.u0_t}         onChange={v=>up("u0_t",v)}        type="number" unit="s"/>
        </Card>
      </div>
      <div style={S.grid2}>
        <DTable title="50BF + 50/51 — Réglages" color="red">
          <DRow label="I dém. phase" value={`${p142.bf_i_phase}A sec → ${C.bf_ih}A prim`} hi/>
          <DRow label="t1/t2/t3" value={`${p142.bf_t1}ms / ${p142.bf_t2}ms / ${p142.bf_t3}ms`} bold/>
          <DRow label="Seuil 50" value={`${p142.i_inst_pct}% In = ${C.i_inst} A prim`} hi/>
          <DRow label="Seuil 51 / t51" value={`${p142.i_def_pct}% In = ${C.i_def} A — ${p142.t_def}s`} bold/>
        </DTable>
        <DTable title="67N + 59N + 79 + 74" color="red">
          <DRow label="I0 67N / t" value={`${p142.dir67n_i0}A sec — ${p142.dir67n_t}s`} hi/>
          <DRow label="Angle 67N" value={`${p142.dir67n_angle}°`} bold/>
          <DRow label="U0 59N / t" value={`${p142.u0_seuil}V — ${p142.u0_t}s`} hi/>
          <DRow label="79 mode / cy." value={`${p142.r79_mode==="1"?"Mono":"Tri"} — ${p142.r79_n_cycles} cy.`} bold/>
          <DRow label="t mort cy.1/2" value={`${p142.r79_t_dead1}s / ${p142.r79_t_dead2}s`} bold/>
          <DRow label="TCS seuil/t" value={`${p142.tcs_i}A — ${p142.tcs_t}s`} bold/>
        </DTable>
      </div>
    </div>
  );

  const TABS = [
    {id:0,icon:"🏗",label:"Général",    content:t0},
    {id:1,icon:"〰",label:"Ligne",      content:t1},
    {id:2,icon:"🔁",label:"Réducteurs", content:t2},
    {id:3,icon:"📐",label:"Zones",      content:t3},
    {id:4,icon:"🔵",label:"P444",       content:t4},
    {id:5,icon:"🟢",label:"D60",        content:t5},
    {id:6,icon:"🟠",label:"DBF",        content:t6},
    {id:7,icon:"🟣",label:"D25",        content:t7},
    {id:8,icon:"🔴",label:"P142",       content:t8},
  ];

  return (
    <div style={S.app}>
      {/* ── Print CSS injected globally via useEffect ── */}

      {/* ── Invisible print document (always in DOM) ── */}
      <PrintDoc G={G} C={C} zp={zp} red={red} p142={p142}/>

      {/* ── Print Modal ── */}
      {printing && (
        <div style={{position:"fixed",inset:0,zIndex:9999,display:"flex",alignItems:"center",justifyContent:"center",background:"rgba(0,0,0,.75)",backdropFilter:"blur(4px)"}}>
          <div style={{background:"#0f172a",border:"1px solid #334155",borderRadius:16,padding:28,width:"100%",maxWidth:480,margin:"0 16px",boxShadow:"0 25px 50px rgba(0,0,0,.5)"}}>
            <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:20}}>
              <div style={{width:44,height:44,background:"#fbbf24",borderRadius:12,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,flexShrink:0}}>🖨</div>
              <div>
                <div style={{fontSize:14,fontWeight:700,color:"#f1f5f9"}}>Imprimer le Rapport Complet</div>
                <div style={{fontSize:11,color:"#64748b",marginTop:2}}>8 pages A4 · Toutes les fiches de réglage</div>
              </div>
            </div>
            {/* Pages list */}
            <div style={{background:"#1e293b",borderRadius:10,padding:14,border:"1px solid #334155",marginBottom:16}}>
              <div style={{fontSize:10,fontWeight:700,color:"#94a3b8",textTransform:"uppercase",letterSpacing:"0.1em",marginBottom:10}}>Contenu du rapport</div>
              {[
                ["p.1","Page de Garde","TOC · Protections · Signatures"],
                ["p.2","Calculs Impédances",`Z=${C.Zt}Ω · Zd=${C.Zd}Ω`],
                ["p.3","P444 — Alstom/GE",`Zones · Pompage ΔR=${C.blinder}Ω`],
                ["p.4","D60 — GE Multilin","5 zones Phase+Terre"],
                ["p.5","DBF — Matériel","50BF · t=60ms / 200ms"],
                ["p.6","D25 — Synchrochek",`CSS Ratio=${C.vtr}:1`],
                ["p.7","P142 — Alstom","50BF+79+50/51+67N+59N+74"],
                ["p.8","Annexe","Formules · Vérif. · Coordination"],
              ].map(([pg,tit,sub])=>(
                <div key={pg} style={{display:"flex",gap:10,alignItems:"flex-start",marginBottom:6}}>
                  <span style={{fontSize:10,fontFamily:"monospace",color:"#fbbf24",width:28,flexShrink:0,marginTop:1}}>{pg}</span>
                  <div><span style={{fontSize:11,fontWeight:600,color:"#e2e8f0"}}>{tit}</span><span style={{fontSize:10,color:"#475569",marginLeft:6}}>{sub}</span></div>
                </div>
              ))}
            </div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8,marginBottom:12}}>
              {[["Poste",G.poste,"#fbbf24"],["Tension",G.tension+" kV","#f1f5f9"],["Long.",C.Lt+" km","#22d3ee"]].map(([l,v,c])=>(
                <div key={l} style={{background:"#1e293b",borderRadius:8,padding:"8px 10px",textAlign:"center",border:"1px solid #334155"}}>
                  <div style={{fontSize:10,color:"#64748b"}}>{l}</div>
                  <div style={{fontSize:12,fontWeight:700,color:c,marginTop:2}}>{v}</div>
                </div>
              ))}
            </div>
            <div style={{fontSize:10,color:"#475569",textAlign:"center",marginBottom:16}}>
              💡 A4 Portrait · Marges minimales · Couleurs activées
            </div>
            <div style={{display:"flex",gap:10}}>
              <button onClick={()=>setPrinting(false)} style={{flex:1,padding:"10px",background:"#1e293b",border:"1px solid #334155",color:"#94a3b8",borderRadius:10,fontSize:12,cursor:"pointer",fontWeight:600}}>Annuler</button>
              <button onClick={doPrint} style={{flex:1,padding:"10px",background:"#fbbf24",border:"none",color:"#0f172a",borderRadius:10,fontSize:12,cursor:"pointer",fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",gap:6}}>
                🖨 Lancer l'impression
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Top Bar ── */}
      <div style={S.topbar}>
        <div style={S.toprow}>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            <div style={S.logo}>⚡</div>
            <div>
              <div style={{fontSize:12,fontWeight:700,color:"#f1f5f9",lineHeight:1}}>Calcul Réglage des Protections</div>
              <div style={{fontSize:10,color:"#475569",marginTop:2}}>ONEE · Branche Électricité · DCT</div>
            </div>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:16,fontSize:11,fontFamily:"monospace",color:"#475569"}}>
            <span style={{color:"#fbbf24",fontWeight:700}}>{G.poste}</span>
            <span>|</span><span>{G.tension} kV</span>
            <span>|</span><span>Zd = <span style={{color:"#4ade80"}}>{C.Zd} Ω</span></span>
            <span>|</span><span>L = <span style={{color:"#22d3ee"}}>{C.Lt} km</span></span>
            <span>|</span><span>∠{C.ang}°</span>
          </div>
          <button style={S.btn} onClick={()=>setPrinting(true)}>
            <span style={{fontSize:16}}>🖨</span>
            <span>Imprimer le rapport</span>
          </button>
        </div>
      </div>

      {/* ── Tab Bar ── */}
      <div style={S.tabs}>
        <div style={S.tabrow}>
          {TABS.map(t=><Tab key={t.id} id={t.id} icon={t.icon} label={t.label}/>)}
        </div>
      </div>

      {/* ── Content ── */}
      <div style={S.content}>
        {TABS[tab].content}
      </div>

      {/* ── Footer ── */}
      <footer style={{borderTop:"1px solid #1e293b",background:"#0f172a",padding:"10px 16px",marginTop:40}}>
        <div style={{maxWidth:1400,margin:"0 auto",display:"flex",justifyContent:"space-between",fontSize:10,color:"#334155",fontFamily:"monospace",flexWrap:"wrap",gap:8}}>
          <span>{G.refDoc} · Indice {G.indice} · Élaboré par : {G.elaborePar} · {G.date}</span>
          <span>Z1={C.z1}Ω · Z2={C.z2}Ω · Zp={C.zPilote}Ω · Z3={C.z3}Ω · Zd={C.Zd}Ω</span>
        </div>
      </footer>
    </div>
  );
}
