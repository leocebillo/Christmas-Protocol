/* Operation Christmas — the little holiday subsystem. */
const $ = (id) => document.getElementById(id);
const screens = ["boot", "intro", "world"];
const showScreen = (id) => screens.forEach((screen) => $(screen).classList.toggle("hidden", screen !== id));

const bootLines = [
  "POWERING J.A.R.V.I.S. CORE...",
  "Establishing holographic projection link... CONNECTED",
  "Calibrating environmental sensors........ OK",
  "Mapping local atmospheric conditions..... STABLE",
  "Verifying operator credentials........... CONFIRMED",
  "Checking scheduled tasks................. 05 FOUND",
  "Encrypted payload........................ SEALED",
  "<span class='warning'>NOTICE: one instruction requires operator approval.</span>",
  "Running final diagnostics.................",
  "All systems standing by."
];
let bootIndex = 0;
function bootNext() {
  if (bootIndex < bootLines.length) {
    const line = document.createElement("p");
    line.innerHTML = "> " + bootLines[bootIndex++];
    $("boot-lines").appendChild(line);
    $("progress-fill").style.width = `${(bootIndex / bootLines.length) * 100}%`;
    window.setTimeout(bootNext, 760 + (bootIndex % 3) * 190);
  } else {
    window.setTimeout(() => { showScreen("intro"); renderDialogue(); }, 1100);
  }
}
window.setTimeout(bootNext, 950);

// The opening stays deliberately vague. The reveal only happens on the final line.
const dialogue = [
  { who: "JARVIS", text: "Sir, I have detected an item in the queue that does not match any of our usual operations." },
  { who: "JARVIS", text: "Its contents are encrypted. The only instruction is to wait for your signal." },
  { who: "LEO", text: "Yeah, that's intentional. Don't read the details out loud." },
  { who: "JARVIS", text: "Understood. Shall I run a systems check?" },
  { who: "LEO", text: "Check the atmosphere, lights, sound... all of it. Make sure everything's ready." },
  { who: "JARVIS", text: "All systems nominal. I detect five sealed deliveries across four scheduled dates." },
  { who: "LEO", text: "Good. No spoilers. Let's keep the rest classified until the right time." },
  { who: "JARVIS", text: "Acknowledged. Shall I initiate?" },
  { who: "LEO", text: "Alright, Jarvis. Christmas Protocol." },
  { who: "JARVIS", text: "Christmas Protocol accepted. Bringing the environment online." }
];
let dialogueIndex = 0;
let typingTimer = null;
let soundContext = null;
let lastBlipAt = 0;

function getAudioContext() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return null;
  soundContext = soundContext || new AudioContext();
  if (soundContext.state === "suspended") soundContext.resume();
  return soundContext;
}

// Short original 8-bit voice ticks: low, filtered and mechanical for JARVIS;
// brighter and a little rougher for Leo. They are cues, not spoken dialogue.
function voiceBlip(who) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  if (now - lastBlipAt < (who === "LEO" ? 0.065 : 0.085)) return;
  lastBlipAt = now;
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  const isLeo = who === "LEO";
  osc.type = isLeo ? "square" : "triangle";
  osc.frequency.setValueAtTime(isLeo ? 520 : 285, now);
  osc.frequency.exponentialRampToValueAtTime(isLeo ? 390 : 205, now + 0.045);
  filter.type = "lowpass";
  filter.frequency.value = isLeo ? 1850 : 1050;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(isLeo ? 0.025 : 0.018, now + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + (isLeo ? 0.052 : 0.065));
  osc.connect(filter); filter.connect(gain); gain.connect(ctx.destination);
  osc.start(now); osc.stop(now + 0.07);
}

function renderDialogue() {
  const line = dialogue[dialogueIndex];
  const isLeo = line.who === "LEO";
  const stage = document.querySelector(".dialogue-stage");
  const avatar = $("leo-avatar");
  const hud = document.querySelector(".jarvis-hud");
  const speech = $("speech");
  avatar.classList.toggle("hidden", !isLeo);
  avatar.classList.toggle("leo-enter", isLeo && dialogueIndex === 2);
  hud.classList.toggle("hud-attending", isLeo);
  hud.classList.toggle("hud-speaking", !isLeo);
  stage.classList.toggle("leo-speaking", isLeo);
  stage.classList.toggle("jarvis-speaking", !isLeo);
  speech.dataset.speaker = line.who;
  $("speaker-name").textContent = line.who;
  $("speaker-role").textContent = isLeo ? "OPERATOR // LEO" : "PERSONAL ASSISTANT";
  const target = $("dialogue-text");
  target.textContent = "";
  clearInterval(typingTimer);
  let i = 0;
  typingTimer = window.setInterval(() => {
    if (i < line.text.length) {
      target.textContent += line.text[i];
      if (line.text[i] !== " " && i % (isLeo ? 2 : 3) === 0) voiceBlip(line.who);
      i += 1;
    } else {
      clearInterval(typingTimer);
    }
  }, isLeo ? 27 : 31);
  $("next-line").textContent = dialogueIndex === dialogue.length - 1 ? "AUTHORIZE ✦" : "CONTINUE  ▶";
}

