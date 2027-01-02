// 正方形の画面（卓の真ん中に置く）のモックの絵。アプリには入っていない。dev/REQUESTS.md「卓の真ん中に置く正方形の画面」を見る
// サイコロの部品（QM〜Die）は mahjong-scorer.jsx から取り出して die.jsx とし、table.jpg と、その真ん中を切り出した felt.jpg を同じ場所に置いて、Babel で変換して開く
import React from "react"; import ReactDOM from "react-dom"; import { Die, DieCube, QM, QR, QMAT, dieTop, DIE_TILT } from "./die.jsx";
const S = 360, C = S / 2, EDGE = 13.5, BAR = 41, GAP = 5, T = 106, MIT = 4.4;      // 外のふち / リーチの帯の幅 / すき間 / 枠ぜんたいの幅 / ななめのすき間
const Q = new URLSearchParams(location.search), ST = Q.get("s") || "play";
// 下の人の形を作って、90度ずつ回す（影はどの枠も画面の下へ落とす）
const rot = ([x, y], k) => { let a = x - C, b = y - C; for (let i = 0; i < k; i++) [a, b] = [b, -a]; return [a + C, b + C]; };
const trap = (d0, d1, k) => { const e = S - EDGE; return [[EDGE + d0 + MIT, e - d0], [EDGE + d1 + MIT, e - d1], [e - d1 - MIT, e - d1], [e - d0 - MIT, e - d0]].map(p => rot(p, k)); };
const round = (P, rs) => P.map((p, i) => { const r = Array.isArray(rs) ? rs[i] : rs, a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length]; const u = (q) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / d, (q[1] - p[1]) / d]; }; const A = u(a), B = u(b), th = Math.acos(A[0] * B[0] + A[1] * B[1]), l = r / Math.tan(th / 2); return [[p[0] + A[0] * l, p[1] + A[1] * l], [p[0] + B[0] * l, p[1] + B[1] * l], r, (A[0] * B[1] - A[1] * B[0]) < 0 ? 1 : 0]; }).map(([a, b, r, w], i) => `${i ? "L" : "M"}${a[0].toFixed(2)} ${a[1].toFixed(2)} A${r} ${r} 0 0 ${w} ${b[0].toFixed(2)} ${b[1].toFixed(2)}`).join(" ") + "Z";
const LOOK = {
  plate: { f: ["#3a4a67", "#273450", "#1b2438"], line: "#50658d", low: "#101828", hi: .2 },
  bar: { f: ["#4a5f88", "#33456a", "#26344f"], line: "#6b84b4", low: "#141e31", hi: .32 },
  oya: { f: ["#40506e", "#2a3754", "#1d273c"], line: "#f0b93f", low: "#8a601a", hi: .24 },
  oyabar: { f: ["#4a5f88", "#33456a", "#26344f"], line: "#f0b93f", low: "#8a601a", hi: .32 },
  stick: { f: ["#fffdf6", "#f4eddc", "#dccfb2"], line: "#ff5a48", low: "#8d1a12", hi: .9 },
  yama: { f: ["#ffe08a", "#f2b93f", "#cf8d1c"], line: "#fff0bd", low: "#7d5312", hi: .6 },
};
const Shape = ({ P, r, look, id, glow }) => { const L = LOOK[look], d = round(P, r), ys = P.map(p => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys); return <g>
  <defs><linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={y0} y2={y1}><stop offset="0" stopColor={L.f[0]} /><stop offset=".5" stopColor={L.f[1]} /><stop offset="1" stopColor={L.f[2]} /></linearGradient>
    <linearGradient id={id + "h"} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={y0} y2={y0 + 12}><stop offset="0" stopColor="#fff" stopOpacity={L.hi} /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient><clipPath id={id + "c"}><path d={d} /></clipPath></defs>
  {glow && <path d={d} fill={glow} stroke={glow} strokeWidth="9" filter="url(#glow)" />}
  <path d={d} transform="translate(0 5)" fill="#000" opacity=".6" filter="url(#sh)" />
  <path d={d} transform="translate(0 2.8)" fill={L.low} stroke={L.low} strokeWidth="1" />
  <path d={d} fill={`url(#${id})`} />
  <g clipPath={`url(#${id}c)`}><path d={d} fill="none" stroke={`url(#${id}h)`} strokeWidth="5" /></g>
  <path d={d} fill="none" stroke={L.line} strokeWidth="1.3" /></g>; };
