(() => {
  const cfg = window.FZPC_CONFIG;
  if (!cfg || !window.supabase) return;
  const db = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storage: window.localStorage, storageKey: 'sb-kzovvonqevjassrldhrs-auth-token' } });
  let user = null, device = null, currentProduct = null, isAdmin = false;

  const style = document.createElement('style');
  style.textContent = '.fz-gate{max-width:900px;margin:0 auto 14px;padding:18px;background:#fff;border:1px solid #e2e8f0;border-radius:14px;color:#0f172a}.fz-gate h2,.fz-expiry h3{margin:0 0 8px;color:#0f172a}.fz-gate input,.fz-expiry input{width:100%;padding:13px;background:#fff;border:1px solid #e2e8f0;border-radius:10px;color:#0f172a;font-size:16px;box-sizing:border-box}.fz-gate button,.fz-expiry button{margin-top:12px;padding:13px 16px;border:0;border-radius:10px;background:#2563eb;color:#fff;font-weight:750}.fz-expiry{margin-top:14px;padding:16px;border:1px solid #e2e8f0;border-radius:14px;background:#fff;color:#0f172a}.fz-expiry label{display:block;margin:12px 0 6px;color:#475569;font-size:13px}.fz-note{color:#64748b;font-size:13px;line-height:1.5}.fz-hidden{display:none!important}';
  document.head.appendChild(style);

  const gate = document.createElement('section');
  gate.id = 'fzStaffGate'; gate.className = 'fz-gate';
  gate.innerHTML = '<h2>Register this phone</h2><p class="fz-note">Enter the one-time code given by your admin. This phone will be linked to your staff name.</p><input id="fzRegCode" autocomplete="one-time-code" autocapitalize="characters" placeholder="Registration code"><button id="fzRegBtn">REGISTER THIS PHONE</button><p id="fzRegMsg" class="fz-note"></p>';
  const main = document.querySelector('main');
  main.insertBefore(gate, main.querySelector('.camera') || main.firstChild);

  const expiry = document.createElement('section');
  expiry.id='fzExpiryForm'; expiry.className='fz-expiry fz-hidden';
  expiry.innerHTML='<h3>Add expiry batch</h3><p class="fz-note">Enter the quantity and the expiry date printed on the product. Staff name and added date are recorded automatically for the admin report.</p><label>Quantity</label><input id="fzQty" type="number" min="1" step="1" inputmode="numeric" placeholder="Enter quantity"><label>Expiry date</label><input id="fzExpiryDate" type="date"><button id="fzSaveExpiry">SAVE EXPIRY</button><p id="fzExpiryMsg" class="fz-note"></p>';
  const result = document.querySelector('.result');
  if(result) result.insertAdjacentElement('afterend',expiry);

  const camera = document.querySelector('.camera');
  const manual = document.querySelector('.manual');
  const history = document.querySelector('.history');
  const status = document.getElementById('status');
  function access(show){[camera,result,manual,history].forEach(x=>{if(x)x.classList.toggle('fz-hidden',!show)});gate.classList.toggle('fz-hidden',show);if(show)setTimeout(()=>{const f=document.getElementById('manualCode');if(f){try{f.focus({preventScroll:true})}catch{f.focus()}}},350)}
  function say(id,text){const el=document.getElementById(id);if(el)el.textContent=text}
  function norm(v){return String(v||'').replace(/[^0-9]/g,'').replace(/^0+(?=\d)/,'')}
  async function init(){
    try{
      let s=await db.auth.getSession();let session=s.data.session;
      if(!session){const a=await db.auth.signInAnonymously();if(a.error)throw a.error;session=a.data.session}
      user=session.user;
      const role=await db.from('user_roles').select('role').eq('user_id',user.id).maybeSingle();
      if(role.error)throw role.error;
      if(role.data?.role==='admin'){
        isAdmin=true;device=null;access(true);
        if(status)status.textContent='ADMIN ACCESS · SCANNER READY';
        return;
      }
      const d=await db.from('staff_devices').select('id,active,staff_members(display_name,active)').eq('user_id',user.id).maybeSingle();
      if(d.error)throw d.error;
      if(d.data&&d.data.active&&d.data.staff_members&&d.data.staff_members.active){
        device=d.data;access(true);if(status)status.textContent='SIGNED IN · '+d.data.staff_members.display_name.toUpperCase();
      }else if(d.data){access(false);say('fzRegMsg','This device has been disabled. Ask the admin to register a replacement phone.');}
      else{access(false);if(status)status.textContent='PHONE REGISTRATION REQUIRED';}
    }catch(e){access(false);say('fzRegMsg','Connection error: '+(e.message||String(e)));}
  }
  document.getElementById('fzRegBtn').onclick=async()=>{
    const code=document.getElementById('fzRegCode').value.trim().toUpperCase();
    if(!code)return say('fzRegMsg','Enter your registration code.');
    const btn=document.getElementById('fzRegBtn');btn.disabled=true;say('fzRegMsg','Registering phone…');
    const r=await db.functions.invoke('register-staff-device',{body:{code,deviceLabel:/iPhone|iPad/i.test(navigator.userAgent)?'Apple iPhone/iPad':/Android/i.test(navigator.userAgent)?'Android phone':'Mobile browser'}});
    btn.disabled=false;
    if(r.error){say('fzRegMsg','Registration failed: '+r.error.message);return}
    device={id:r.data.staff.device_id};access(true);if(status)status.textContent='REGISTERED · '+r.data.staff.display_name.toUpperCase();
  };
  window.fzSharedHandleCode=async function(code){
    const barcode=norm(code);if(!barcode)return;
    currentProduct=null;document.getElementById('expiryPanel')?.classList.add('fz-hidden');expiry.classList.add('fz-hidden');
    say('resultLabel','SEARCHING SHARED CATALOGUE…');say('product','');say('price','');say('barcode','BARCODE: '+code);
    const p=await db.from('product_barcodes').select('barcode,products(id,name,price)').eq('barcode',barcode).maybeSingle();
    if(p.error){say('resultLabel','LOOKUP ERROR');say('product',p.error.message);return}
    if(!p.data||!p.data.products){say('resultLabel','BARCODE NOT FOUND');say('product','Product not found in shared catalogue');say('message','Ask admin to import or add this product.');return}
    currentProduct=p.data.products;say('resultLabel','PRODUCT FOUND');say('product',currentProduct.name);say('price','AED '+Number(currentProduct.price||0).toFixed(2));say('message','');
    await showBatches();
    expiry.classList.remove('fz-hidden');
  };
  async function showBatches(){
    const r=await db.from('expiry_batches').select('quantity,expiry_date').eq('product_id',currentProduct.id).order('expiry_date');
    const box=document.getElementById('expiryInfo');if(!box)return;
    box.innerHTML='';
    if(r.error){box.textContent='Could not load expiry batches.';return}
    if(!r.data.length){box.textContent='No expiry batches recorded.';return}
    r.data.forEach(b=>{const d=document.createElement('div');const now=new Date();const today=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate());const days=Math.ceil((new Date(b.expiry_date+'T00:00:00Z')-today)/86400000);d.className=days<0?'expired':days<=30?'soon':'fresh';d.textContent=b.expiry_date+' · '+b.quantity+' pcs';box.append(d)});
  }
  document.getElementById('fzSaveExpiry').onclick=async()=>{
    if(!currentProduct||(!device&&!isAdmin)||!user)return;
    const quantity=Number(document.getElementById('fzQty').value),expiry_date=document.getElementById('fzExpiryDate').value;
    if(!Number.isInteger(quantity)||quantity<1||!expiry_date)return say('fzExpiryMsg','Enter a valid quantity and expiry date.');
    const btn=document.getElementById('fzSaveExpiry');btn.disabled=true;say('fzExpiryMsg','Saving batch…');
    const r=await db.from('expiry_batches').insert({product_id:currentProduct.id,quantity,expiry_date,created_by:user.id,device_id:device?.id||null});
    btn.disabled=false;
    if(r.error){say('fzExpiryMsg','Could not save: '+r.error.message);return}
    say('fzExpiryMsg','Expiry batch saved and shared with all staff.');
    document.getElementById('fzQty').value='';document.getElementById('fzExpiryDate').value='';await showBatches();
  };
  access(false);
  init();
})();