$("next-line").addEventListener("click", () => {
  startMusic();
  voiceBlip(dialogue[dialogueIndex].who);
  dialogueIndex += 1;
  if (dialogueIndex >= dialogue.length) revealWorld();
  else renderDialogue();
});

function revealWorld() {
  document.querySelector(".jarvis-hud").classList.remove("hud-speaking", "hud-attending");
  $("intro").classList.add("protocol-shutdown");
  playUiSound("reveal");
  window.setTimeout(() => {
    showScreen("world");
    const scene = $("scene");
    $("world").classList.add("world-awakening");
    scene.classList.add("world-reveal");
    scene.animate(
      [
        { opacity: 0, transform: "scale(.78) translateY(30px)", filter: "blur(15px) brightness(1.8)" },
        { opacity: 1, transform: "scale(1) translateY(0)", filter: "blur(0) brightness(1)" }
      ],
      { duration: 2600, easing: "cubic-bezier(.16,1,.3,1)" }
    );
    startSnow();
    window.setTimeout(() => $("world-leo").classList.add("walk-in"), 2100);
    window.setTimeout(() => $("world").classList.remove("world-awakening"), 3200);
    updateGiftStates();
  }, 1050);
}

let snowStarted = false;
function startSnow() {
  if (snowStarted) return;
  snowStarted = true;
  const scene = $("scene");
  window.setInterval(() => {
    const flake = document.createElement("span");
    flake.className = "snowflake";
    flake.textContent = Math.random() > 0.82 ? "✧" : "•";
    flake.style.left = `${Math.random() * 100}%`;
    flake.style.fontSize = `${5 + Math.random() * 10}px`;
    flake.style.animationDuration = `${6 + Math.random() * 7}s`;
    scene.appendChild(flake);
    window.setTimeout(() => flake.remove(), 14000);
  }, 240);
}

const giftSchedule = [
  { id: "memory", day: 22, date: "TUE · DEC 22", title: "The First Scare", label: "THE FIRST SCARE" },
  { id: "game", day: 23, date: "WED · DEC 23", title: "Player Two", label: "PLAYER TWO" },
  { id: "letter", day: 24, date: "THU · DEC 24", title: "A Note for You", label: "A NOTE FOR YOU" },
  { id: "reasons", day: 24, date: "THU · DEC 24", title: "Little Reasons", label: "LITTLE REASONS" },
  { id: "final", day: 25, date: "FRI · DEC 25", title: "The Last Present", label: "THE LAST PRESENT" }
];
function holidayYear(now = new Date()) {
  return now.getFullYear();
}
function releaseAt(day, now = new Date()) {
  return new Date(holidayYear(now), 11, day, 0, 0, 0, 0);
}
function formatRelease(day) {
  return new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric" }).format(releaseAt(day));
}
function updateCountdown() {
  const now = new Date();
  const isChristmasDay = now.getMonth() === 11 && now.getDate() === 25;
  let target = new Date(now.getFullYear(), 11, 25, 0, 0, 0, 0);
  if (now >= target && !isChristmasDay) target = new Date(now.getFullYear() + 1, 11, 25, 0, 0, 0, 0);
  const diff = isChristmasDay ? 0 : Math.max(0, target - now);
  const units = [
    Math.floor(diff / 86400000),
    Math.floor(diff / 3600000) % 24,
    Math.floor(diff / 60000) % 60,
    Math.floor(diff / 1000) % 60
  ];
  ["days", "hours", "minutes", "seconds"].forEach((id, index) => {
    $(id).textContent = String(units[index]).padStart(2, "0");
  });
  $("countdown-label").textContent = isChristmasDay ? "MERRY CHRISTMAS" : "CHRISTMAS ARRIVES IN";
}
function updateGiftStates() {
  const now = new Date();
  giftSchedule.forEach((item) => {
    const button = document.querySelector(`[data-gift="${item.id}"]`);
    const isAvailable = now >= releaseAt(item.day, now);
    button.classList.toggle("is-locked", !isAvailable);
    button.classList.toggle("is-available", isAvailable);
    const status = button.querySelector(".gift-status");
    status.textContent = isAvailable ? "AVAILABLE" : `OPENS ${item.date}`;
    button.setAttribute("aria-label", isAvailable ? `Open ${item.title}` : `${item.title}, opens ${formatRelease(item.day)}`);
  });
  const final = document.querySelector('[data-gift="final"]');
  final.classList.toggle("unlocked", now >= releaseAt(25, now));
}
updateCountdown();
updateGiftStates();
window.setInterval(() => { updateCountdown(); updateGiftStates(); }, 1000);

