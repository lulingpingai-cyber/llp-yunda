'use strict';

const phoneVersionKey='growth-os-phone-v2-restored';
const phoneBeforeKey='growth-os-phone-v2-before';
const phoneCodePattern=/^([a-f0-9]{24})\.([A-Za-z0-9_-]{43})$/;
const gate=$('#phone-gate');
const phoneForm=$('#phone-unlock-form');
const codeInput=$('#phone-code');
const phoneMessage=$('#phone-message');
const phoneOptions=$('#phone-options');
let phoneCandidate;

function phoneBits(value){
  return window.sjcl.codec.base64.toBits(value.replace(/-/g,'+').replace(/_/g,'/'));
}
async function readPhoneRecords(snapshotId,code){
  const response=await fetch('./mobile-data/'+snapshotId+'.json',{credentials:'omit',referrerPolicy:'no-referrer'});
  if(!response.ok)throw new Error('暂时无法加载已有数据。请重新打开专属入口。');
  const encrypted=await response.json();
  if(encrypted.version!==1||!window.sjcl?.mode.gcm)throw new Error('页面组件未载入，请刷新后重试。');
  let decrypted;
  try{
    decrypted=window.sjcl.mode.gcm.decrypt(new window.sjcl.cipher.aes(phoneBits(code)),phoneBits(encrypted.data),phoneBits(encrypted.iv),[],128);
  }catch{
    throw new Error('无法解锁，请核对完整的个人链接。');
  }
  const backup=JSON.parse(window.sjcl.codec.utf8String.fromBits(decrypted));
  if(backup.version!==1)throw new Error('备份版本无法识别。');
  return validate(backup.data);
}
function readPhoneStore(name){
  try{return localStorage.getItem(name);}
  catch{return null;}
}
function revealPhoneRecords(message){
  gate.hidden=true;
  $('#phone-site').hidden=false;
  try{history.replaceState(null,'',location.pathname+location.search+'#achievements');}
  catch{location.hash='achievements';}
  route();
  if(message)notice(message);
}
function applyPhoneRecords(candidate){
  const previous=readPhoneStore(key);
  let saved=false;
  try{
    if(previous)localStorage.setItem(phoneBeforeKey,previous);
    saved=commit(candidate);
    if(saved)localStorage.setItem(phoneVersionKey,'1');
  }catch{/* Viewing remains possible if persistent storage is disabled. */}
  data=candidate;
  revealPhoneRecords(saved?'个人记录已载入':'个人记录已载入，仅在本次页面中保留');
}
async function tryPhoneCode(value){
  const input=value.trim();
  const token=input.includes('#personal=')?input.split('#personal=').at(-1):input;
  const parts=token.match(phoneCodePattern);
  if(!parts){
    phoneMessage.textContent='请粘贴完整的个人链接，含 personal= 后面的部分。';
    return;
  }
  phoneMessage.textContent='正在载入个人记录…';
  try{
    const snapshot=await readPhoneRecords(parts[1],parts[2]);
    const existing=readPhoneStore(key);
    if(existing&&JSON.stringify(validate(data))!==JSON.stringify(validate(blank()))){
      phoneCandidate=snapshot;
      phoneOptions.hidden=false;
      phoneForm.hidden=true;
      phoneMessage.textContent='手机浏览器里已有记录。可以先备份再载入原站记录，或继续看手机已有记录。';
      return;
    }
    applyPhoneRecords(snapshot);
  }catch(error){
    phoneMessage.textContent=error.message||'加载未完成，请重新打开此页。';
  }
}
function showPhoneBackup(){
  if(location.hash!=='#settings')return;
  const saved=readPhoneStore(phoneBeforeKey);
  const button=$('#download');
  if(!saved||!button||$('#phone-old-backup'))return;
  const download=document.createElement('button');
  download.id='phone-old-backup';
  download.type='button';
  download.className='quiet';
  download.textContent='下载载入前的手机备份';
  download.addEventListener('click',()=>downloadFile('Growth-OS-旧手机备份.json',JSON.stringify({version:1,data:JSON.parse(saved)},null,2),'application/json'));
  button.parentElement.append(download);
}
phoneForm.addEventListener('submit',event=>{
  event.preventDefault();
  tryPhoneCode(codeInput.value);
});
$('#phone-apply').addEventListener('click',()=>applyPhoneRecords(phoneCandidate));
$('#phone-keep').addEventListener('click',()=>revealPhoneRecords('已打开此手机的记录'));
window.addEventListener('hashchange',showPhoneBackup);

const automaticCode=location.hash.startsWith('#personal=')?location.hash.slice('#personal='.length):'';
if(readPhoneStore(phoneVersionKey)==='1'&&readPhoneStore(key)){
  revealPhoneRecords();
}else if(automaticCode){
  tryPhoneCode(automaticCode);
}