const P4 = [["東", "Aさん", 31200], ["南", "Bさん", ST === "riichi" ? 23800 : 24800], ["西", "Cさん", 17600], ["北", "Dさん", 26400]];
const rank = (i) => 1 + P4.filter(p => p[2] > P4[i][2]).length;
const txt = { position: "absolute", left: 0, right: 0, textAlign: "center", whiteSpace: "nowrap" };
const Side = ({ i, bar }) => { const [w, name, pt] = P4[i], oya = i === 0, on = ST === "riichi" && i === 1, yama = ST === "dice" && i === 0; return (
  <div style={{ position: "absolute", inset: 0, transform: `rotate(${-90 * i}deg)` }}>
    <div style={{ ...txt, bottom: EDGE, height: BAR, lineHeight: BAR + "px", fontSize: 21, fontWeight: 900, letterSpacing: on ? 0 : "0.16em", textIndent: on ? 0 : "0.16em", color: on ? "#c3211a" : yama ? "#2b1a02" : "#f2f6ff", textShadow: on || yama ? "none" : "0 1.5px 2px rgba(0,0,0,.6)" }}>{on ? <span style={{ display: "inline-flex", alignItems: "center", gap: 17 }}><span>リーチ</span><i style={{ width: 19, height: 19, borderRadius: "50%", background: "radial-gradient(circle at 40% 34%, #ff6a58, #c81e16 70%)", boxShadow: "inset 0 -1px 2px rgba(0,0,0,.35)" }} /><span>リーチ</span></span> : yama ? "この山から取る" : "リーチ"}</div>
    {!bar && <><div style={{ ...txt, bottom: EDGE + BAR + GAP + 5.5, height: 32, display: "flex", justifyContent: "center", alignItems: "center", gap: 7 }}>
      <span style={{ width: 25, height: 25, borderRadius: 7, display: "grid", placeItems: "center", fontSize: 17, fontWeight: 900, lineHeight: 1, color: oya ? "#241700" : "#eaf1ff", background: oya ? "linear-gradient(180deg,#ffdf86,#dc9c22)" : "linear-gradient(180deg,#4b5f86,#2b3a58)", border: `1px solid ${oya ? "#ffe6a3" : "#6b83b1"}`, boxShadow: `0 1.5px 0 ${oya ? "#8a601a" : "#111a2b"}` }}>{w}</span>
      <span style={{ fontSize: 35, fontWeight: 900, letterSpacing: "-0.035em", lineHeight: 1, color: "#fff", textShadow: "0 2px 3px rgba(0,0,0,.55)", fontVariantNumeric: "tabular-nums" }}>{pt.toLocaleString()}</span></div>
    <div style={{ ...txt, bottom: EDGE + T - 20.5, height: 17, lineHeight: "17px", fontSize: 14.5, fontWeight: 800, color: "#eef3fb" }}><span style={{ fontSize: 12, color: rank(i) === 1 ? "#ffcb4d" : "#a9b9d6", marginRight: 5 }}>{rank(i)}位</span>{name}</div></>}
  </div>); };