const modal = $("modal");
const modalContent = $("modal-content");
let quizIndex = 0;
let quizScore = 0;
let selectedConstellation = -1;
function openModal(kicker, title, content, buttonText = "CLOSE ✦") {
  $("modal-kicker").textContent = kicker;
  $("modal-title").textContent = title;
  modalContent.innerHTML = "";
  if (typeof content === "string") modalContent.textContent = content;
  else modalContent.appendChild(content);
  $("modal-next").textContent = buttonText;
  $("modal-next").disabled = false;
  $("modal-next").onclick = closeModal;
  modal.classList.remove("hidden");
  modal.querySelector(".modal-card").animate(
    [{ opacity: 0, transform: "translateY(22px) scale(.94)" }, { opacity: 1, transform: "none" }],
    { duration: 420, easing: "cubic-bezier(.2,.8,.2,1)" }
  );
}

const littleThings = [
  { name: "Demonology", title: "The first scare", copy: "I still remember our first time playing Demonology while we were on the phone. We were both getting spooked, and then you said, ‘don't leave me.’ I would love to say I stayed brave and protected you, but I ran and closed the door behind me. In your face. I'm still not claiming that was my finest moment." },
  { name: "Fish a FNAF", title: "One more random game", copy: "I liked how we could find the most random game and somehow turn it into a whole evening. Fish a FNAF became one of those little adventures. It wasn't really about the game. It was having you there, laughing and figuring things out together." },
  { name: "The calls", title: "The part I kept", copy: "I remember the times we would try different games just because we wanted an excuse to spend time together on call. Somewhere in all those ordinary moments, you started feeling entirely different from anyone else. I found myself looking forward to you, and that meant more than I knew how to explain." }
];
function showLittleThings() {
  const wrap = document.createElement("div");
  wrap.className = "constellation-panel";
  wrap.innerHTML = `<p class="constellation-intro">Some moments don't look important while they're happening. Tap a signal and see what stayed with me.</p><div class="memory-constellation">${littleThings.map((item, index) => `<button class="memory-node" data-node="${index}"><span>0${index + 1}</span><b>${item.name}</b></button>`).join("")}</div><div class="signal-detail" aria-live="polite"><span class="signal-overline">SELECT A SIGNAL</span><h3>A small thing worth keeping</h3><p>Three little moments are waiting here.</p></div>`;
  const detail = wrap.querySelector(".signal-detail");
  wrap.querySelectorAll(".memory-node").forEach((button) => button.addEventListener("click", () => {
    const item = littleThings[Number(button.dataset.node)];
    wrap.querySelectorAll(".memory-node").forEach((node) => node.classList.toggle("active", node === button));
    detail.innerHTML = `<span class="signal-overline">SIGNAL ${button.dataset.node.padStart(2, "0")}</span><h3>${item.title}</h3><p>${item.copy}</p>`;
    playUiSound("tap");
  }));
  openModal("PERSONAL ARCHIVE · 01", "Little Things", wrap, "THAT WAS NICE ✦");
}

