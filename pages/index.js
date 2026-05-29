import { useState, useRef, useEffect } from "react";

const TypingIndicator = () => (
  <div style={{ display: "flex", gap: 5, alignItems: "center", padding: "12px 16px" }}>
    {[0, 1, 2].map((i) => (
      <div key={i} style={{
        width: 7, height: 7, borderRadius: "50%", background: "#c8a96e",
        animation: "bounce 1.2s ease-in-out infinite",
        animationDelay: `${i * 0.2}s`,
      }} />
    ))}
  </div>
);

export default function TaxConsultant() {
  const [materials, setMaterials] = useState([]);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState("chat");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const addMaterial = () => {
    if (!newTitle.trim() || !newContent.trim()) return;
    if (editingId !== null) {
      setMaterials((prev) => prev.map((m) => m.id === editingId ? { ...m, title: newTitle, content: newContent } : m));
      setEditingId(null);
    } else {
      setMaterials((prev) => [...prev, {
        id: Date.now(), title: newTitle.trim(), content: newContent.trim(),
        addedAt: new Date().toLocaleString("zh-CN"),
      }]);
    }
    setNewTitle(""); setNewContent(""); setView("kb");
  };

  const deleteMaterial = (id) => setMaterials((prev) => prev.filter((m) => m.id !== id));
  const editMaterial = (m) => { setEditingId(m.id); setNewTitle(m.title); setNewContent(m.content); setView("add"); };

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    if (materials.length === 0) {
      setMessages((prev) => [...prev, { role: "assistant", content: "⚠️ 请先在「知识库」中添加税法材料，我才能基于材料为您解答。", ts: new Date() }]);
      setInput(""); return;
    }
    const userMsg = { role: "user", content: input.trim(), ts: new Date() };
    const history = [...messages, userMsg];
    setMessages(history); setInput(""); setLoading(true);
    try {
      const apiMessages = history.map((m) => ({ role: m.role, content: m.content }));
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages, materials }),
      });
      const data = await res.json();
      setMessages((prev) => [...prev, { role: "assistant", content: data.text || "抱歉，请重试。", ts: new Date() }]);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", content: "⚠️ 网络错误，请稍后重试。", ts: new Date() }]);
    } finally { setLoading(false); }
  };

  const formatContent = (text) => text.split("\n").map((line, i) => {
    if (line.startsWith("## ")) return <div key={i} style={{ fontSize: 14, fontWeight: 700, color: "#c8a96e", marginTop: 12, marginBottom: 4 }}>{line.slice(3)}</div>;
    if (line.startsWith("### ")) return <div key={i} style={{ fontSize: 13, fontWeight: 700, color: "#e8d5a3", marginTop: 8, marginBottom: 2 }}>{line.slice(4)}</div>;
    if (line.trim() === "") return <div key={i} style={{ height: 6 }} />;
    const parts = line.split(/(【材料\d+】|⚠️[^。！\n]*)/g);
    return (
      <div key={i} style={{ marginBottom: 2, color: "#d4c5a0", lineHeight: 1.75, fontSize: 13 }}>
        {parts.map((p, j) => {
          if (/^【材料\d+】$/.test(p)) return <span key={j} style={{ background: "rgba(200,169,110,0.2)", color: "#c8a96e", borderRadius: 3, padding: "1px 5px", fontSize: 11 }}>{p}</span>;
          if (p.startsWith("⚠️")) return <span key={j} style={{ color: "#e8965a", fontWeight: 600 }}>{p}</span>;
          return <span key={j}>{p}</span>;
        })}
      </div>
    );
  });

  const S = {
    app: { display: "flex", flexDirection: "column", height: "100dvh", background: "#0f0d0b", color: "#d4c5a0", fontFamily: "system-ui,-apple-system,'PingFang SC','Microsoft YaHei',sans-serif", maxWidth: 480, margin: "0 auto" },
    topbar: { padding: "12px 16px", borderBottom: "1px solid #2a2418", background: "#0d0b09", display: "flex", alignItems: "center", gap: 10, flexShrink: 0 },
    logo: { width: 30, height: 30, borderRadius: 8, background: "linear-gradient(135deg,#c8a96e,#8a6a30)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 },
    nav: { display: "flex", borderTop: "1px solid #2a2418", background: "#0d0b09", flexShrink: 0 },
    navBtn: (active) => ({ flex: 1, padding: "10px 0", fontSize: 12, border: "none", background: "none", cursor: "pointer", color: active ? "#c8a96e" : "#5a4a30", borderTop: active ? "2px solid #c8a96e" : "2px solid transparent", transition: "all 0.2s" }),
    content: { flex: 1, overflowY: "auto", padding: 16 },
    inputArea: { flexShrink: 0, padding: "10px 12px 16px", borderTop: "1px solid #2a2418", background: "#0d0b09", display: "flex", gap: 8, alignItems: "flex-end" },
    textarea: { flex: 1, background: "#1a160f", border: "1px solid #2a2418", borderRadius: 10, padding: "9px 12px", fontSize: 14, color: "#d4c5a0", resize: "none", fontFamily: "inherit", lineHeight: 1.5, maxHeight: 90, overflowY: "auto" },
    sendBtn: (active) => ({ width: 38, height: 38, borderRadius: 10, border: "none", background: active ? "#8a6a30" : "#2a2010", color: "#e8d5a3", fontSize: 18, cursor: active ? "pointer" : "not-allowed", flexShrink: 0, transition: "background 0.2s" }),
    card: { background: "#1a160f", border: "1px solid #2a2418", borderRadius: 10, padding: "12px 14px", marginBottom: 10 },
    label: { fontSize: 11, color: "#7a6a50", display: "block", marginBottom: 4 },
    textInput: { width: "100%", background: "#1a160f", border: "1px solid #2a2418", borderRadius: 6, padding: "9px 10px", fontSize: 13, color: "#e8d5a3", fontFamily: "inherit" },
    bigBtn: (enabled) => ({ width: "100%", padding: "11px 0", borderRadius: 8, border: "1px solid #3a2a10", background: enabled ? "rgba(200,169,110,0.15)" : "transparent", color: enabled ? "#c8a96e" : "#3a2a10", fontSize: 13, cursor: enabled ? "pointer" : "not-allowed", marginTop: 12 }),
  };

  return (
    <div style={S.app}>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-thumb { background: #3a3020; border-radius: 2px; }
        textarea:focus, input:focus { outline: none; }
        @keyframes bounce { 0%,80%,100%{transform:translateY(0)} 40%{transform:translateY(-5px)} }
        @keyframes fadeUp { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:.4} }
      `}</style>

      <div style={S.topbar}>
        <div style={S.logo}>⚖</div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#e8d5a3" }}>税务顾问助手</div>
          <div style={{ fontSize: 10, color: "#5a4a30" }}>
            {materials.length > 0
              ? <span><span style={{ display:"inline-block", width:6, height:6, borderRadius:"50%", background:"#4caf50", marginRight:4, animation:"pulse 2s infinite", verticalAlign:"middle" }} />{materials.length} 份材料已加载</span>
              : "请先添加知识库材料"}
          </div>
        </div>
        {messages.length > 0 && view === "chat" && (
          <button onClick={() => setMessages([])} style={{ marginLeft:"auto", fontSize:11, color:"#5a4a30", padding:"4px 10px", border:"1px solid #2a2418", borderRadius:6, background:"none", cursor:"pointer" }}>清空</button>
        )}
      </div>

      <div style={S.content}>

        {view === "chat" && (
          <div>
            {messages.length === 0 && (
              <div style={{ textAlign:"center", marginTop:40, animation:"fadeUp 0.4s ease" }}>
                <div style={{ fontSize:44, marginBottom:12 }}>⚖️</div>
                <div style={{ fontSize:16, fontWeight:700, color:"#c8a96e", marginBottom:8 }}>税务顾问助手</div>
                <div style={{ fontSize:12, color:"#5a4a30", lineHeight:2 }}>
                  {materials.length === 0 ? "请先前往「知识库」添加税法材料" : "知识库已就绪，请直接提问"}
                </div>
                {materials.length > 0 && (
                  <div style={{ marginTop:20, display:"flex", flexDirection:"column", gap:8 }}>
                    {["增值税税率适用如何判断？","企业所得税汇算清缴时间？","个人所得税专项附加扣除有哪些？"].map((q) => (
                      <button key={q} onClick={() => setInput(q)} style={{ fontSize:12, color:"#7a6a50", padding:"8px 14px", border:"1px solid #2a2418", borderRadius:20, background:"#1a160f", cursor:"pointer", textAlign:"left" }}>{q}</button>
                    ))}
                  </div>
                )}
              </div>
            )}
            {messages.map((msg, i) => (
              <div key={i} style={{ display:"flex", flexDirection:msg.role==="user"?"row-reverse":"row", gap:8, marginBottom:16, animation:"fadeUp 0.3s ease" }}>
                <div style={{ width:30, height:30, borderRadius:"50%", flexShrink:0, background:msg.role==="user"?"#2a2010":"linear-gradient(135deg,#c8a96e,#8a6a30)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, marginTop:2 }}>
                  {msg.role==="user"?"👤":"⚖"}
                </div>
                <div style={{ maxWidth:"78%", background:msg.role==="user"?"#1e1a10":"#161210", border:`1px solid ${msg.role==="user"?"#3a2a10":"#2a2010"}`, borderRadius:msg.role==="user"?"14px 4px 14px 14px":"4px 14px 14px 14px", padding:"10px 14px" }}>
                  {msg.role==="user" ? <span style={{ color:"#e8d5a3", fontSize:13, lineHeight:1.6 }}>{msg.content}</span> : formatContent(msg.content)}
                  <div style={{ fontSize:10, color:"#3a2a10", marginTop:5, textAlign:msg.role==="user"?"right":"left" }}>
                    {msg.ts?.toLocaleTimeString("zh-CN",{hour:"2-digit",minute:"2-digit"})}
                  </div>
                </div>
              </div>
            ))}
            {loading && (
              <div style={{ display:"flex", gap:8, marginBottom:16 }}>
                <div style={{ width:30, height:30, borderRadius:"50%", background:"linear-gradient(135deg,#c8a96e,#8a6a30)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:13 }}>⚖</div>
                <div style={{ background:"#161210", border:"1px solid #2a2010", borderRadius:"4px 14px 14px 14px" }}><TypingIndicator /></div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}

        {view === "kb" && (
          <div style={{ animation:"fadeUp 0.2s ease" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
              <span style={{ fontSize:13, color:"#7a6a50" }}>共 {materials.length} 份材料</span>
              <button onClick={() => { setEditingId(null); setNewTitle(""); setNewContent(""); setView("add"); }}
                style={{ fontSize:12, color:"#c8a96e", padding:"5px 12px", border:"1px solid #3a2a10", borderRadius:6, background:"none", cursor:"pointer" }}>＋ 添加</button>
            </div>
            {materials.length === 0 ? (
              <div style={{ textAlign:"center", color:"#3a2a10", marginTop:50 }}>
                <div style={{ fontSize:36, marginBottom:10 }}>📜</div>
                <div style={{ fontSize:13, lineHeight:2 }}>暂无材料<br /><span style={{ fontSize:11 }}>点击右上角「添加」上传税法文件</span></div>
              </div>
            ) : materials.map((m) => (
              <div key={m.id} style={S.card}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:4 }}>
                  <div style={{ fontSize:13, fontWeight:600, color:"#e8d5a3", flex:1, marginRight:8 }}>{m.title}</div>
                  <div style={{ display:"flex", gap:6, flexShrink:0 }}>
                    <button onClick={() => editMaterial(m)} style={{ fontSize:11, color:"#c8a96e", padding:"2px 8px", border:"1px solid #3a2a10", borderRadius:4, background:"none", cursor:"pointer" }}>编辑</button>
                    <button onClick={() => deleteMaterial(m.id)} style={{ fontSize:11, color:"#7a4030", padding:"2px 8px", border:"1px solid #3a1a10", borderRadius:4, background:"none", cursor:"pointer" }}>删除</button>
                  </div>
                </div>
                <div style={{ fontSize:10, color:"#4a3a20", marginBottom:5 }}>{m.addedAt} · {m.content.length} 字</div>
                <div style={{ fontSize:11, color:"#5a4a30", overflow:"hidden", display:"-webkit-box", WebkitLineClamp:2, WebkitBoxOrient:"vertical" }}>{m.content}</div>
              </div>
            ))}
          </div>
        )}

        {view === "add" && (
          <div style={{ animation:"fadeUp 0.2s ease" }}>
            <div style={{ fontSize:14, fontWeight:600, color:"#e8d5a3", marginBottom:16 }}>{editingId?"编辑材料":"添加知识库材料"}</div>
            <div style={{ marginBottom:12 }}>
              <label style={S.label}>材料标题 *</label>
              <input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="例：增值税暂行条例" style={S.textInput} />
            </div>
            <div style={{ marginBottom:4 }}>
              <label style={S.label}>材料内容 * <span style={{ color:"#3a2a10" }}>（粘贴法规原文、操作手册等）</span></label>
              <textarea value={newContent} onChange={(e) => setNewContent(e.target.value)}
                placeholder="粘贴税法条文、税务局通知、操作口径、典型案例..."
                rows={12} style={{ ...S.textInput, resize:"none", lineHeight:1.6 }} />
            </div>
            <button onClick={addMaterial} disabled={!newTitle.trim()||!newContent.trim()} style={S.bigBtn(newTitle.trim()&&newContent.trim())}>
              {editingId?"✓ 保存修改":"＋ 添加到知识库"}
            </button>
            {editingId && (
              <button onClick={() => { setEditingId(null); setNewTitle(""); setNewContent(""); setView("kb"); }}
                style={{ width:"100%", padding:"10px 0", fontSize:12, color:"#5a4a30", background:"none", border:"none", cursor:"pointer", marginTop:8 }}>取消</button>
            )}
          </div>
        )}
      </div>

      {view === "chat" && (
        <>
          <div style={S.inputArea}>
            <textarea value={input} onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();sendMessage();} }}
              placeholder={materials.length===0?"请先在知识库添加材料...":"输入税务问题..."}
              rows={1} style={S.textarea} />
            <button onClick={sendMessage} disabled={!input.trim()||loading} style={S.sendBtn(input.trim()&&!loading)}>↑</button>
          </div>
          <div style={{ padding:"4px 12px 8px", background:"#0d0b09", fontSize:10, color:"#2a1a08", textAlign:"center", flexShrink:0 }}>
            回答仅基于知识库材料 · 不构成正式法律意见 · 重要决策请咨询专业税务师
          </div>
        </>
      )}

      <nav style={S.nav}>
        {[["chat","💬","咨询"],["kb","📁","知识库"],["add","＋","添加材料"]].map(([v,icon,label]) => (
          <button key={v} onClick={() => { if(v==="add"){setEditingId(null);setNewTitle("");setNewContent("");} setView(v); }} style={S.navBtn(view===v)}>
            <div style={{ fontSize:18 }}>{icon}</div>
            <div style={{ fontSize:10, marginTop:1 }}>{label}</div>
          </button>
        ))}
      </nav>
    </div>
  );
}
