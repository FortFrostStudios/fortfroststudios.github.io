/* Shared UI. Only index.html loads the Firebase adapter. */
(function () {
  'use strict';
  const icons = {
    plus:'M12 5v14M5 12h14',
    search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM16 16l6 6',
    trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',
    exit:'M10 4H4v16h6M9 12h13M17 7l5 5-5 5',
    lock:'M5 10h14v11H5ZM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
    crown:'M2 6l5 4 5-7 5 7 5-4-3 11H5ZM6 21h12'
  };
  const icon = name => '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[name]+'"/></svg>';
  const $ = id => document.getElementById(id);
  const valid = address => address.length <= 254 && /^[\x21-\x7e]+$/.test(address)
    && !/[\/\\]/.test(address) && /^[^\s@]+@[^\s@.]+(?:\.[^\s@.]+)+$/.test(address);
  const date = new Intl.DateTimeFormat('en-AU',{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'});
  window.createVipDashboard = function (adapter) {
    const demo = adapter.demo === true;
    $('vip').innerHTML =
      '<header><div class="wrap"><a class="brand" href="index.html" aria-label="Fort Frost Studios home"><img width="42" height="42" src="shield.svg" alt="">Fort Frost <span>Studios</span></a>'+
      '<div class="account"><strong class="mode '+(demo?'sandbox':'')+'">'+(demo?'Offline demo':'Production')+'</strong>'+
      '<button class="quiet" id="out" hidden>'+icon('exit')+'Sign out</button></div></div></header>'+
      '<div class="wrap"><section class="hero"><div class="eyebrow">Blast Legends <span> / </span> Studio tools</div>'+
      '<h1>VIP access</h1><p>'+(demo?'Fictional players only. Changes disappear when you reload.':'Manage access by Google account. No invitation emails are sent.')+'</p>'+
      '<svg class="crest" aria-hidden="true" viewBox="0 0 220 160"><defs><linearGradient id="gold" x2=".25" y2="1"><stop stop-color="#fffbe0"/><stop offset=".48" stop-color="#ffcf54"/><stop offset="1" stop-color="#fe8a23"/></linearGradient></defs>'+
      '<path fill="#9575ff" opacity=".32" d="M110 1 201 80 110 159 19 80ZM110 9 28 80 110 151 192 80Z" fill-rule="evenodd"/>'+
      '<path fill="#4c41b4" opacity=".35" d="M110 13 182 80 110 147 38 80Z"/>'+
      '<path fill="url(#gold)" d="M52 61 87 76 110 36 133 76 168 61 151 108H69ZM71 113H149L144 122H76Z"/>'+
      '<path fill="#fa952c" d="M52 61 87 76 69 108ZM168 61 133 76 151 108ZM88 76 110 108H69ZM132 76 110 108H151Z"/>'+
      '<path fill="#fff6b6" d="M110 36 88 76 110 58 132 76Z"/><path fill="#5b35af" stroke="#fff2b1" stroke-width="3" d="M110 65 121 81 110 97 99 81Z"/>'+
      '<path fill="#ffe9a1" d="M47 20l3 10 10 3-10 3-3 10-3-10-10-3 10-3ZM169 111l3 10 10 3-10 3-3 10-3-10-10-3 10-3ZM166 26l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/></svg></section>'+
      '<section id="gate" class="card"><p class="staffNote">Studio staff only. <a href="support.html#vip-account">Player VIP help →</a></p><div class="emblem">'+icon('lock')+'</div><h2 id="gateTitle">Connecting…</h2><p id="gateText" role="status"></p>'+
      '<button id="enter" class="primary" hidden></button></section>'+
      '<section id="manage" hidden>'+
      '<section class="card founders"><div><h2>'+icon('crown')+' Founding Legends</h2><p id="founderCount"></p><p id="founderNote"></p></div>'+
      '<button id="switch"></button></section><form class="card grant" id="grant" novalidate>'+
      '<div><label for="address">Grant VIP access</label><select id="group" aria-label="Access type"><option value="vip">Standard VIP</option><option value="founder" disabled>Founding Legend</option></select><p id="guidance">'+(demo?'Use an address ending in @example.com.':'Enter the Google email the player will use in the game.')+'</p></div>'+
      '<div class="add"><input id="address" aria-describedby="guidance" type="email" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="254" placeholder="player@example.com" required>'+
      '<button class="primary">'+icon('plus')+'Grant access</button></div></form>'+
      '<p id="notice" role="status" aria-live="polite"></p>'+
      '<section class="card records"><div class="heading"><div><h2>Invitations</h2><span id="summary"></span></div>'+
      '<div class="filters"><label class="search">'+icon('search')+'<input id="query" type="search" autocomplete="off" spellcheck="false" aria-label="Search by email" placeholder="Search by email"></label>'+
      '<select id="filter" aria-label="Filter invitations"><option value="all">All statuses</option><option value="founder">Founders</option><option value="active">Active</option><option value="revoked">Revoked</option></select></div></div>'+
      '<table><thead><tr><th>Player email</th><th>Status</th><th>Last updated</th><th>Actions</th></tr></thead><tbody id="rows"></tbody></table>'+
      '<p id="empty" hidden></p><footer><span id="range"></span><div id="pager"><button id="prev">Previous</button><button id="next">Next</button></div></footer></section>'+
      '<aside>'+icon('lock')+'<div><b>Keep player emails private.</b> Only add players who requested access. Avoid sharing screenshots or copying the list. Revoke to keep a record, or remove an invitation to delete its email entry. Sign out when finished.</div></aside></section></div>'+
      '<dialog id="confirm" aria-labelledby="action" aria-describedby="person impact"><div class="emblem">'+icon('crown')+'</div><h2 id="action"></h2><p id="person"></p><p id="impact"></p>'+
      '<div class="buttons"><button id="cancel" autofocus>Cancel</button><button id="accept"></button></div></dialog>';
    const pageSize = 10;
    let program=null, used=0, data = [], page = 0, pending = null, busy = false, generation = 0;
    const active = row => row.active ? 'Active' : 'Revoked';
    const cell = (tr,text,kind) => {
      const td=tr.insertCell(); td.className=kind; td.textContent=text; return td;
    };
    function message(text,error=false) {
      $('notice').textContent=text; $('notice').classList.toggle('error',error);
    }
    function render() {
      const full=used>=20, enabled=program===true&&!full;
      $('founderCount').textContent=used+' of 20 spots used · '+(full?'Full':program===null?'Not started':enabled?'Open':'Closed');
      $('founderNote').textContent=full||program===false?'No more titles can be granted. Current members keep their benefits.':'For the first 20 adult testers. Check the address carefully. Titles cannot be transferred.';
      $('switch').hidden=full||program===false;
      $('switch').disabled=busy;
      $('switch').textContent=enabled?'Close enrolment':'Open enrolment';
      $('group').options[1].disabled=!enabled;
      $('group').options[1].textContent=enabled?'Founding Legend #'+(used+1):'Founding Legend';
      $('group').disabled=busy;
      if(!enabled)$('group').value='vip';
      const query=$('query').value.trim().toLowerCase(), filter=$('filter').value;
      const matches=data.filter(row=>(filter==='all'||(filter==='founder'&&row.founderSlot)||active(row).toLowerCase()===filter)&&row.email.includes(query));
      page=Math.min(page,Math.max(0,Math.ceil(matches.length/pageSize)-1));
      const start=page*pageSize, end=Math.min(matches.length,start+pageSize);
      const count=data.filter(row=>row.active).length;
      $('summary').textContent=count+' active · '+(data.length-count)+' revoked';
      $('rows').replaceChildren();
      for(const row of matches.slice(start,end)) {
        const tr=$('rows').insertRow();
        const email=cell(tr,'','email');
        const avatar=document.createElement('span'); avatar.textContent=row.email[0].toUpperCase(); avatar.setAttribute('aria-hidden','true');
        const label=document.createElement('b'); label.textContent=row.email; email.append(avatar,label);
        const badge=document.createElement('span'); badge.className='badge '+active(row).toLowerCase(); badge.textContent=row.founderSlot?'★ Founder #'+row.founderSlot:active(row);
        if(row.founderSlot)badge.classList.add('founder');
        cell(tr,'','status').append(badge);
        cell(tr,row.time?date.format(row.time):'Unknown','time');
        const controls=cell(tr,'','controls');
        for(const action of row.founderSlot?['Remove']:[row.active?'Revoke':'Restore','Remove']) {
          const button=document.createElement('button');
          button.setAttribute('aria-label',action+' '+row.email);
          if(action==='Remove'){ button.innerHTML=icon('trash'); button.title='Remove invitation';button.className='remove'; }
          else button.textContent=action;
          button.disabled=busy;
          button.onclick=()=>ask(action,row.email,row);
          controls.append(button);
        }
      }
      $('range').textContent=matches.length?(start+1)+'–'+end+' of '+matches.length:'0 results';
      $('pager').hidden=matches.length<=pageSize;
      $('prev').disabled=page===0; $('next').disabled=end>=matches.length;
      $('empty').hidden=!!matches.length;
      $('empty').textContent=data.length?'No matching invitations. Try another email or status.':'No invitations yet. Grant access above to get started.';
      $('grant').querySelector('button').disabled=busy;
      $('address').disabled=busy;
    }
    function clearDialog() {
      $('confirm').close(); $('person').textContent=''; pending=null;
    }
    function ask(action,email,row) {
      if(busy||$('manage').hidden)return;
      const slot=used+1;
      pending={action,email,row,slot};
      $('action').textContent=action+(action==='Remove'?' invitation?':' VIP access?');
      $('person').textContent=email;
      $('impact').textContent={
        Grant:'This Google account will be eligible for VIP access. No email will be sent.',
        Restore:'This invitation will become active again. No email will be sent.',
        Revoke:'This account will lose VIP access the next time the game checks. Its invitation will remain listed as revoked.',
        Remove:'This permanently deletes the invitation, including the email entry. Any active access ends the next time the game checks.'
      }[action];
      $('accept').textContent=action; $('accept').className=['Revoke','Remove'].includes(action)?'danger':'primary';
      const special={
        Open:['Open founder enrolment?','Up to 20 titles','You will choose each tester individually. No account gets access until you confirm its address.','Open'],
        Close:['Close enrolment forever?',used+' of 20 spots used','Unused spots will be locked. Existing founders will keep lifetime VIP and their title. This cannot be undone.','Close forever'],
        Founder:['Grant Founding Legend #'+slot+'?',email,'This account gets lifetime VIP, a gold frame and the Founding Legend title. Check the Google email. This spot cannot be reassigned.','Grant #'+slot]
      }[action];
      if(special){
        $('action').textContent=special[0]; $('person').textContent=special[1]; $('impact').textContent=special[2]; $('accept').textContent=special[3];
        if(action==='Close')$('accept').className='danger';
      }
      if(action==='Remove'&&row?.founderSlot){
        $('action').textContent='Erase founder #'+row.founderSlot+'?';
        $('impact').textContent='Only use this for an account deletion request. Access ends at the next check. This permanently erases both email entries and retires this spot.';
        $('accept').textContent='Erase and retire';
      }
      $('confirm').showModal();
    }
    $('cancel').onclick=clearDialog;
    $('confirm').oncancel=clearDialog;
    $('accept').onclick=async()=>{
      if(!pending||busy)return;
      const operation=pending, id=generation; clearDialog();
      busy=true; render(); message('Saving…');
      try {
        await adapter.write(operation);
        if(id!==generation)return;
        $('address').value='';
        $('group').value='vip';
        message(({Open:'Enrolment opened.',Close:'Enrolment closed permanently.',Founder:'Founding Legend granted.',Grant:'Access granted.',Restore:'Access restored.',Revoke:'Access revoked.',Remove:'Invitation removed.'})[operation.action]);
      } catch (error) {
        if(id===generation)message(error.code==='changed'?'The invitation changed. Review its current status and try again.':'Could not confirm this change. Check your connection and permissions before trying again.',true);
      } finally {
        if(id===generation){busy=false;render()}
      }
    };
    $('switch').onclick=()=>ask(program?'Close':'Open','');
    $('grant').onsubmit=event=>{
      event.preventDefault();
      const field=$('address'), email=field.value.trim().toLowerCase();
      if(!valid(email)||!field.validity.valid||(demo&&!email.endsWith('@example.com'))){
        message(demo?'Use a fictional address ending in @example.com.':'Enter a valid email address without spaces or slashes.',true);
        field.focus();return;
      }
      const row=data.find(r=>r.email===email);
      if($('group').value==='founder'){
        if(row?.founderSlot){message('This tester already has a Founding Legend title.');return}
        if(program!==true||used>=20){message('Founder enrolment is closed.',true);return}
        ask('Founder',email,row);return;
      }
      if(row?.active){message('This account already has VIP access.');return}
      ask(row?'Restore':'Grant',email,row);
    };
    $('query').oninput=$('filter').onchange=()=>{page=0;render()};
    $('prev').onclick=()=>{page--;render()}; $('next').onclick=()=>{page++;render()};
    $('out').onclick=()=>adapter.logout();
    function gate(title,detail,action,signedIn=false) {
      generation++; clearDialog(); program=null; used=0; $('group').value='vip'; $('founderCount').textContent=''; data=[];busy=false;page=0;
      $('rows').replaceChildren(); $('summary').textContent=$('range').textContent='';
      $('query').value=$('address').value=''; $('filter').value='all';message('');
      $('manage').hidden=true; $('gate').hidden=false;
      $('gateTitle').textContent=title; $('gateText').textContent=detail;
      $('out').hidden=!signedIn; $('enter').hidden=!action;
      $('enter').textContent=action||'';
      $('enter').onclick=action==='Retry'?()=>location.reload():()=>adapter.login();
    }
    function show(rows,state=null,count=0) {
      program=state;used=count;
      data=rows.slice().sort((a,b)=>b.time-a.time||a.email.localeCompare(b.email));
      $('gate').hidden=true; $('manage').hidden=false; $('out').hidden=false;render();
    }
    return {gate,show,valid};
  };
})();
