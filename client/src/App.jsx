import React, { useCallback, useEffect, useMemo, useState } from 'react';

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const navItems = [
  ['overview','Overview','⌂'], ['browse','Browse items','⌕'], ['report','Report an item','＋'],
  ['my-items','My reports','▤'], ['claims','Claims','◇'], ['notifications','Notifications','♧']
];
const emptyForm = { title:'', description:'', category:'Electronics', type:'lost', location:'', date:new Date().toISOString().slice(0,10) };

async function request(path, { token, ...options } = {}) {
  const headers = { ...(options.body instanceof FormData ? {} : {'Content-Type':'application/json'}), ...(token ? {Authorization:`Bearer ${token}`} : {}), ...(options.headers || {}) };
  const response = await fetch(`${API}${path}`, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`);
  return data;
}
function dateLabel(value) { return value ? new Date(value).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'}) : 'Date not set'; }
function initials(name='User') { return name.split(' ').map(x=>x[0]).slice(0,2).join('').toUpperCase(); }

export default function App() {
  const [token,setToken] = useState(localStorage.getItem('findit_token') || '');
  const [user,setUser] = useState(JSON.parse(localStorage.getItem('findit_user') || 'null'));
  const [page,setPage] = useState('overview');
  const [items,setItems] = useState([]);
  const [myItems,setMyItems] = useState([]);
  const [claims,setClaims] = useState([]);
  const [received,setReceived] = useState([]);
  const [notifications,setNotifications] = useState([]);
  const [stats,setStats] = useState(null);
  const [users,setUsers] = useState([]);
  const [adminClaims,setAdminClaims] = useState([]);
  const [adminTab,setAdminTab] = useState('overview');
  const [search,setSearch] = useState('');
  const [filter,setFilter] = useState('all');
  const [form,setForm] = useState(emptyForm);
  const [photo,setPhoto] = useState(null);
  const [claimText,setClaimText] = useState('');
  const [claimItem,setClaimItem] = useState(null);
  const [matches,setMatches] = useState(null);
  const [loading,setLoading] = useState(false);
  const [notice,setNotice] = useState('');
  const [error,setError] = useState('');
  const [authMode,setAuthMode] = useState('login');
  const [auth,setAuth] = useState({name:'',email:'',password:''});

  const flash = (message, bad=false) => { setNotice(bad ? '' : message); setError(bad ? message : ''); window.setTimeout(()=>{setNotice('');setError('');},4500); };
  const logout = () => { localStorage.removeItem('findit_token'); localStorage.removeItem('findit_user'); setToken(''); setUser(null); setAuthMode('login'); setAuth({name:'',email:'',password:''}); setPage('overview'); };
  const loadData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [all,mine,myClaims,inbox,alerts] = await Promise.all([
        request('/items'), request('/items/my-items',{token}), request('/claims/my-claims',{token}), request('/claims/received',{token}), request('/notifications',{token})
      ]);
      setItems(all.items || []); setMyItems(mine.items || []); setClaims(myClaims.claims || []); setReceived(inbox.claims || []); setNotifications(alerts.notifications || []);
      if (user?.role === 'admin') {
  const admin = await request('/admin/dashboard', { token });
  setStats(admin.statistics);

  const userData = await request('/admin/users', { token });
  setUsers(userData.users || []);

  const claimData = await request('/claims/admin/all', { token });
  setAdminClaims(claimData.claims || []);
      }
    } catch(e) { flash(e.message,true); }
    finally { setLoading(false); }
  },[token,user?.role]);
  useEffect(()=>{loadData();},[loadData]);

  const handleAuth = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      const path = authMode === 'login' ? '/auth/login' : '/auth/register';
      const data = await request(path,{method:'POST',body:JSON.stringify(auth)});
      if (authMode === 'register') { flash('Account created. Please sign in.'); setAuthMode('login'); }
      else { localStorage.setItem('findit_token',data.token); localStorage.setItem('findit_user',JSON.stringify(data.user)); setToken(data.token); setUser(data.user); flash('Welcome to FindIt!'); }
    } catch(e) { flash(e.message,true); }
    finally { setLoading(false); }
  };
  const visibleItems = useMemo(()=>items.filter(item=>{
    const q=search.toLowerCase(); const text=`${item.title} ${item.description} ${item.location} ${item.category}`.toLowerCase();
    return (!q || text.includes(q)) && (filter==='all' || item.type===filter) && item.status==='active';
  }),[items,search,filter]);

  const createReport = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      let image='';
      if (photo) {
        const fd=new FormData(); fd.append('image',photo);
        const uploaded=await request('/upload',{method:'POST',token,body:fd}); image=uploaded.imageUrl || '';
      }
      await request('/items',{method:'POST',token,body:JSON.stringify({...form,image})});
      setForm(emptyForm); setPhoto(null); flash('Your report has been published.'); setPage('my-items'); await loadData();
    } catch(e) { flash(e.message,true); }
    finally { setLoading(false); }
  };
  const submitClaim = async (e) => { e.preventDefault(); if(!claimItem) return; try { await request(`/claims/${claimItem._id}`,{method:'POST',token,body:JSON.stringify({message:claimText})}); flash('Claim request sent to the item owner.'); setClaimItem(null); setClaimText(''); await loadData(); } catch(e) { flash(e.message,true); } };
  const updateClaim = async (id,status) => { try { await request(`/claims/${id}/status`,{method:'PUT',token,body:JSON.stringify({status})}); flash(`Claim ${status}.`); await loadData(); } catch(e) { flash(e.message,true); } };
  const showMatches = async (item) => { try { const data=await request(`/items/${item._id}/matches`,{token}); setMatches({title:item.title,...data}); } catch(e) { flash(e.message,true); } };
  const markRead = async (id) => { try { await request(`/notifications/${id}/read`,{method:'PUT',token}); await loadData(); } catch(e) { flash(e.message,true); } };
  const markAllRead = async () => { try { await request('/notifications/read-all',{method:'PUT',token}); await loadData(); } catch(e) { flash(e.message,true); } };
  const removeItem = async (id) => { if(!window.confirm('Delete this report?')) return; try { await request(`/items/${id}`,{method:'DELETE',token}); flash('Report deleted.'); await loadData(); } catch(e) { flash(e.message,true); } };

  if (!token || !user) return <AuthScreen mode={authMode} setMode={setAuthMode} auth={auth} setAuth={setAuth} submit={handleAuth} loading={loading} error={error} notice={notice}/>;
  const unread=notifications.filter(n=>!n.isRead).length;
  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark">F</span><span>find<span className="brand-accent">it</span><small>LOST & FOUND COMMUNITY</small></span></div>
      <div className="side-label">WORKSPACE</div>
      <nav>{navItems.map(([id,label,icon])=><button key={id} className={`nav-link ${page===id?'active':''}`} onClick={()=>setPage(id)}><span className="nav-icon">{icon}</span>{label}{id==='notifications'&&unread>0&&<b className="nav-count">{unread}</b>}</button>)}
        {user.role==='admin'&&<button className={`nav-link ${page==='admin'?'active':''}`} onClick={()=>setPage('admin')}><span className="nav-icon">▦</span>Admin console</button>}
      </nav>
      <div className="sidebar-bottom"><div className="help-card"><span className="help-spark">✦</span><strong>Every item has a story.</strong><p>Let's help it find its way home.</p><button onClick={()=>setPage('report')}>Create a report <span>↗</span></button></div><div className="profile-mini"><div className="avatar">{initials(user.name)}</div><div className="profile-copy"><strong>{user.name}</strong><small>{user.role==='admin'?'Administrator':'Community member'}</small></div><button title="Sign out" className="logout" onClick={logout}>↪</button></div></div>
    </aside>
    <main className="main-area"><header className="topbar"><div className="crumb">Workspace <span>/</span> <b>{pageTitle(page)}</b></div><div className="top-actions"><span className="live-dot">●</span><span className="online-label">Community active</span><button className="icon-button" onClick={()=>setPage('notifications')} aria-label="Notifications">♧{unread>0&&<i/>}</button><div className="avatar small">{initials(user.name)}</div></div></header>
      <div className="content-wrap">{notice&&<div className="toast success">✓ {notice}</div>}{error&&<div className="toast danger">! {error}</div>}
        {page==='overview'&&<Overview user={user} items={items} myItems={myItems} claims={claims} unread={unread} setPage={setPage} loading={loading}/>}
        {page==='browse'&&<Browse items={visibleItems} search={search} setSearch={setSearch} filter={filter} setFilter={setFilter} claim={setClaimItem} matches={showMatches}/>}
        {page==='report'&&<Report form={form} setForm={setForm} photo={photo} setPhoto={setPhoto} submit={createReport} loading={loading}/>}
        {page==='my-items'&&<MyItems items={myItems} matches={showMatches} remove={removeItem}/>}
        {page==='claims'&&<Claims claims={claims} received={received} update={updateClaim} user={user}/>}
        {page==='notifications'&&<Notifications items={notifications} markRead={markRead} markAll={markAllRead}/>}
        {page==='admin'&&<Admin stats={stats} items={items} users={users} adminClaims={adminClaims} updateClaim={updateClaim} adminTab={adminTab} setAdminTab={setAdminTab}/>}
      </div>
    </main>
    {claimItem&&<div className="modal-backdrop" onClick={()=>setClaimItem(null)}><form className="modal" onSubmit={submitClaim} onClick={e=>e.stopPropagation()}><button type="button" className="modal-close" onClick={()=>setClaimItem(null)}>×</button><span className="eyebrow">CLAIM REQUEST</span><h2>Is this yours?</h2><p className="muted">Share a few details that can help the finder verify your claim for <b>{claimItem.title}</b>.</p><textarea required rows="5" value={claimText} onChange={e=>setClaimText(e.target.value)} placeholder="Describe a unique detail about this item…"/><button className="primary full" disabled={!claimText.trim()}>Send claim request</button></form></div>}
    {matches&&<div className="modal-backdrop" onClick={()=>setMatches(null)}><div className="modal wide" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setMatches(null)}>×</button><span className="eyebrow">SMART MATCHING</span><h2>Potential matches</h2><p className="muted">Based on category, title keywords and location for “{matches.title}”.</p>{matches.matches?.length?matches.matches.map(m=><div className="match-row" key={m.item._id}><div className="item-thumb">{m.item.image?<img src={m.item.image} alt=""/>:'✦'}</div><div className="match-info"><b>{m.item.title}</b><small>{m.item.location} · {m.item.category}</small><small>{(m.reasons||[]).join(' · ')}</small></div><span className="score">{m.matchScore} pts</span></div>):<div className="empty-state compact"><span>⌕</span><b>No close matches yet</b><p>We'll have more chances as new reports arrive.</p></div>}</div></div>}
  </div>;
}
function pageTitle(p){return ({overview:'Overview',browse:'Browse items',report:'Report an item','my-items':'My reports',claims:'Claims',notifications:'Notifications',admin:'Admin console'})[p]||'Overview';}
function AuthScreen({mode,setMode,auth,setAuth,submit,loading,error,notice}){return <div className="auth-page"><div className="auth-art"><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-copy"><div className="brand light"><span className="brand-mark">F</span><span>find<span className="brand-accent">it</span><small>LOST & FOUND COMMUNITY</small></span></div><div className="art-message"><span className="eyebrow">A LITTLE HELP GOES A LONG WAY</span><h1>Lost something?<br/><em>Found something?</em></h1><p>Small acts of kindness can bring big things back home. Join a community that looks out for one another.</p><div className="art-stats"><div><b>01</b><small>Report an item</small></div><div><b>02</b><small>Find a match</small></div><div><b>03</b><small>Make a return</small></div></div></div><div className="art-footer">✦ &nbsp; A more connected community starts here.</div></div><div className="art-glow"/></div><div className="auth-panel"><div className="auth-box"><div className="mobile-brand brand"><span className="brand-mark">F</span><span>find<span className="brand-accent">it</span></span></div><span className="eyebrow">WELCOME TO FINDIT</span><h2>{mode==='login'?'Welcome back':'Create your account'}</h2><p className="muted">{mode==='login'?'Sign in to continue your community journey.':'Join your community and help reunite lost belongings.'}</p>{error&&<div className="toast danger">{error}</div>}{notice&&<div className="toast success">{notice}</div>}<form onSubmit={submit} className="auth-form">{mode==='register'&&<label>Full name<input required value={auth.name} onChange={e=>setAuth({...auth,name:e.target.value})} placeholder="Your name"/></label>}<label>Email address<input type="email" required value={auth.email} onChange={e=>setAuth({...auth,email:e.target.value})} placeholder="you@example.com"/></label><label>Password<input type="password" required minLength="6" value={auth.password} onChange={e=>setAuth({...auth,password:e.target.value})} placeholder="Enter your password"/></label><button className="primary full" disabled={loading}>{loading?'Please wait…':mode==='login'?'Sign in to FindIt':'Create account'} <span>→</span></button></form><div className="auth-switch">{mode==='login'?"New to FindIt?":"Already have an account?"} <button onClick={()=>setMode(mode==='login'?'register':'login')}>{mode==='login'?'Create an account':'Sign in'}</button></div><div className="auth-privacy">By continuing, you agree to help keep the FindIt community respectful and safe.</div></div></div></div>}
function SectionHead({eyebrow,title,sub,action}){return <div className="section-head"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1>{sub&&<p>{sub}</p>}</div>{action}</div>}
function Overview({user,items,myItems,claims,unread,setPage,loading}){const active=items.filter(x=>x.status==='active');const lost=active.filter(x=>x.type==='lost').length;const found=active.filter(x=>x.type==='found').length;return <><SectionHead eyebrow="YOUR COMMUNITY AT A GLANCE" title={`Good to see you, ${user.name?.split(' ')[0]||'there'}.`} sub="Here's what's happening in your FindIt community today." action={<button className="primary" onClick={()=>setPage('report')}>＋ Report an item</button>}/><div className="welcome-banner"><div><span className="eyebrow">THE POWER OF COMMUNITY</span><h2>One small report can make<br/>someone's day.</h2><p>Every detail brings a lost belonging one step closer to home.</p><button className="banner-link" onClick={()=>setPage('browse')}>Explore community reports <span>↗</span></button></div><div className="banner-illustration"><div className="illustration-circle">⌕</div><span className="float-tag tag-a">✦ Found with care</span><span className="float-tag tag-b">♡ Reunited</span><span className="illustration-star">✧</span></div></div><div className="stats-grid"><Stat label="Active reports" value={active.length} icon="▤" tone="violet" hint="Across the community"/><Stat label="Lost items" value={lost} icon="⌕" tone="orange" hint="Waiting to be found"/><Stat label="Found items" value={found} icon="✦" tone="green" hint="Ready to reunite"/><Stat label="Your reports" value={myItems.length} icon="♧" tone="blue" hint={`${claims.length} claim requests · ${unread} unread`}/></div><div className="section-row"><div><h2>Recently reported</h2><p>Fresh updates from your community.</p></div><button className="text-button" onClick={()=>setPage('browse')}>View all reports →</button></div>{loading?<Loading/>:<ItemGrid items={items.slice(0,3)} empty="No reports yet. Be the first to add one."/>}</>}
function Stat({label,value,icon,tone,hint}){return <div className="stat-card"><div className={`stat-icon ${tone}`}>{icon}</div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-hint">{hint}</div></div>}
function Browse({items,search,setSearch,filter,setFilter,claim,matches}){return <><SectionHead eyebrow="COMMUNITY BOARD" title="Browse reports" sub="Explore lost and found items shared by your community."/><div className="toolbar"><div className="search-box"><span>⌕</span><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by item, details or location…"/></div><div className="filter-pills">{[['all','All items'],['lost','Lost'],['found','Found']].map(([v,l])=><button key={v} className={filter===v?'selected':''} onClick={()=>setFilter(v)}>{l}</button>)}</div></div><ItemGrid items={items} claim={claim} matches={matches} empty="No reports match your search. Try a different keyword or filter."/></>}
function ItemGrid({items,claim,matches,empty}){if(!items.length)return <div className="empty-state"><span>⌕</span><b>Nothing to show just yet</b><p>{empty}</p></div>;return <div className="item-grid">{items.map(item=><ItemCard key={item._id} item={item} claim={claim} matches={matches}/>)}</div>}
function ItemCard({item,claim,matches}){
  const [showImage,setShowImage] = useState(false);

  return (
    <>
      <article className="item-card">
        <div className="item-image">
          {item.image ? (
            <img
              src={item.image}
              alt={item.title}
              onClick={() => setShowImage(true)}
              style={{cursor:'zoom-in'}}
            />
          ) : (
            <div className="image-placeholder">
              <span>?</span>
              <small>FINDIT COMMUNITY</small>
            </div>
          )}
          <span className={`type-badge ${item.type}`}>
            {item.type==='lost'?'? Lost item':'? Found item'}
          </span>
        </div>

        <div className="item-card-body">
          <div className="item-meta">
            <span>{item.category}</span>
            <span>{dateLabel(item.date)}</span>
          </div>
          <h3>{item.title}</h3>
          <p className="item-description">{item.description}</p>
          <div className="item-location">? &nbsp;{item.location}</div>

          <div className="item-card-footer">
            <div className="owner">
              <div className="avatar tiny">{initials(item.user?.name||'Member')}</div>
              <span>{item.user?.name||'Community member'}</span>
            </div>
            {item.type==='found'&&item.status==='active'&&claim&&
              <button className="small-primary" onClick={()=>claim(item)}>Claim</button>}
          </div>

          {matches&&<button className="match-link" onClick={()=>matches(item)}>? Find potential matches</button>}
        </div>
      </article>

      {showImage && (
        <div
          onClick={()=>setShowImage(false)}
          style={{
            position:'fixed',inset:0,background:'rgba(0,0,0,.88)',
            zIndex:99999,display:'flex',alignItems:'center',
            justifyContent:'center',padding:25,cursor:'zoom-out'
          }}
        >
          <button
            onClick={()=>setShowImage(false)}
            style={{
              position:'absolute',top:20,right:25,fontSize:32,
              background:'white',border:0,borderRadius:8,cursor:'pointer'
            }}
          >�</button>
          <img
            src={item.image}
            alt={item.title}
            onClick={e=>e.stopPropagation()}
            style={{maxWidth:'90%',maxHeight:'85vh',objectFit:'contain'}}
          />
        </div>
      )}
    </>
  );
}
function Report({form,setForm,photo,setPhoto,submit,loading}){const set=(k,v)=>setForm(f=>({...f,[k]:v}));return <><SectionHead eyebrow="ADD TO THE COMMUNITY" title="Report an item" sub="The more details you share, the easier it is to make a match."/><form className="report-layout" onSubmit={submit}><div className="form-card"><div className="form-section-title"><span>01</span><div><h3>Item details</h3><p>Tell us what was lost or found.</p></div></div><div className="type-choice"><button type="button" className={form.type==='lost'?'chosen lost-choice':''} onClick={()=>set('type','lost')}><span>⌕</span><b>I lost something</b><small>Help me find my item</small></button><button type="button" className={form.type==='found'?'chosen found-choice':''} onClick={()=>set('type','found')}><span>✦</span><b>I found something</b><small>Help me find its owner</small></button></div><div className="field-grid"><label className="span-2">Item name<input required value={form.title} onChange={e=>set('title',e.target.value)} placeholder="e.g. Black leather wallet"/></label><label>Category<select value={form.category} onChange={e=>set('category',e.target.value)}>{['Electronics','Wallets & Bags','Keys','Documents','Clothing','Jewellery','Books','Accessories','Other'].map(x=><option key={x}>{x}</option>)}</select></label><label>Date {form.type==='lost'?'lost':'found'}<input type="date" required value={form.date} onChange={e=>set('date',e.target.value)}/></label><label className="span-2">Location<input required value={form.location} onChange={e=>set('location',e.target.value)} placeholder="Where was it last seen / found?"/></label><label className="span-2">Description<textarea required rows="5" value={form.description} onChange={e=>set('description',e.target.value)} placeholder="Color, brand, distinguishing details, nearby landmark…"/></label></div><div className="form-section-title second"><span>02</span><div><h3>Add a photo <small>OPTIONAL</small></h3><p>A clear photo can help someone recognise the item.</p></div></div><label className="upload-zone"><input type="file" accept="image/*" onChange={e=>setPhoto(e.target.files?.[0]||null)}/><span className="upload-icon">↑</span><b>{photo?photo.name:'Click to upload an image'}</b><small>PNG, JPG or WEBP · Max 5 MB</small></label><button className="primary submit-report" disabled={loading}>{loading?'Publishing…':'Publish report'} <span>→</span></button></div><aside className="report-tip"><span className="tip-icon">✧</span><h3>A helpful report makes a difference.</h3><p>Try to include details that make your item unique. This helps our smart matching system find similar reports.</p><div className="tip-list"><span>✓ &nbsp; Be specific about colour and brand</span><span>✓ &nbsp; Add a useful location or landmark</span><span>✓ &nbsp; Include a date if you remember it</span></div><div className="tip-note">Your contact details stay private. Claims are sent securely through FindIt.</div></aside></form></>}
function MyItems({items,matches,remove}){return <><SectionHead eyebrow="YOUR ACTIVITY" title="My reports" sub="Manage the items you've shared with the community."/><ItemGrid items={items} matches={matches} empty="You haven't published any reports yet."/>{items.length>0&&<div className="manage-list">{items.map(i=><div className="manage-row" key={i._id}><div><b>{i.title}</b><small>{i.type} · {i.status} · {dateLabel(i.createdAt)}</small></div><button className="danger-button" onClick={()=>remove(i._id)}>Delete</button></div>)}</div>}</>}
function Claims({claims,received,update,user}){const [tab,setTab]=useState('received');return <><SectionHead eyebrow="REUNITE WITH CARE" title="Claim requests" sub="Keep track of requests you've sent and claims on your found items."/><div className="filter-pills claim-tabs"><button className={tab==='received'?'selected':''} onClick={()=>setTab('received')}>Received ({received.length})</button><button className={tab==='sent'?'selected':''} onClick={()=>setTab('sent')}>Sent ({claims.length})</button></div>{(tab==='received'?received:claims).length===0?<div className="empty-state"><span>◇</span><b>No claim requests yet</b><p>When someone submits or receives a claim, it'll appear here.</p></div>:<div className="claims-list">{(tab==='received'?received:claims).map(c=><div className="claim-card" key={c._id}><div className="claim-avatar">{initials(tab==='received'?c.claimant?.name:'You')}</div><div className="claim-main"><div className="claim-title"><b>{tab==='received'?`${c.claimant?.name||'A member'} claims an item`:`Your claim for ${c.item?.title||'an item'}`}</b><span className={`status-pill ${c.status}`}>{c.status}</span></div><p>{c.message}</p><small>{c.item?.title||'Item'} · {dateLabel(c.createdAt)}</small></div>{tab==='received'&&c.status==='pending'&&<div className="claim-actions"><button className="approve" onClick={()=>update(c._id,'approved')}>Approve</button><button className="reject" onClick={()=>update(c._id,'rejected')}>Reject</button></div>}</div>)}</div>}</>}
function Notifications({items,markRead,markAll}){return <><SectionHead eyebrow="STAY IN THE LOOP" title="Notifications" sub="Updates about your reports and claim requests." action={items.some(n=>!n.isRead)&&<button className="secondary" onClick={markAll}>Mark all as read</button>}/>{items.length===0?<div className="empty-state"><span>♧</span><b>You're all caught up</b><p>New updates will appear here.</p></div>:<div className="notification-list">{items.map(n=><div key={n._id} className={`notification-row ${n.isRead?'':'unread'}`}><div className="notification-icon">{n.type?.includes('claim')?'◇':'✧'}</div><div className="notification-copy"><b>{n.title}</b><p>{n.message}</p><small>{dateLabel(n.createdAt)}</small></div>{!n.isRead&&<button className="text-button" onClick={()=>markRead(n._id)}>Mark read</button>}</div>)}</div>}</>}
function Admin({stats,items,users,adminClaims,updateClaim,adminTab,setAdminTab}) {
  const [userSearch,setUserSearch] = useState('');
  const [claimSearch,setClaimSearch] = useState('');

  const filteredUsers = users.filter(member =>
    `${member.name || ''} ${member.email || ''} ${member.role || ''}`
      .toLowerCase()
      .includes(userSearch.toLowerCase())
  );

  const filteredAdminClaims = adminClaims.filter(claim =>
    `${claim.claimant?.name || ''} ${claim.claimant?.email || ''} ${claim.item?.title || ''} ${claim.status || ''}`
      .toLowerCase()
      .includes(claimSearch.toLowerCase())
  );

  return (
    <>
      <SectionHead
        eyebrow="ADMINISTRATION"
        title="Admin console"
        sub="Manage your FindIt community."
      />

      <div className="filter-pills claim-tabs">
        <button
          type="button"
          className={adminTab === 'overview' ? 'selected' : ''}
          onClick={() => setAdminTab('overview')}
        >
          Platform overview
        </button>
        <button
          type="button"
          className={adminTab === 'users' ? 'selected' : ''}
          onClick={() => setAdminTab('users')}
        >
          User management ({users.length})
        </button>
        <button
          type="button"
          className={adminTab === 'claims' ? 'selected' : ''}
          onClick={() => setAdminTab('claims')}
        >
          Claims management ({adminClaims.length})
        </button>
      </div>

      {adminTab === 'overview' && (
        <>
          {!stats ? (
            <div className="empty-state">
              <span>▦</span>
              <b>Admin data unavailable</b>
              <p>Make sure you're signed in with an administrator account.</p>
            </div>
          ) : (
            <>
              <div className="stats-grid admin-stats">
                {[
                  ['Total users',stats.totalUsers],
                  ['Total reports',stats.totalItems],
                  ['Lost reports',stats.totalLostItems],
                  ['Found reports',stats.totalFoundItems],
                  ['All claims',stats.totalClaims],
                  ['Pending claims',stats.pendingClaims],
                  ['Approved claims',stats.approvedClaims],
                  ['Rejected claims',stats.rejectedClaims]
                ].map(([label,value],i) => (
                  <Stat
                    key={label}
                    label={label}
                    value={value}
                    icon={['♧','▤','⌕','✦','◇','◷','✓','×'][i]}
                    tone={['violet','blue','orange','green'][i%4]}
                    hint="Platform total"
                  />
                ))}
              </div>

              <div className="section-row">
                <div>
                  <h2>Recent reports</h2>
                  <p>Latest community activity.</p>
                </div>
              </div>
              <ItemGrid
                items={items.slice(0,5)}
                empty="No reports have been created."
              />
            </>
          )}
        </>
      )}

      {adminTab === 'users' && (
        <>
          <div className="section-row">
            <div>
              <h2>Registered users</h2>
              <p>Total members: {users.length}</p>
            </div>
          </div>

          <div className="toolbar">
            <div className="search-box">
              <span>⌕</span>
              <input
                type="search"
                value={userSearch}
                onChange={event => setUserSearch(event.target.value)}
                placeholder="Search by name, email or role..."
                aria-label="Search users"
              />
            </div>
          </div>

          <div className="manage-list">
            {filteredUsers.length === 0 ? (
              <div className="empty-state">
                <span>♧</span>
                <b>No users found</b>
                <p>Try another name, email address or role.</p>
              </div>
            ) : (
              filteredUsers.map(member => (
                <div className="manage-row" key={member._id}>
                  <div className="avatar">
                    {initials(member.name || 'User')}
                  </div>
                  <div className="owner">
                    <strong>{member.name || 'Unnamed user'}</strong>
                    <small>{member.email || 'No email available'}</small>
                  </div>
                  <span className={`status-pill ${member.role || ''}`}>
                    {member.role || 'member'}
                  </span>
                  <small>{dateLabel(member.createdAt)}</small>
                </div>
              ))
            )}
          </div>
        </>
      )}

      {adminTab === 'claims' && (
        <>
          <div className="section-row">
            <div>
              <h2>All claim requests</h2>
              <p>Review claims submitted across the FindIt community.</p>
            </div>
          </div>

          <div className="toolbar">
            <div className="search-box">
              <span>⌕</span>
              <input
                type="search"
                value={claimSearch}
                onChange={event => setClaimSearch(event.target.value)}
                placeholder="Search by claimant, email, item or status..."
                aria-label="Search claims"
              />
            </div>
          </div>

          {filteredAdminClaims.length === 0 ? (
            <div className="empty-state">
              <span>◇</span>
              <b>No claims found</b>
              <p>Claim requests from the community will appear here.</p>
            </div>
          ) : (
            <div className="claims-list">
              {filteredAdminClaims.map(claim => (
                <div className="claim-card" key={claim._id}>
                  <div className="claim-avatar">
                    {initials(claim.claimant?.name || 'User')}
                  </div>
                  <div className="claim-main">
                    <div className="claim-title">
                      <b>{claim.claimant?.name || 'Unknown claimant'} claims an item</b>
                      <span className={`status-pill ${claim.status}`}>{claim.status}</span>
                    </div>
                    <p><strong>Item:</strong> {claim.item?.title || 'Item unavailable'}</p>
                    <p>{claim.message}</p>
                    <small>
                      {claim.claimant?.email || 'No email'} · {dateLabel(claim.createdAt)}
                    </small>
                  </div>
                  {claim.status === 'pending' && (
                    <div className="claim-actions">
                      <button className="approve" onClick={() => updateClaim(claim._id,'approved')}>
                        Approve
                      </button>
                      <button className="reject" onClick={() => updateClaim(claim._id,'rejected')}>
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}
function Loading(){return <div className="loading-state">Loading community reports…</div>}



