/*
  OPERATION CHRISTMAS
  Share separate links:
    https://YOUR-USERNAME.github.io/YOUR-REPO/?for=roz
    https://YOUR-USERNAME.github.io/YOUR-REPO/?for=riah

  Edit the copy in the RECIPIENTS object below to personalize each edition.
*/
const RECIPIENTS = {
  roz: {
    displayName: "Roz",
    memories: [
      ["High Rise Rush", "That one call when we played High Rise Rush, even though I told you I don't really play new games. Somehow it became one of those games I'd open just to pass time — and I'd end up thinking of you."],
      ["UBG nights", "Those calls where we'd play UBG, talk about absolutely anything, or just run around fighting everybody. Nothing complicated. I just liked being there with you."],
      ["A feeling I hadn't met before", "Even in the middle of ordinary texts, you made me feel something I hadn't felt in a long time — and something completely new. I don't think you realize how much that means."]
    ],
    letter: "I wanted to make you a little place you could visit and find pieces of the moments that stayed with me. Some memories are big, some are just us playing a random game or talking. But the small ones count too. I'm really glad our paths crossed. — Leo"
  },
  riah: {
    displayName: "Riah",
    memories: [
      ["“Don't leave me”", "Our first Demonology session. Both of us getting spooked while we were on the phone, and then you randomly saying “don't leave me.” And what did I do? Ran away and closed the door behind me. In your face. A truly heroic response from me."],
      ["A different kind of close", "There were moments when we'd spend time together and I realized you were entirely different from anyone else. I found myself wanting more of your time, more of your presence, more of you. You became someone I kept craving to be close to."],
      ["One more random game", "All those times we'd find some random game just because we wanted to spend time together on call. And then we'd get completely hooked — Fish a FNAF included. The game almost didn't matter. It was getting to play it with you."]
    ],
    letter: "I don't think I could fit everything I feel into one little page, but I wanted to make you something that holds a few pieces of it. I love the way even a random game or an ordinary call can become a memory with you. You're different to me, Riah. And I'm really happy I got to know you. — Leo"
  }
};

const params = new URLSearchParams(location.search);
const recipientKey = (params.get("for") || "roz").toLowerCase();
const person = RECIPIENTS[recipientKey] || RECIPIENTS.roz;
document.title = `Operation Christmas — For ${person.displayName}`;
document.getElementById("recipient-title").textContent = person.displayName;

const screens = ["boot","intro","world"];
const show = id => screens.forEach(s => document.getElementById(s).classList.toggle("hidden", s !== id));
const bootLines = [
  "INITIALIZING J.A.R.V.I.S. HOLIDAY SUBSYSTEM...",
  "Checking snow levels............. OK",
  "Warming up the Christmas lights... OK",
  "Searching memory archives........ FOUND",
  "<span class='warning'>WARNING: sentimental content detected.</span>",
  "Preparing a very special report..."
];
let bootIndex = 0;
function bootNext(){
  if(bootIndex < bootLines.length){
    const p = document.createElement("p"); p.innerHTML = "> " + bootLines[bootIndex++];
    document.getElementById("boot-lines").appendChild(p);
    document.getElementById("progress-fill").style.width = `${bootIndex/bootLines.length*100}%`;
    setTimeout(bootNext, 430);
  } else setTimeout(()=>{show("intro"); renderDialogue();},650);
}
setTimeout(bootNext,500);