const quizQuestions = [
  { question: "Which game did we play when we first got spooked together?", answers: ["Demonology", "Fish a FNAF", "High Rise Rush"], correct: 0, response: "Yep. A brave team, right up until someone said ‘don't leave me.’" },
  { question: "What did I do after you said ‘don't leave me’?", answers: ["Stayed to protect you", "Ran and shut the door in your face", "Paused the game and made tea"], correct: 1, response: "I know. Absolutely heroic behaviour from me. I'll never live that one down." },
  { question: "What was special about finding random games together?", answers: ["We were trying to set a world record", "The games were always amazing", "It gave us another reason to spend time on call"], correct: 2, response: "Exactly. The game was just the excuse. Getting to spend that time together was the good part." }
];
function showQuiz() {
  const question = quizQuestions[quizIndex];
  $("modal-kicker").textContent = `SIDE QUEST · ${quizIndex + 1} / ${quizQuestions.length}`;
  $("modal-title").textContent = "How well do you remember our side quests?";
  modalContent.innerHTML = `<div class="quiz-card"><p class="quiz-question">${question.question}</p><div class="quiz-answers">${question.answers.map((answer, index) => `<button class="quiz-answer" data-answer="${index}">${answer}</button>`).join("")}</div><p class="quiz-feedback" aria-live="polite"></p></div>`;
  $("modal-next").textContent = "CHOOSE AN ANSWER";
  $("modal-next").disabled = true;
  modalContent.querySelectorAll(".quiz-answer").forEach((button) => button.addEventListener("click", () => {
    if (modalContent.querySelector(".quiz-answer:disabled")) return;
    const chosen = Number(button.dataset.answer);
    const correct = chosen === question.correct;
    if (correct) quizScore += 1;
    modalContent.querySelectorAll(".quiz-answer").forEach((answer, index) => {
      answer.disabled = true;
      if (index === question.correct) answer.classList.add("is-correct");
      else if (index === chosen) answer.classList.add("is-wrong");
    });
    modalContent.querySelector(".quiz-feedback").textContent = `${correct ? "You got it. " : "Not quite — "}${question.response}`;
    $("modal-next").disabled = false;
    $("modal-next").textContent = quizIndex === quizQuestions.length - 1 ? "SEE YOUR RESULT ✦" : "NEXT QUESTION →";
    playUiSound(correct ? "success" : "tap");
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
  const paper = document.createElement("div");
  paper.className = "letter-paper";
  paper.innerHTML = `<div class="letter-rule">✦ &nbsp; A LITTLE NOTE &nbsp; ✦</div><p>I don't think you always realise how much the little things can mean to someone. The random games, the calls that ran on, the moments where we were both laughing or getting scared over something on a screen — I kept more of those moments than you might think.</p><p>I still smile thinking about Demonology and your “don't leave me,” especially because my response was to abandon you and shut the door. Very dependable of me.</p><p>But honestly, I loved that we could make an evening out of almost anything. I liked getting to know you, hearing about your day, finding another game to try, and having someone I genuinely wanted to spend more time with.</p><p>You're different to me, Riah. I'm glad we crossed paths, and I hope you never feel like the little things you do go unnoticed. I hope this gives you a reason to smile today.</p><div class="letter-signoff">With care,<br><span>Leo ♡</span></div>`;
  openModal("SEALED WITH A LITTLE LOVE", "A note for you", paper, "FOLD THE NOTE ✦");
}
function showFinalGift() {
  const final = document.createElement("div");
  final.className = "christmas-reveal-note";
  final.innerHTML = `<div class="final-star">✧</div><p>Riah, I hope Christmas brings you the kind of happiness that stays with you after the lights come down. I hope the next year gives you new places to see, games to get ridiculously invested in, people who make you laugh, and quiet days where everything feels a little lighter.</p><p>Thank you for the calls, the random games, the scares, the laughs, and all the time we chose to spend together. I don't want to turn this into some huge speech. I just want you to know that you became someone I genuinely look forward to, and that the moments we've shared have a place with me.</p><p>If this little world did one thing, I hope it reminded you that you're appreciated, that you deserve good things, and that there are people who are glad you're here.</p><p>And for the record: next time we play something scary, I might actually stay in the room. No promises.</p><div class="letter-signoff">Merry Christmas,<br><span>Leo ♡</span></div>`;
  openModal("DECEMBER 25 · FINAL DELIVERY", "Merry Christmas", final, "KEEP THIS ONE ✦");
}


function showLittleReasons() {
  const reasons = [
    ["Your laugh", "Because it can turn a completely ordinary moment into one I want to remember."],
    ["Your company", "Because even a random game feels like a good plan when we're playing it together."],
    ["Your little phrases", "Because some things you say stick in my head and randomly make me smile later."],
    ["Your curiosity", "Because you're always up for finding something new, even if it turns out to be chaos."],
    ["Just being you", "Because you don't have to do anything extraordinary to be someone worth appreciating."]
  ];
  const panel = document.createElement("div");
  panel.className = "reasons-panel";
  panel.innerHTML = `<p class="reasons-intro">A few little things. Open whichever star you like.</p><div class="reason-list">${reasons.map((item, index) => `<button class="reason-card" data-reason="${index}"><span>✦</span><b>${item[0]}</b><i>tap to reveal</i></button>`).join("")}</div><div class="reason-detail" aria-live="polite">Pick a star. There's no wrong order.</div>`;
  const detail = panel.querySelector(".reason-detail");
  panel.querySelectorAll(".reason-card").forEach((button) => button.addEventListener("click", () => {
    const [heading, copy] = reasons[Number(button.dataset.reason)];
    button.classList.add("revealed");
    button.querySelector("i").textContent = "FOUND";
    detail.innerHTML = `<strong>${heading}</strong><p>${copy}</p>`;
    playUiSound("success");
  }));
  openModal("BONUS DELIVERY · 04B", "Little Reasons", panel, "KEEP THESE ✦");
}

function closeModal() {
  modal.classList.add("hidden");
  $("modal-next").disabled = false;
  $("modal-next").onclick = null;
}
function showLockedGift(item) {
  const release = releaseAt(item.day);
  const date = formatRelease(item.day);
  const message = document.createElement("div");
  message.className = "locked-delivery";
  message.innerHTML = `<div class="locked-icon">◈</div><p>This delivery is still sealed.</p><p class="locked-date">SCHEDULED RELEASE · ${date.toUpperCase()}</p><p>Come back on the day. Some things are better opened at the right moment.</p>`;
  openModal("DELIVERY QUEUED", "Not quite yet", message, "I'LL COME BACK ✦");
  const remaining = Math.max(0, release - new Date());
  const wait = document.createElement("p");
  wait.className = "locked-countdown";
  wait.textContent = remaining < 86400000 ? "Opening soon." : `A little more waiting — ${Math.ceil(remaining / 86400000)} day${Math.ceil(remaining / 86400000) === 1 ? "" : "s"} to go.`;
  message.appendChild(wait);
}

document.querySelectorAll(".gift").forEach((gift) => {
  gift.addEventListener("click", () => {
    if (gift.classList.contains("opening")) return;
    startMusic();
    const item = giftSchedule.find((entry) => entry.id === gift.dataset.gift);
    if (!item) return;
    if (new Date() < releaseAt(item.day)) { showLockedGift(item); return; }
    playUiSound("gift");
    gift.classList.remove("opened");
    gift.classList.add("opening");
    const flash = $("gift-flash");
    flash.classList.remove("flash");
    void flash.offsetWidth;
    flash.classList.add("flash");
    window.setTimeout(() => {
      gift.classList.remove("opening");
      gift.classList.add("opened");
      if (item.id === "memory") showLittleThings();
      else if (item.id === "game") { quizIndex = 0; quizScore = 0; showQuiz(); }
      else if (item.id === "letter") showLetter();
      else if (item.id === "reasons") showLittleReasons();
      else showFinalGift();
    }, 850);
  });
});

$("close-modal").addEventListener("click", closeModal);
modal.addEventListener("click", (event) => { if (event.target === modal) closeModal(); });
document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeModal(); });

const music = $("christmas-music");
let musicStarted = false;
let musicOn = true;
async function startMusic() {
  if (musicStarted && !music.paused) return;
  music.volume = 0.38;
  try {
    await music.play();
    musicStarted = true;
    musicOn = true;
    updateMusicButton();
  } catch (_) {
    musicStarted = false;
    musicOn = false;
    updateMusicButton();
  }
}
function updateMusicButton() {
  const button = $("music-toggle");
  button.textContent = musicOn ? "♫ SOUND ON" : "♫ SOUND OFF";
  button.setAttribute("aria-pressed", String(musicOn));
}
$("music-toggle").addEventListener("click", async () => {
  if (!musicStarted || music.paused) {
    await startMusic();
    return;
  }
  musicOn = !musicOn;
  if (musicOn) await startMusic();
  else music.pause();
  updateMusicButton();
});
window.addEventListener("load", () => {
  music.volume = 0.38;
  music.play().then(() => { musicStarted = true; musicOn = true; updateMusicButton(); }).catch(() => {
    musicOn = false;
    updateMusicButton();
  });
}, { once: true });

function playUiSound(kind) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const patterns = {
    tap: [659, 784],
    gift: [523, 659, 784, 1047],
    reveal: [392, 523, 659, 784, 1047],
    success: [523, 659, 784, 988]
  };
  (patterns[kind] || patterns.tap).forEach((frequency, index) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(frequency, now + index * 0.075);
    gain.gain.setValueAtTime(0.0001, now + index * 0.075);
    gain.gain.exponentialRampToValueAtTime(kind === "reveal" ? 0.025 : 0.018, now + index * 0.075 + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.075 + 0.28);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(now + index * 0.075); osc.stop(now + index * 0.075 + 0.3);
  });
}
