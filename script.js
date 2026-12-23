/* OPERATION CHRISTMAS — cinematic Christmas world edition */
const person = {
  displayName: "",
  memories: [
    ["High Rise Rush", "That one call when we played High Rise Rush, even though I told you I don't really play new games. Somehow it became one of those games I'd open just to pass time — and I'd end up thinking of you."],
    ["UBG nights", "Those calls where we'd play UBG, talk about absolutely anything, or just run around fighting everybody. Nothing complicated. I just liked being there with you."],
    ["A feeling I hadn't met before", "Even in the middle of ordinary texts, you made me feel something I hadn't felt in a long time — and something completely new. I don't think you realize how much that means."]
  ],
  letter: "I wanted to make you a little place you could visit and find pieces of the moments that stayed with me. Some memories are big, some are just us playing a random game or talking. But the small ones count too. I'm really glad our paths crossed. — Leo"
};

document.title = "Operation Christmas";
const screens = ["boot", "intro", "world"];
const show = id => screens.forEach(s => document.getElementById(s).classList.toggle("hidden", s !== id));
const $ = id => document.getElementById(id);

const bootLines = [
  "POWERING J.A.R.V.I.S. CORE...",
  "Establishing holographic projection link... CONNECTED",
  "Calibrating environmental sensors........ OK",
  "Mapping local atmospheric conditions..... SNOW DETECTED",
  "Loading seasonal subroutines.............",
  "Christmas lights controller.............. ONLINE",
  "Encrypted memory archive................. UNLOCKED",
  "<span class='warning'>NOTICE: unusual emotional activity detected.</span>",
  "Cross-referencing sentimental anomalies..",
  "Preparing personal report................ READY",
  "Awaiting operator authorization..."
];
let bootIndex = 0;
function bootNext() {
  if (bootIndex < bootLines.length) {
    const p = document.createElement("p");
    p.innerHTML = "> " + bootLines[bootIndex++];
    $("boot-lines").appendChild(p);
    $("progress-fill").style.width = `${bootIndex / bootLines.length * 100}%`;
    setTimeout(bootNext, 720 + (bootIndex % 3) * 170);
  } else setTimeout(() => { show("intro"); renderDialogue(); }, 1450);
}
setTimeout(bootNext, 1100);

const dialogue = [
  { who: "JARVIS", text: "Good evening. I have prepared your Christmas report. Several important developments require your attention." },
  { who: "JARVIS", text: "First, the seasonal forecast predicts snow, a high probability of festive cheer, and—" },
  { who: "LEO", text: "AYO, JARVIS. HOLD ON." },
  { who: "JARVIS", text: "Sir? I was in the middle of my report." },
  { who: "LEO", text: "I know, I know. But we're doing something different today. There's someone I wanted to make something special for." },
  { who: "LEO", text: "Not just another present. A little place she can explore, open things, and find some moments that mean something to me." },
  { who: "JARVIS", text: "Understood. A personalized Christmas experience. Shall I initiate the protocol?" },
  { who: "LEO", text: "Yeah. Let's make her Christmas a little more special." },
  { who: "JARVIS", text: "As you wish, sir. Initiating Christmas Protocol." }
];
let dialogueIndex = 0, typingTimer = null;
function renderDialogue() {
  const line = dialogue[dialogueIndex];
  const isLeo = line.who === "LEO";
  const avatar = $("leo-avatar"), hud = document.querySelector(".jarvis-hud");
  avatar.classList.toggle("hidden", !isLeo);
  avatar.classList.toggle("leo-enter", isLeo && dialogueIndex === 2);
  hud.classList.toggle("hud-attending", isLeo);
  hud.classList.toggle("hud-speaking", !isLeo);
  document.querySelector(".speaker").textContent = line.who;
  const target = $("dialogue-text");
  target.textContent = "";
  clearInterval(typingTimer);
  let i = 0;
  typingTimer = setInterval(() => {
    target.textContent += line.text[i++] || "";
    if (i > line.text.length) clearInterval(typingTimer);
  }, 22);
  $("next-line").textContent = dialogueIndex === dialogue.length - 1 ? "INITIATE ✦" : "CONTINUE ▶";
}
$("next-line").addEventListener("click", () => {
  startMusic();
  playUiSound("tap");
  dialogueIndex++;
  if (dialogueIndex >= dialogue.length) { revealWorld(); return; }
  renderDialogue();
});

