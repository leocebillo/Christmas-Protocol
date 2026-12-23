/* Operation Christmas */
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
const modalContent = $("modal-content");
let memoryIndex = 0, currentGift = "";
const memoryPages = [
  { date: "A CALL THAT STUCK", title: "High Rise Rush", copy: "I told you I didn't really play new games. Then we played High Rise Rush together, and somehow I started opening it whenever I had time to pass — because it reminded me of you.", note: "Funny how a random game can become a little reminder of someone." },
  { date: "ONE OF THOSE NIGHTS", title: "Running around in UBG", copy: "We called, played UBG, talked about whatever came to mind, ran around and fought other players. Nothing had to be planned. I just liked spending that time with you.", note: "It didn't need to be a big moment to become one I kept." },
  { date: "THE LITTLE THINGS", title: "A feeling I didn't expect", copy: "Somewhere between the ordinary messages and everyday conversations, you made me feel something I hadn't felt in a long time — and something entirely new.", note: "This one is hard to put into words, but I didn't want to leave it out." }
];

function openModal(kicker, title, content, button = "KEEP EXPLORING ✦") {
  $("modal-kicker").textContent = kicker;
  $("modal-title").textContent = title;
  modalContent.textContent = content;
  $("modal-next").textContent = button;
  $("modal-next").onclick = closeModal;
  modal.classList.remove("hidden");
  modal.querySelector(".modal-card").animate(
    [{ opacity: 0, transform: "translateY(22px) scale(.94)" }, { opacity: 1, transform: "none" }],
    { duration: 420, easing: "cubic-bezier(.2,.8,.2,1)" }
  );
}

function showMemory() {
  const page = memoryPages[memoryIndex];
  $("modal-kicker").textContent = `MEMORY ALBUM · ${String(memoryIndex + 1).padStart(2, "0")} / 03`;
  $("modal-title").textContent = page.title;
  modalContent.innerHTML = `
    <div class="scrapbook-page">
      <div class="scrapbook-date">${page.date}</div>
      <div class="scrapbook-stamp">✦</div>
      <p>${page.copy}</p>
      <div class="scrapbook-note">${page.note}</div>
      <div class="page-number">${String(memoryIndex + 1).padStart(2, "0")}</div>
    </div>`;
  $("modal-next").textContent = memoryIndex === memoryPages.length - 1 ? "CLOSE THE ALBUM" : "TURN THE PAGE →";
  $("modal-next").onclick = () => {
    if (memoryIndex < memoryPages.length - 1) {
      const pageElement = modalContent.querySelector(".scrapbook-page");
      pageElement.classList.add("page-turn");
      setTimeout(() => { memoryIndex += 1; showMemory(); }, 220);
    } else closeModal();
  };
  modal.classList.remove("hidden");
}

const quizQuestions = [
  { question: "Which game did I start opening when I had time to pass?", answers: ["High Rise Rush", "UBG", "A game of chess"], correct: 0, response: "Exactly. I started playing it because it reminded me of our call." },
  { question: "What did our UBG calls usually turn into?", answers: ["A serious tournament", "Talking, running around and fighting players", "A cooking lesson"], correct: 1, response: "That was the fun of it. We could just be silly and enjoy the call." },
  { question: "What made those ordinary messages matter?", answers: ["The perfect timing", "A long checklist", "You made me feel something new"], correct: 2, response: "That's the one. Sometimes the little things say the most." }
];
let quizIndex = 0, quizScore = 0;
function showQuiz() {
  const q = quizQuestions[quizIndex];
  $("modal-kicker").textContent = `A LITTLE SIDE QUEST · ${quizIndex + 1} / ${quizQuestions.length}`;
  $("modal-title").textContent = "How well do you remember?";
  modalContent.innerHTML = `<div class="quiz-card"><p class="quiz-question">${q.question}</p><div class="quiz-answers">${q.answers.map((answer, i) => `<button class="quiz-answer" data-answer="${i}">${answer}</button>`).join("")}</div><p class="quiz-feedback" aria-live="polite"></p></div>`;
  $("modal-next").textContent = "CHOOSE AN ANSWER";
  $("modal-next").disabled = true;
  modalContent.querySelectorAll(".quiz-answer").forEach(button => button.addEventListener("click", () => {
    if (modalContent.querySelector(".quiz-answer[disabled]")) return;
    const chosen = Number(button.dataset.answer);
    const correct = chosen === q.correct;
    if (correct) quizScore += 1;
    modalContent.querySelectorAll(".quiz-answer").forEach((answer, index) => {
      answer.disabled = true;
      if (index === q.correct) answer.classList.add("is-correct");
      else if (index === chosen) answer.classList.add("is-wrong");
    });
    modalContent.querySelector(".quiz-feedback").textContent = (correct ? "You got it. " : "Not quite — ") + q.response;
    $("modal-next").disabled = false;
    $("modal-next").textContent = quizIndex === quizQuestions.length - 1 ? "SEE YOUR RESULT ✦" : "NEXT QUESTION →";
  }));
  $("modal-next").onclick = () => {
    if (quizIndex < quizQuestions.length - 1) { quizIndex += 1; showQuiz(); }
    else showQuizResult();
  };
  modal.classList.remove("hidden");
}
function showQuizResult() {
  $("modal-kicker").textContent = "SIDE QUEST COMPLETE";
  $("modal-title").textContent = "You made it through ✦";
  modalContent.innerHTML = `<div class="quiz-result"><div class="result-stars">${"✦ ".repeat(quizScore || 1)}</div><p>You remembered <strong>${quizScore} of ${quizQuestions.length}</strong>.</p><p>The score was never the point. I just wanted you to revisit a few little moments and hopefully smile.</p></div>`;
  $("modal-next").disabled = false;
  $("modal-next").textContent = "PLAY AGAIN";
  $("modal-next").onclick = () => { quizIndex = 0; quizScore = 0; showQuiz(); };
}