const inset = EDGE + T + GAP + 1;
const App = () => <div style={{ position: "relative", width: S, height: S, overflow: "hidden", borderRadius: 9, background: "#071b12 url(table.jpg) center/100% 100%", fontFamily: "Inter, 'Noto Sans CJK JP', sans-serif" }}>
  <div style={{ position: "absolute", inset: 9.3, borderRadius: 5, background: "url(felt.jpg) center/100% 100%", boxShadow: "inset 0 3px 9px rgba(0,0,0,.75), inset 0 0 16px rgba(0,0,0,.45)" }} />
  <svg width={S} height={S} viewBox={`0 0 ${S} ${S}`} style={{ position: "absolute", inset: 0 }}><defs><filter id="sh" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3.2" /></filter><filter id="glow" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="6" /></filter></defs>
    {(ST === "dice" ? [2, 1, 3] : [2, 1, 3, 0]).map(i => { const on = ST === "riichi" && i === 1, yama = ST === "dice" && i === 0; return <g key={i}><Shape P={trap(BAR + GAP, T, i)} r={[6, 8, 8, 6]} look={i === 0 ? "oya" : "plate"} id={"p" + i} /><Shape P={trap(0, BAR, i)} r={[5.5, 7, 7, 5.5]} look={on ? "stick" : yama ? "yama" : i === 0 ? "oyabar" : "bar"} id={"b" + i} glow={on ? "rgba(255,70,50,.75)" : yama ? "rgba(255,205,80,.8)" : ""} /></g>; })}</svg>
  {(ST === "dice" ? [1, 2, 3] : [0, 1, 2, 3]).map(i => <Side key={i} i={i} />)}
  {ST !== "dice" ? <div style={{ position: "absolute", inset, borderRadius: 15, background: "radial-gradient(circle at 50% 42%, #0f4a30, #07301f 62%, #052417)", boxShadow: "inset 0 4px 10px rgba(0,0,0,.8), inset 0 0 0 1px rgba(0,0,0,.55), 0 1px 0 rgba(255,255,255,.16)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <div style={{ fontSize: 14, fontWeight: 900, color: "#fff", lineHeight: 1, textShadow: "0 1px 2px rgba(0,0,0,.7)" }}>南1局 <span style={{ fontSize: 11.5, color: "#c4d8cc", marginLeft: 2 }}>0本場</span></div>
      <div style={{ display: "flex", gap: 9, margin: "14px 0 15px" }}>{(ST === "riichi" ? [4, 5] : [1, 1]).map((v, k) => <Die key={k} value={v} size={37} />)}</div>
      {ST === "riichi" ? <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11.5, fontWeight: 800, color: "#fff", lineHeight: 1 }}><i style={{ position: "relative", width: 38, height: 6, borderRadius: 2, background: "linear-gradient(180deg,#fffdf5,#d9cfb8)", boxShadow: "0 1px 2px rgba(0,0,0,.7)" }}><b style={{ position: "absolute", left: 17, top: 1, width: 4, height: 4, borderRadius: 2, background: "#d5281d" }} /></i>1本</div>
        : <div style={{ fontSize: 13, fontWeight: 900, color: "#ffd257", lineHeight: 1, whiteSpace: "nowrap" }}>サイコロを振る</div>}
    </div>
    : <><div style={{ position: "absolute", inset: 0, background: "rgba(3,8,8,.6)" }} />
      <div style={{ position: "absolute", left: 62, top: 58, width: 236, height: 236, borderRadius: "50%", background: "radial-gradient(circle at 50% 38%, rgba(255,255,255,.10), rgba(0,0,0,.18) 75%), url(felt.jpg) center/150%", boxShadow: "inset 0 7px 20px rgba(0,0,0,.85), inset 0 0 40px rgba(0,0,0,.5), 0 0 0 4px #5b2f16, 0 0 0 5.5px #a9693a, 0 9px 24px 5px rgba(0,0,0,.75)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 97, display: "flex", justifyContent: "center", gap: 19 }}>{[[4, -9], [5, 7]].map(([v, z], k) => <div key={k} style={{ position: "relative", width: 71, height: 71, perspective: 71 * 7 }}><i style={{ position: "absolute", left: -10, top: 14, width: 94, height: 85, background: "radial-gradient(closest-side, rgba(0,0,0,.8) 42%, rgba(0,0,0,.3) 75%, rgba(0,0,0,0))" }} /><DieCube size={71} mat={QMAT(QM(DIE_TILT, QM(QR(0, 0, 1, z), dieTop(v))))} /></div>)}</div>
      <div style={{ ...txt, top: 204, fontSize: 60, fontWeight: 900, lineHeight: 1, color: "#ffd45c", textShadow: "0 3px 0 #7a4d08, 0 6px 12px rgba(0,0,0,.7)" }}>9</div>
      <svg width={S} height={S} viewBox={`0 0 ${S} ${S}`} style={{ position: "absolute", inset: 0 }}><Shape P={trap(0, BAR, 0)} r={[5.5, 7, 7, 5.5]} look="yama" id="by" glow="rgba(255,205,80,.8)" /></svg><Side i={0} bar /></>}
  {ST === "menu" && <Menu />}
</div>;
const btn = (x = {}) => ({ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, height: 36, padding: "0 13px", borderRadius: 10, fontSize: 14, fontWeight: 800, color: "#eef3fb", whiteSpace: "nowrap", background: "linear-gradient(180deg,#465a80,#2a3957)", border: "1px solid #6078a6", boxShadow: "0 2.5px 0 #121b2d, 0 5px 9px rgba(0,0,0,.45), inset 0 1px 0 rgba(255,255,255,.16)", ...x });
const Row = ({ label, sub, children }) => <div style={{ display: "flex", alignItems: "center", height: 51, borderTop: "1px solid rgba(120,145,190,.25)" }}><div style={{ flex: 1 }}><div style={{ fontSize: 15.5, fontWeight: 800, lineHeight: 1.2 }}>{label}</div>{sub}</div>{children}</div>;
const Menu = () => <><div style={{ position: "absolute", inset: 0, background: "rgba(3,7,9,.72)" }} />
  <div style={{ position: "absolute", left: 22, right: 22, top: 20, bottom: 20, borderRadius: 18, padding: "12px 16px 14px", display: "flex", flexDirection: "column", color: "#eef3fb", background: "linear-gradient(180deg,#222d43,#151d2d)", border: "1px solid #50658d", boxShadow: "0 4px 0 #0d1422, 0 14px 34px rgba(0,0,0,.7), inset 0 1px 0 rgba(255,255,255,.16)" }}>
    <div style={{ fontSize: 19, fontWeight: 900, lineHeight: "28px", marginBottom: 7, textAlign: "center" }}>設定</div>
    <Row label="画面の向き"><div style={btn()}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"><path d="M20 12a8 8 0 1 1-2.6-5.9" /><path d="M20 3v5h-5" /></svg>90度回す</div></Row>
    <Row label="音"><div style={{ width: 58, height: 32, borderRadius: 16, background: "linear-gradient(180deg,#2b62cf,#4f8dfa)", border: "1px solid #7fb0ff", boxShadow: "inset 0 2px 4px rgba(0,0,0,.35)", position: "relative" }}><i style={{ position: "absolute", right: 2, top: 2, width: 26, height: 26, borderRadius: 13, background: "linear-gradient(180deg,#fff,#dfe7f5)", boxShadow: "0 2px 4px rgba(0,0,0,.5)" }} /></div></Row>
    <Row label="点数の表示"><div style={{ display: "flex", borderRadius: 10, overflow: "hidden", border: "1px solid #50658d", background: "#101725" }}><div style={{ width: 58, height: 34, display: "grid", placeItems: "center", fontSize: 14, fontWeight: 900, background: "linear-gradient(180deg,#5f9bff,#2b62cf)" }}>点数</div><div style={{ width: 46, height: 34, display: "grid", placeItems: "center", fontSize: 14, fontWeight: 900, color: "#a9b9d6" }}>G</div></div></Row>
    <Row label="メインのスマホ" sub={<div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 3, fontSize: 11.5, fontWeight: 700, color: "#7fe0a5", lineHeight: 1 }}><i style={{ width: 7, height: 7, borderRadius: 4, background: "#3ddc84", boxShadow: "0 0 6px #3ddc84" }} />つながっています</div>}><div style={btn()}>つなぎ直す</div></Row>
    <div style={{ flex: 1 }} />
    <div style={btn({ height: 46, borderRadius: 13, fontSize: 17, fontWeight: 900, color: "#241700", background: "linear-gradient(180deg,#ffdb7c,#dc9c22)", border: "1px solid #ffe6a3", boxShadow: "0 3px 0 #8a601a, 0 7px 12px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,255,255,.55)" })}>とじる</div>
  </div></>;
ReactDOM.render(<App />, document.getElementById("r"));