function revealWorld() {
  document.querySelector(".jarvis-hud").classList.remove("hud-speaking", "hud-attending");
  $("intro").classList.add("protocol-shutdown");
  setTimeout(() => {
    show("world");
    const world = $("world"), scene = $("scene");
    world.classList.add("world-awakening");
    scene.classList.add("world-reveal");
    scene.animate(
      [{ opacity: 0, transform: "scale(.78) translateY(30px)", filter: "blur(15px) brightness(1.8)" },
       { opacity: 1, transform: "scale(1) translateY(0)", filter: "blur(0) brightness(1)" }],
      { duration: 2600, easing: "cubic-bezier(.16,1,.3,1)" }
    );
    startSnow();
    setTimeout(() => { $("world-leo").classList.add("walk-in"); }, 2100);
    setTimeout(() => world.classList.remove("world-awakening"), 3200);
  }, 1050);
}
let snowStarted = false;
function startSnow() {
  if (snowStarted) return;
  snowStarted = true;
  const scene = $("scene");
  setInterval(() => {
    const f = document.createElement("span");
    f.className = "snowflake"; f.textContent = Math.random() > .8 ? "✧" : "•";
    f.style.left = Math.random() * 100 + "%";
    f.style.fontSize = (5 + Math.random() * 10) + "px";
    f.style.animationDuration = (6 + Math.random() * 7) + "s";
    scene.appendChild(f); setTimeout(() => f.remove(), 14000);
  }, 240);
}

function updateCountdown() {
  const now = new Date();
  let target = new Date(now.getFullYear(), 11, 25, 0, 0, 0);
  if (now >= target) target = new Date(now.getFullYear() + 1, 11, 25, 0, 0, 0);
  const diff = Math.max(0, target - now);
  const units = [Math.floor(diff / 86400000), Math.floor(diff / 3600000) % 24, Math.floor(diff / 60000) % 60, Math.floor(diff / 1000) % 60];
  ["days", "hours", "minutes", "seconds"].forEach((id, i) => $(id).textContent = String(units[i]).padStart(2, "0"));
  const final = document.querySelector('[data-gift="final"]');
  const unlocked = now.getMonth() === 11 && now.getDate() >= 25;
  final.classList.toggle("unlocked", unlocked);
  $("lock-label").textContent = unlocked ? "READY TO OPEN" : "UNLOCKS ON CHRISTMAS";
}
updateCountdown(); setInterval(updateCountdown, 1000);