const dialogue = [
  {who:"JARVIS",text:"Good evening. I have prepared your Christmas report. Several important developments require your attention."},
  {who:"JARVIS",text:"First, the seasonal forecast predicts snow, a high probability of festive cheer, and—"},
  {who:"LEO",text:"AYO, JARVIS. HOLD ON."},
  {who:"JARVIS",text:"Sir? I was in the middle of my report."},
  {who:"LEO",text:"I know, I know. But we're doing something different today. There's someone I wanted to make something special for."},
  {who:"LEO",text:"Not just another present. A little place she can explore, open things, and find some moments that mean something to me."},
  {who:"JARVIS",text:"Understood. A personalized Christmas experience. Shall I initiate the protocol?"},
  {who:"LEO",text:"Yeah. Let's make her Christmas a little more special."},
  {who:"JARVIS",text:"As you wish, sir. Initiating Christmas Protocol."}
];
let dialogueIndex = 0;
function renderDialogue(){
  const line = dialogue[dialogueIndex];
  const isLeo = line.who === "LEO";
  document.getElementById("leo-avatar").classList.toggle("hidden",!isLeo);
  document.querySelector(".pixel-jarvis").style.opacity = isLeo ? ".55" : "1";
  document.querySelector(".speaker").textContent = line.who;
  const target = document.getElementById("dialogue-text");
  target.textContent = ""; let i=0;
  const timer=setInterval(()=>{target.textContent += line.text[i++] || ""; if(i>line.text.length){clearInterval(timer);}},18);
  document.getElementById("next-line").textContent = dialogueIndex === dialogue.length-1 ? "INITIATE ✦" : "CONTINUE ▶";
}
document.getElementById("next-line").addEventListener("click",()=>{
  playUiSound("tap");
  dialogueIndex++;
  if(dialogueIndex>=dialogue.length){revealWorld();return;}
  renderDialogue();
});
function revealWorld(){
  show("world");
  document.getElementById("scene").animate([{opacity:0,transform:"scale(.96)"},{opacity:1,transform:"scale(1)"}],{duration:1200,easing:"ease-out"});
  startSnow();
}
function startSnow(){
  const scene=document.getElementById("scene");
  setInterval(()=>{
    const f=document.createElement("span");f.className="snowflake";f.textContent="✦";
    f.style.left=Math.random()*100+"%";f.style.fontSize=(7+Math.random()*8)+"px";f.style.animationDuration=(5+Math.random()*6)+"s";
    scene.appendChild(f);setTimeout(()=>f.remove(),11000);
  },330);
}

function updateCountdown(){
  const now=new Date();
  let target=new Date(now.getFullYear(),11,25,0,0,0);
  if(now>target) target=new Date(now.getFullYear()+1,11,25,0,0,0);
  let diff=Math.max(0,target-now);
  const units=[Math.floor(diff/86400000),Math.floor(diff/3600000)%24,Math.floor(diff/60000)%60,Math.floor(diff/1000)%60];
  ["days","hours","minutes","seconds"].forEach((id,i)=>document.getElementById(id).textContent=String(units[i]).padStart(2,"0"));
  const final=document.querySelector('[data-gift="final"]');
  const unlocked=now>=new Date(now.getFullYear(),11,25,0,0,0) || (now.getMonth()>11 || (now.getMonth()===11&&now.getDate()>=25));
  final.classList.toggle("unlocked",unlocked);
  document.getElementById("lock-label").textContent=unlocked?"READY TO OPEN":"UNLOCKS ON CHRISTMAS";
}
updateCountdown();setInterval(updateCountdown,1000);

const modal=document.getElementById("modal");
let memoryIndex=0, currentGift="";
function openModal(kicker,title,content,button="KEEP EXPLORING ✦"){
  document.getElementById("modal-kicker").textContent=kicker;
  document.getElementById("modal-title").textContent=title;
  document.getElementById("modal-content").textContent=content;
  document.getElementById("modal-next").textContent=button;
  modal.classList.remove("hidden");
}
document.querySelectorAll(".gift").forEach(g=>{
  g.addEventListener("click",()=>{
    playUiSound("gift");
    currentGift=g.dataset.gift;
    if(currentGift==="memory"){
      memoryIndex=0;showMemory();
    }else if(currentGift==="game"){
      openModal("A LITTLE SIDE QUEST","The rules are simple","Pick a number from 1 to 3 in your head. Each one is a tiny reminder:\n\n1 — The random calls.\n2 — The games we got way too invested in.\n3 — The moments that were special just because it was you.\n\nNo score. No winner. I just hope one of these made you smile.");
    }else if(currentGift==="letter"){
      openModal("SEALED WITH A LITTLE LOVE","A note from Leo",person.letter);
    }else if(currentGift==="final"){
      const now=new Date(), christmas=new Date(now.getFullYear(),11,25);
      if(now<christmas && now.getMonth()===11){
        openModal("NOT QUITE YET","A little patience…","This present is saving its surprise for Christmas Day. Some things are worth waiting for. Come back on December 25. ✨","I'LL BE BACK ✦");
      }else{
        openModal("THE FINAL PRESENT","One last thing…","This is where your ultimate surprise goes. Leo, edit the final present text in script.js when you decide what you want to reveal. ❤️","CLOSE ✦");
      }
    }
  });
});
function showMemory(){
  const m=person.memories[memoryIndex];
  openModal(`MEMORY ${String(memoryIndex+1).padStart(2,"0")} / 03`,m[0],m[1],memoryIndex===2?"CLOSE MEMORY BOX":"NEXT MEMORY →");
  document.getElementById("modal-next").onclick=()=>{
    if(memoryIndex<2){memoryIndex++;showMemory();}else closeModal();
  };
}
function closeModal(){modal.classList.add("hidden");document.getElementById("modal-next").onclick=null;}
document.getElementById("close-modal").addEventListener("click",closeModal);
document.getElementById("modal").addEventListener("click",e=>{if(e.target===modal)closeModal();});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal();});
document.getElementById("modal-next").addEventListener("click",closeModal);

