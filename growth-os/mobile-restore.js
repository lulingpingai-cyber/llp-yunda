'use strict';

const restoreExpression=/^#personal=([a-f0-9]{24})\.([A-Za-z0-9_-]{43})$/;
const previousMobileKey='growth-os-mobile-before-restore';

function decodeMobileBase64(value){
  return Uint8Array.from(atob(value.replace(/-/g,'+').replace(/_/g,'/')),char=>char.charCodeAt(0));
}

async function readMobileSnapshot(snapshotId,secret){
  const response=await fetch('./mobile-data/'+snapshotId+'.json',{credentials:'omit',referrerPolicy:'no-referrer'});
  if(!response.ok)throw new Error('数据暂时无法下载');
  const encrypted=await response.json();
  if(encrypted.version!==1)throw new Error('数据版本不兼容');
  const accessKey=await crypto.subtle.importKey('raw',decodeMobileBase64(secret),'AES-GCM',false,['decrypt']);
  const decrypted=await crypto.subtle.decrypt({name:'AES-GCM',iv:decodeMobileBase64(encrypted.iv)},accessKey,decodeMobileBase64(encrypted.data));
  const backup=JSON.parse(new TextDecoder().decode(decrypted));
  if(backup.version!==1)throw new Error('备份版本不兼容');
  return validate(backup.data);
}

function mobileRestoreBanner(title,description,action){
  const banner=document.createElement('section');
  banner.className='panel feature';
  banner.setAttribute('aria-label',title);
  const heading=document.createElement('h2');
  heading.textContent=title;
  const message=document.createElement('p');
  message.textContent=description;
  banner.append(heading,message);
  if(action){
    const button=document.createElement('button');
    button.type='button';
    button.className='primary';
    button.style.marginTop='10px';
    button.textContent='载入个人记录';
    button.addEventListener('click',action);
    banner.append(button);
  }
  $('#page').prepend(banner);
  return banner;
}

function openMobileRecords(){
  history.replaceState(null,'',location.pathname+location.search+'#achievements');
  route();
}

async function restoreMobile(urlHash){
  const match=urlHash.match(restoreExpression);
  if(!match)return;
  const [,snapshotId,secret]=match;
  const appliedKey='growth-os-mobile-restored-'+snapshotId;
  try{
    let stored=null,applied=false;
    try{
      stored=localStorage.getItem(key);
      applied=localStorage.getItem(appliedKey)==='1';
    }catch{/* A browser without storage can still view the loaded snapshot. */}
    if(stored&&applied){
      openMobileRecords();
      return;
    }
    const loading=mobileRestoreBanner('正在载入个人记录','课程、成果和综测材料即将显示。');
    const snapshot=await readMobileSnapshot(snapshotId,secret);
    loading.remove();
    function apply(){
      try{
        if(stored)localStorage.setItem(previousMobileKey,stored);
        if(commit(snapshot)){
          localStorage.setItem(appliedKey,'1');
          openMobileRecords();
          notice('个人记录已载入');
          return;
        }
      }catch{/* Keep the snapshot available for this visit. */}
      data=snapshot;
      openMobileRecords();
      notice('个人记录已载入。本次可以查看，浏览器未保存。');
    }
    if(stored&&JSON.stringify(validate(JSON.parse(stored)))!==JSON.stringify(validate(blank()))){
      mobileRestoreBanner('此设备已有记录','载入个人记录前会备份当前手机记录。备份可在「数据管理」下载。',apply);
    }else apply();
  }catch{
    $('#page section[aria-label="正在载入个人记录"]')?.remove();
    mobileRestoreBanner('个人记录暂未载入','请从聊天里重新打开完整的个人链接，或使用「数据管理」导入电脑版备份。');
  }
}

function showPreviousMobileExport(){
  if(location.hash!=='#settings')return;
  let saved;
  try{saved=localStorage.getItem(previousMobileKey);}catch{return;}
  if(!saved)return;
  const container=$('#download')?.parentElement;
  if(!container||$('#download-before-mobile-restore'))return;
  const button=document.createElement('button');
  button.id='download-before-mobile-restore';
  button.type='button';
  button.className='quiet';
  button.textContent='下载载入前的手机备份';
  button.addEventListener('click',()=>downloadFile('Growth-OS-之前的手机记录.json',JSON.stringify({version:1,data:JSON.parse(saved)},null,2),'application/json'));
  container.append(button);
}

restoreMobile(location.hash);
showPreviousMobileExport();
window.addEventListener('hashchange',()=>{
  restoreMobile(location.hash);
  showPreviousMobileExport();
});