function showLetter() {
  $("modal-kicker").textContent = "SEALED WITH A LITTLE LOVE";
  $("modal-title").textContent = "A note from Leo";
  modalContent.innerHTML = `<div class="letter-paper"><div class="letter-rule">✦ &nbsp; A LITTLE NOTE &nbsp; ✦</div><p>I wanted to make you a little place you could visit and find pieces of the moments that stayed with me.</p><p>Some memories are big. Some are just us playing a random game, talking, or finding a reason to stay on the call a little longer. But the small ones count too.</p><p>I'm glad those moments happened, and I'm glad our paths crossed. I hope this little world gives you a reason to smile whenever you visit it.</p><div class="letter-signoff">With care,<br><span>Leo ♡</span></div></div>`;
  $("modal-next").textContent = "FOLD THE NOTE ✦";
  $("modal-next").onclick = closeModal;
  modal.classList.remove("hidden");
}

function closeModal() {
  modal.classList.add("hidden");
  $("modal-next").disabled = false;
  $("modal-next").onclick = null;
}

 document.querySelectorAll(".gift").forEach(gift => {
  gift.addEventListener("click", () => {
    if (gift.classList.contains("opening")) return;
    startMusic();
    playUiSound("gift");
    currentGift = gift.dataset.gift;
    const isFinal = currentGift === "final";
    const now = new Date();
    const unlocked = now.getMonth() === 11 && now.getDate() >= 25;
    if (isFinal && !unlocked) {
      openModal("SAVED FOR DECEMBER 25", "This one is still wrapped", "I wanted to keep one surprise just for Christmas Day. No peeking yet — this little golden box is staying tied up until then. Come back when the day arrives. ✨", "I'LL COME BACK ✦");
      return;
    }
    gift.classList.remove("opened");
    gift.classList.add("opening");
    const flash = $("gift-flash");
    flash.classList.remove("flash");
    void flash.offsetWidth;
    flash.classList.add("flash");
    setTimeout(() => {
      gift.classList.remove("opening");
      gift.classList.add("opened");
      if (currentGift === "memory") { memoryIndex = 0; showMemory(); }
      else if (currentGift === "game") { quizIndex = 0; quizScore = 0; showQuiz(); }
      else if (currentGift === "letter") showLetter();
      else if (currentGift === "final") openModal("THE CHRISTMAS PRESENT", "One last thing…", "This is where your Christmas Day surprise will go. Add the final video, message or experience here when you decide what you want her to open. ❤️", "CLOSE ✦");
    }, 900);
  });
});

$("close-modal").addEventListener("click", closeModal);
modal.addEventListener("click", event => { if (event.target === modal) closeModal(); });
document.addEventListener("keydown", event => { if (event.key === "Escape") closeModal(); });
/* Holiday recording: We Wish You a Merry Christmas, instrumental arrangement. */
const music = $("christmas-music");
let musicStarted = false, musicOn = true;
async function startMusic() {
  if (musicStarted) return;
  music.volume = 0.42;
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
window.addEventListener("load", () => { music.volume = 0.42; music.play().then(() => { musicStarted = true; updateMusicButton(); }).catch(() => {}); }, { once: true });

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
