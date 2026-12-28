// Awards are committed by hubConfirmAction. This module only presents saved rewards.
let chestAwardPresentation=null;
const chestRewardPresentBase=rewardPresent;
rewardPresent=function(delta,origin,who=actualProfile()){
 if(chestAwardPresentation?.who===who){chestAwardPresentation.delta=delta;return}
 return chestRewardPresentBase(delta,origin,who);
};
const chestConfirmBase=hubConfirmAction;
hubConfirmAction=async function(){
 if(chestAwardPresentation)return;
 if(dailyHubConfirm?.action!=='chest')return chestConfirmBase();
 const view={who:actualProfile(),delta:null};chestAwardPresentation=view;
 try{await chestConfirmBase();if(view.delta&&Object.values(view.delta).some(v=>typeof v==='number'&&v>0)&&view.who===actualProfile()){
  dailyHubClose();chestShowSavedReward(view);
 }else chestAwardPresentation=null;
 }catch(e){chestAwardPresentation=null;throw e}
};
function chestLoadImage(src){return new Promise(resolve=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>resolve(null);image.src=src})}
function petSaleChestReward(who,points){
 if(chestAwardPresentation||who!==actualProfile()||!(points>0))return;
 const view={who,petSale:true,delta:{points}};chestAwardPresentation=view;chestShowSavedReward(view);
}
async function chestShowSavedReward(view){
 const previousFocus=document.activeElement,overlay=document.createElement('div');overlay.className='chest-reward-overlay';
 overlay.innerHTML='<section class="chest-reward-dialog" role="dialog" aria-modal="true" aria-label="每日任務寶箱"><button class="chest-reward-close" aria-label="關閉寶箱"><img src="daily-cancel-v190.png" alt=""></button><h2>你的神秘寶箱</h2><div class="chest-reward-stage"><canvas width="720" height="430" aria-label="寶箱開啟動畫"></canvas><div class="chest-reward-prizes"></div></div><p role="status" aria-live="polite">獎勵已保存，準備開啟驚喜…</p><button class="chest-reward-collect" disabled>寶箱開啟中…</button></section>';
 document.body.appendChild(overlay);
 const canvas=overlay.querySelector('canvas'),ctx=canvas.getContext('2d'),status=overlay.querySelector('[role="status"]'),button=overlay.querySelector('.chest-reward-collect'),prizes=overlay.querySelector('.chest-reward-prizes');
 if(view.levelMilestone){const dialog=overlay.querySelector('.chest-reward-dialog');dialog.classList.add('level-milestone-chest-dialog');dialog.setAttribute('aria-label','升級大禮包');dialog.querySelector('h2').textContent='Lv.'+view.levelMilestone.level+' 升級大禮包'}
 if(view.petSale){const dialog=overlay.querySelector('.chest-reward-dialog');dialog.classList.add('pet-sale-chest-dialog');dialog.setAttribute('aria-label','寵物售出獎勵寶箱');dialog.querySelector('h2').textContent='售出成功！';canvas.height=510}
 const entries=view.levelMilestone?view.levelMilestone.entries:(view.petSale?[['points',view.delta.points,'point-icon-v115.png','POINT']]:[['coins',view.delta.coins,REWARD_COIN,'金幣'],['xp',view.delta.xp,REWARD_XP,'寵物 XP']]).filter(([,n])=>n>0);
 for(const [i,[kind,n,src,label]] of entries.entries()){const el=document.createElement('div');el.className='chest-reward-prize chest-reward-'+kind;el.dataset.kind=kind;el.dataset.index=String(i);const img=document.createElement('img');img.src=src;img.alt=label;if(view.levelMilestone&&kind==='diamond'&&src.includes('鑽石'))img.className='point-colored-diamond is-rainbow';const text=document.createElement('b');text.textContent='+'+n+' '+label;if(view.petSale)el.append(img,text);else el.append(text,img);prizes.appendChild(el)}
 let raf=0,closed=false,revealed=false;const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const close=()=>{if(closed)return;closed=true;if(view.levelMilestone){levelMilestoneChestDismissed=view.levelMilestone.level;rewardShowing=false}cancelAnimationFrame(raf);overlay.remove();document.removeEventListener('keydown',key);chestAwardPresentation=null;if(previousFocus?.isConnected)previousFocus.focus()};
 const key=e=>{if(e.key==='Escape')close();if(e.key==='Tab'){const controls=[...overlay.querySelectorAll('button:not(:disabled)')];if(!controls.length)return;const first=controls[0],last=controls[controls.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}};
 document.addEventListener('keydown',key);overlay.querySelector('.chest-reward-close').onclick=close;overlay.onclick=e=>{if(e.target===overlay)close()};overlay.querySelector('.chest-reward-close').focus();
 button.onclick=()=>{if(!revealed||closed)return;const origins=entries.map(([kind,n,src],i)=>({kind,n,src,rect:prizes.querySelector('[data-index="'+i+'"] img').getBoundingClientRect()}));if(view.levelMilestone){const data=state[view.who],receipt=data?.levelMilestoneRewards?.[view.levelMilestone.level];if(receipt){receipt.announced=true;receipt.bonusOnly=false;for(const id of [receipt.crystalId,receipt.diamondId])if(data.pointTreasures?.[id])data.pointTreasures[id].announced=true;save()}}close();for(const item of origins)chestCollectFlight(item,reduced);if(view.levelMilestone)setTimeout(()=>showNextReward(),1000)};
 const assetPath=view.petSale?'assets/pet-chest-opening/':'assets/chest-opening/';
 const [chest,halo]=await Promise.all([chestLoadImage(assetPath+'chest.png'),chestLoadImage(assetPath+'halo.png')]);
 if(closed)return;
 const sprite=(image,index,size,x=360,y=220)=>{if(!image)return;const w=image.width/4,h=image.height/3;ctx.drawImage(image,index%4*w,Math.floor(index/4)*h,w,h,x-size/2,y-size/2,size,size)};
 const start=performance.now();
 function draw(now){if(closed)return;if(view.who!==actualProfile()){close();return}const elapsed=now-start,index=reduced?11:Math.min(11,Math.floor(elapsed/125));ctx.clearRect(0,0,720,canvas.height);
  if(index>=6){ctx.save();ctx.translate(360,view.petSale?305:215);ctx.rotate(reduced?0:elapsed/2200);ctx.globalAlpha=.72;sprite(halo,0,view.petSale?430:390,0,0);ctx.restore()}
  const baseSize=view.petSale?330:300,size=!reduced&&elapsed<650?baseSize*(1-.12*Math.sin(elapsed/650*Math.PI*2)):baseSize;sprite(chest,index,size,360,view.petSale?335:220);
  if((reduced||elapsed>=1500)&&!revealed){revealed=true;prizes.classList.add('is-visible');status.textContent=view.levelMilestone?(view.levelMilestone.bonusOnly?'大禮包追加獎勵已保存！':'升級大禮包已保存！恭喜達成 Lv.'+view.levelMilestone.level+'！'):view.petSale?'謝謝你用心照顧牠長大！':'恭喜！收下你的寶箱獎勵';button.textContent=view.levelMilestone?'收下大禮包':view.petSale?'收下 '+view.delta.points+' POINT':'收下獎勵';button.disabled=false}
  if(!reduced&&elapsed<12000)raf=requestAnimationFrame(draw);
 }
 raf=requestAnimationFrame(draw);
}
function chestCollectFlight({kind,n,src,rect},reduced){
 const target=rewardTarget(['crystal','diamond'].includes(kind)?'card':kind),count=Math.min(6,Math.max(1,Math.ceil(n/5))),origin={x:rect.left+rect.width/2,y:rect.top+rect.height/2},duration=reduced?1:850;
 for(let i=0;i<count;i++){const image=document.createElement('img');image.src=src;image.alt='';image.className='chest-collect-flight';image.style.width=rect.width+'px';image.style.height=rect.height+'px';document.body.appendChild(image);const delay=reduced?0:i*85,start=performance.now()+delay;
  function step(now){const t=Math.max(0,Math.min(1,(now-start)/duration)),e=1-Math.pow(1-t,3),near=Math.max(0,Math.min(1,(t-.48)/.50)),shrink=near*near*(3-2*near),scale=1+(6/Math.max(rect.width,1)-1)*shrink;image.style.left=origin.x+(target.x-origin.x)*e+Math.sin(t*Math.PI)*(i-(count-1)/2)*17+'px';image.style.top=origin.y+(target.y-origin.y)*e-85*Math.sin(t*Math.PI)+'px';image.style.transform='translate(-50%,-50%) scale('+scale+')';image.style.opacity=t>.98?(1-t)/.02:1;if(t<1)requestAnimationFrame(step);else image.remove()}
  requestAnimationFrame(step);
 }
 target.el?.animate?.([{transform:'scale(1)'},{transform:'scale(1.15)'},{transform:'scale(1)'}],{duration:reduced?1:400,delay:duration+(count-1)*85});
 setTimeout(()=>document.getElementById('rewardFlightDock')?.remove(),duration+count*85+2000);
}

let levelMilestoneChestDismissed=null,levelMilestoneSyncAttempted=false;
function levelMilestoneChestView(who,receipt){const x=state[who],crystal=x.pointTreasures?.[receipt.crystalId],diamond=x.pointTreasures?.[receipt.diamondId];if(!crystal||!diamond)return null;const crystalImage=crystal.rainbow?'assets/items/073_彩色水晶.png':'assets/items/066_藍色水晶.png',diamondImage=diamond.rainbow?'assets/items/072_粉鑽石.png':'assets/items/085_鑽石.png';let entries=receipt.bonusOnly?[]:[['crystal',1,crystalImage,'升級水晶'],['diamond',1,diamondImage,'鑽石'],['xp',receipt.xp,REWARD_XP,'寵物 XP']];if(receipt.level===20){if(!receipt.bonusOnly)entries.push(['stars',receipt.bonusStars||10,'rank-star-v174.png','星星']);for(const type of receipt.bonusCards||[])entries.push(['card',1,'magic-'+type+'-v177.png',MAGIC_CARDS[type]?.[1]||'魔法卡'])}return {who,levelMilestone:{level:receipt.level,entries,bonusOnly:!!receipt.bonusOnly}}}
const levelMilestoneShowBase=showNextReward;
showNextReward=function(...args){if(!rewardShowing&&!isParent()&&(!cloudUser||cloudInitialDone)){const who=actualProfile(),receipt=Object.values(state[who]?.levelMilestoneRewards||{}).sort((a,b)=>a.level-b.level).find(r=>!r.announced&&String(r.level)!==String(levelMilestoneChestDismissed));if(receipt){const view=levelMilestoneChestView(who,receipt);if(view){rewardShowing=true;chestAwardPresentation=view;chestShowSavedReward(view);return}}}return levelMilestoneShowBase.apply(this,args)};
const levelMilestoneChestWatch=setInterval(async()=>{if(isParent()||rewardShowing||cloudUser&&!cloudInitialDone)return;const who=actualProfile(),receipt=Object.values(state[who]?.levelMilestoneRewards||{}).find(r=>!r.announced);if(!receipt||String(receipt.level)===String(levelMilestoneChestDismissed))return;if(cloudUser&&!levelMilestoneSyncAttempted){levelMilestoneSyncAttempted=true;try{await hubCommit(()=>true,{requireCloud:true})}catch{levelMilestoneSyncAttempted=false;return}}clearInterval(levelMilestoneChestWatch);showNextReward()},2500);