const modal = $("modal");
let memoryIndex = 0, currentGift = "";
function openModal(kicker, title, content, button = "KEEP EXPLORING ✦") {
  $("modal-kicker").textContent = kicker;
  $("modal-title").textContent = title;
  $("modal-content").textContent = content;
  $("modal-next").textContent = button;
  modal.classList.remove("hidden");
  modal.querySelector(".modal-card").animate([{ opacity: 0, transform: "translateY(22px) scale(.94)" }, { opacity: 1, transform: "none" }], { duration: 420, easing: "cubic-bezier(.2,.8,.2,1)" });
}
document.querySelectorAll(".gift").forEach(gift => {
  gift.addEventListener("click", () => {
    if (gift.classList.contains("opening")) return;
    startMusic(); playUiSound("gift");
    gift.classList.remove("opened"); gift.classList.add("opening");
    const flash = $("gift-flash"); flash.classList.remove("flash"); void flash.offsetWidth; flash.classList.add("flash");
    currentGift = gift.dataset.gift;
    setTimeout(() => {
      gift.classList.remove("opening"); gift.classList.add("opened");
      if (currentGift === "memory") { memoryIndex = 0; showMemory(); }
      else if (currentGift === "game") openModal("A LITTLE SIDE QUEST", "The rules are simple", "Pick a number from 1 to 3 in your head. Each one is a tiny reminder:\n\n1 — The random calls.\n2 — The games we got way too invested in.\n3 — The moments that were special just because it was you.\n\nNo score. No winner. I just hope one of these made you smile.");
      else if (currentGift === "letter") openModal("SEALED WITH A LITTLE LOVE", "A note from Leo", person.letter);
      else if (currentGift === "final") {
        const now = new Date(), unlocked = now.getMonth() === 11 && now.getDate() >= 25;
        if (!unlocked) openModal("NOT QUITE YET", "A little patience…", "This present is saving its surprise for Christmas Day. Some things are worth waiting for. Come back on December 25. ✨", "I'LL BE BACK ✦");
        else openModal("THE FINAL PRESENT", "One last thing…", "This is where your ultimate surprise goes. Leo, edit the final present text in script.js when you decide what you want to reveal. ❤️", "CLOSE ✦");
      }
    }, 1050);
  });
});
function showMemory() {
  const memory = person.memories[memoryIndex];
  openModal(`MEMORY ${String(memoryIndex + 1).padStart(2, "0")} / 03`, memory[0], memory[1], memoryIndex === 2 ? "CLOSE MEMORY BOX" : "NEXT MEMORY →");
  $("modal-next").onclick = () => { if (memoryIndex < 2) { memoryIndex++; showMemory(); } else closeModal(); };
}
function closeModal() { modal.classList.add("hidden"); $("modal-next").onclick = null; }
$("close-modal").addEventListener("click", closeModal);
modal.addEventListener("click", event => { if (event.target === modal) closeModal(); });
document.addEventListener("keydown", event => { if (event.key === "Escape") closeModal(); });
$("modal-next").addEventListener("click", closeModal);

/* Original 45-second Christmas waltz. The composed stereo recording layers a
   piano-like melody, warm string harmony, celesta bells and a moving bass line. */
const music = $("christmas-music");
let musicStarted = false, musicOn = true;
async function startMusic() {
  if (musicStarted) return;
  music.volume = 0.72;
  try {
    await music.play();
    musicStarted = true; musicOn = true; updateMusicButton();
  } catch (_) {
    // Browser autoplay policy: the next explicit user gesture will retry.
    musicStarted = false;
  }
}
function updateMusicButton() {
  const button = $("music-toggle");
  button.textContent = musicOn ? "♫ SOUND ON" : "♫ SOUND OFF";
  button.setAttribute("aria-pressed", String(musicOn));
}
$("music-toggle").addEventListener("click", async () => {
  if (!musicStarted) { await startMusic(); return; }
  musicOn = !musicOn;
  if (musicOn) { try { await music.play(); } catch (_) { musicOn = false; } }
  else music.pause();
  updateMusicButton();
});
// A best-effort autoplay attempt; the intro's first click is the reliable fallback.
window.addEventListener("load", () => { music.volume = 0.72; music.play().then(() => { musicStarted = true; updateMusicButton(); }).catch(() => {}); }, { once: true });

let sfxContext;
function playUiSound(kind) {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;
  sfxContext = sfxContext || new AudioCtx();
  if (sfxContext.state === "suspended") sfxContext.resume();
  const now = sfxContext.currentTime;
  const notes = kind === "gift" ? [72, 76, 79, 84, 88] : [76, 79];
  notes.forEach((note, index) => {
    const osc = sfxContext.createOscillator(), gain = sfxContext.createGain();
    osc.type = "sine"; osc.frequency.value = 440 * Math.pow(2, (note - 69) / 12);
    gain.gain.setValueAtTime(.0001, now + index * .065);
    gain.gain.exponentialRampToValueAtTime(kind === "gift" ? .045 : .018, now + index * .065 + .018);
    gain.gain.exponentialRampToValueAtTime(.0001, now + index * .065 + (kind === "gift" ? .7 : .18));
    osc.connect(gain); gain.connect(sfxContext.destination);
    osc.start(now + index * .065); osc.stop(now + index * .065 + .75);
  });
}