// Soft original ambient music: warm, slow synth chords with occasional bell notes.
// Browsers require a user gesture before audio can start.
let audioContext=null, musicTimer=null, musicOn=false, musicStep=0;
function startAmbient(){
  const AudioCtx=window.AudioContext||window.webkitAudioContext;
  if(!AudioCtx)return;
  audioContext=audioContext||new AudioCtx();
  if(audioContext.state==="suspended")audioContext.resume();
  const master=audioContext.createGain();master.gain.value=.045;master.connect(audioContext.destination);
  const notes=[220,261.63,329.63,392,329.63,261.63,196,246.94];
  function chord(){
    const now=audioContext.currentTime;
    const base=notes[musicStep%notes.length];
    [1,1.25,1.5].forEach((ratio,i)=>{
      const osc=audioContext.createOscillator(),gain=audioContext.createGain();
      osc.type="sine";osc.frequency.value=base*ratio;
      gain.gain.setValueAtTime(0,now);
      gain.gain.linearRampToValueAtTime(i===0?.18:.09,now+1.2);
      gain.gain.exponentialRampToValueAtTime(.001,now+5.5);
      osc.connect(gain);gain.connect(master);osc.start(now);osc.stop(now+5.7);
    });
    if(musicStep%2===0){
      const bell=audioContext.createOscillator(),g=audioContext.createGain();
      bell.type="sine";bell.frequency.value=notes[(musicStep+3)%notes.length]*2;
      g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(.12,now+.04);g.gain.exponentialRampToValueAtTime(.0001,now+2.4);
      bell.connect(g);g.connect(master);bell.start(now);bell.stop(now+2.5);
    }
    musicStep++;
  }
  chord();musicTimer=setInterval(chord,5200);
}
function stopAmbient(){
  if(musicTimer)clearInterval(musicTimer);musicTimer=null;
  if(audioContext){audioContext.close();audioContext=null;}
}
document.getElementById("music-toggle").addEventListener("click",()=>{
  musicOn=!musicOn;
  const button=document.getElementById("music-toggle");
  button.setAttribute("aria-pressed",String(musicOn));
  button.textContent=musicOn?"♫ SOUND ON":"♫ SOUND OFF";
  if(musicOn)startAmbient();else stopAmbient();
});

function playUiSound(kind){
  const AudioCtx=window.AudioContext||window.webkitAudioContext;
  if(!AudioCtx)return;
  const ctx=audioContext||new AudioCtx();
  if(ctx.state==="suspended")ctx.resume();
  const now=ctx.currentTime;
  const notes=kind==="gift"?[523.25,659.25,783.99]:[660,880];
  notes.forEach((freq,i)=>{
    const osc=ctx.createOscillator(),gain=ctx.createGain();
    osc.type=kind==="gift"?"sine":"triangle";
    osc.frequency.setValueAtTime(freq,now+i*.085);
    gain.gain.setValueAtTime(.0001,now+i*.085);
    gain.gain.exponentialRampToValueAtTime(kind==="gift"?.055:.025,now+i*.085+.018);
    gain.gain.exponentialRampToValueAtTime(.0001,now+i*.085+(kind==="gift"?.65:.13));
    osc.connect(gain);gain.connect(ctx.destination);osc.start(now+i*.085);osc.stop(now+i*.085+(kind==="gift"?.7:.16));
  });
  if(!musicOn && !audioContext)setTimeout(()=>ctx.close(),900);
}
