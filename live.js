/* Production only. Roles and writes must also be enforced by Firestore rules. */
(async function () {
  'use strict';
  const adapter={}; const ui=window.createVipDashboard(adapter);
  if(location.protocol!=='https:'&&!['localhost','127.0.0.1','[::1]'].includes(location.hostname)){
    ui.gate('Secure connection required','Serve this page over HTTPS or localhost. For an offline preview, open demo.html.');return;
  }
  ui.gate('Connecting to Firebase','Loading secure sign-in…');
  try {
    const {firebaseConfig}=await import('./firebase-config.js');
    if(!firebaseConfig?.apiKey||!firebaseConfig?.projectId||!firebaseConfig?.authDomain)throw Error();
    const [{initializeApp}, authSdk, dbSdk]=await Promise.all([
      import('https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js'),
      import('https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js'),
      import('https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js')
    ]);
    const app=initializeApp(firebaseConfig);
    const auth=authSdk.initializeAuth(app,{persistence:authSdk.inMemoryPersistence,popupRedirectResolver:authSdk.browserPopupRedirectResolver});
    const db=dbSdk.getFirestore(app);
    const {doc,collection,onSnapshot,runTransaction,serverTimestamp}=dbSdk;
    const provider=new authSdk.GoogleAuthProvider();
    provider.setCustomParameters({prompt:'select_account'});
    let generation=0,unsubRole,unsubList,session;
    function reset() {
      ++generation;session=null;
      unsubList?.();unsubList=null;unsubRole?.();unsubRole=null;
    }
    const signedOut=detail=>ui.gate('Administrator sign-in',detail||'Use an authorised Google account. Your session ends when you reload or close this page.','Sign in with Google');
    adapter.login=async()=>{
      ui.gate('Waiting for Google','Choose your account in the sign-in window.');
      try {await authSdk.signInWithPopup(auth,provider)}
      catch(error) {
        if(!auth.currentUser)signedOut(error.code==='auth/popup-blocked'?'Allow sign-in pop-ups for this site and try again.':error.code==='auth/unauthorized-domain'?'This host is not authorised in Firebase Authentication.':'Sign-in did not finish. Please try again.');
      }
    };
    adapter.logout=async()=>{
      reset();ui.gate('Signing out…','');
      try {await authSdk.signOut(auth)}
      catch {ui.gate('Sign-out failed','Close this tab to end your session.','Retry',true)}
    };
    authSdk.onAuthStateChanged(auth,async user=>{
      reset();
      if(!user){signedOut();return}
      const seq=generation;
      ui.gate('Checking administrator access','Verifying your account…',null,true);
      const deny=()=>{
        if(seq!==generation)return;
        reset();
        ui.gate('Access unavailable','Use a verified Google account with administrator access. If you have access, check your connection and Firestore permissions.','Retry',true);
      };
      try {
        const token=await user.getIdTokenResult();
        if(seq!==generation)return;
        const email=(user.email||'').toLowerCase();
        if(token.signInProvider!=='google.com'||!user.emailVerified||!ui.valid(email)){deny();return}
        const role=doc(db,'admins',email);
        const options={includeMetadataChanges:true};
        const offline=()=>{session=null;ui.gate('Waiting for a connection','Player information stays hidden until access is verified online.','Retry',true)};
        unsubRole=onSnapshot(role,options,snap=>{
          if(seq!==generation)return;
          if(snap.metadata.fromCache){unsubList?.();unsubList=null;offline();return}
          if(!snap.exists()){deny();return}
          if(unsubList)return;
          unsubList=onSnapshot(collection(db,'vipInvites'),options,result=>{
            if(seq!==generation||!unsubList)return;
            if(result.metadata.fromCache){offline();return}
            if(result.metadata.hasPendingWrites)return;
            session={user,role};
            ui.show(result.docs.map(item=>{
              const data=item.data();
              return {email:item.id,active:data.active===true,time:data.updatedAt?.toMillis?.()||0,stamp:data.updatedAt};
            }));
          },deny);
        },deny);
      }catch{deny()}
    });
    adapter.write=async({email,action,row})=>{
      const current=session;
      if(!current||auth.currentUser!==current.user||!ui.valid(email)||email!==email.toLowerCase())throw Error();
      const ref=doc(db,'vipInvites',email);
      await runTransaction(db,async tx=>{
        const admin=await tx.get(current.role);
        if(!admin.exists()||session?.user!==current.user)throw Error();
        const entry=await tx.get(ref);
        if(entry.exists()!==!!row||(row&&(entry.data().active!==row.active||!entry.data().updatedAt?.isEqual(row.stamp)))){
          throw Object.assign(Error(),{code:'changed'});
        }
        if(action==='Remove')tx.delete(ref);
        else if(['Grant','Restore','Revoke'].includes(action)){
          tx.set(ref,{active:action!=='Revoke',updatedAt:serverTimestamp(),updatedBy:current.user.uid});
        }else throw Error();
      });
    };
  }catch{
    ui.gate('Could not start the dashboard','Check the local Firebase web configuration, internet connection and HTTPS host. No offline data is shown.','Retry');
  }
})();
