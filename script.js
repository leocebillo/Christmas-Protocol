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

// Private owner preview: add ?director=1 to the URL to inspect every delivery.
const directorMode = new URLSearchParams(window.location.search).get("director") === "1";
if (directorMode) {
  const directorButton = $("director-preview");
  directorButton.classList.remove("hidden");
  directorButton.addEventListener("click", openDirectorPanel);
}
function openDirectorPanel() {
  const panel = document.createElement("div");
  panel.className = "director-panel";
  panel.innerHTML = `<p class="director-eyebrow">PRIVATE OPERATOR CONSOLE</p><h3>Delivery preview</h3><p>Preview any present without changing its public release date.</p><div class="director-actions">${giftSchedule.map((item) => `<button type="button" data-preview-gift="${item.id}"><b>${item.title}</b><small>${item.date}</small></button>`).join("")}</div><button class="director-dialogue" type="button">REPLAY INTRO DIALOGUE</button>`;
  panel.querySelectorAll("[data-preview-gift]").forEach((button) => button.addEventListener("click", () => {
    closeModal();
    const id = button.dataset.previewGift;
    playUiSound("gift");
    launchGift(id, true);
  }));
  panel.querySelector(".director-dialogue").addEventListener("click", () => {
    closeModal(); dialogueIndex = 0; showScreen("intro"); renderDialogue();
  });
  openModal("OPERATOR ACCESS · PRIVATE", "All deliveries", panel, "CLOSE CONSOLE");
}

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
  final.className = "christmas-reveal-note personal-finale";
  final.innerHTML = `<div class="final-star">✧</div>
    <p>We spent 5 months tg and I screwed it all up by saying something I still regret. Everyday we aren’t otp, everyday I don’t get to spend with you, every time I don’t see your smile, hear your laugh, or get to be the one you smile about—hurts. Even after breaking up, I haven’t loved you less. I know you say I’m an asshole or think I’m a douche, but I guess I just fell back to hating myself and took it out on you.. constantly. You genuinely seem to think I don’t love you or don’t feel the same about you anymore, well this should be proof I do love. I spent 3 days perfecting this as best as I could for you and I genuinely hope you love it because it’s made from scratch by me. I do love you Riah, I care about you Riah, I regret being the reason we broke up, I regret every bad I’ve done to you.</p>
    <p>I miss the small, ordinary parts most: hearing your voice, getting distracted in the middle of a game because we started laughing, telling you something random because you were the person I wanted to tell. I miss having you close in all those little ways that probably looked unremarkable from the outside but meant everything to me.</p>
    <p>I know a message or a pretty little Christmas world can't undo the things I said or the ways I made you feel. I don't expect it to. I just wanted to make something with care, to say what I haven't always known how to say properly, and to remind you that the good memories were real to me. You were never just another person to pass the time with.</p>
    <p>You deserve patience, softness, honesty, and someone who makes you feel safe being yourself. I wish I had given you more of that when it mattered. I'm trying to understand where I went wrong instead of making excuses for it. If there's ever room for us to find our way back to something good, I'd be grateful to take it slowly and show you through my actions. And if all you take from this is a smile today, I hope it's a big one.</p>
    <p>Thank you for being Riah. For your laugh, your little habits, your company, the games, the calls, the chaos, and every moment that became a favourite without either of us planning it. I still think you're incredibly special, and I hope life is gentle with you. You deserve so many lovely things.</p>

    <p>And I keep thinking about how nice it was to spend time with you, especially those nights that somehow turned into early mornings. Even when we honestly should have been asleep, I never minded staying up because it meant I got more time with you. The nights we fell asleep together on call are some of the most comforting memories I have. Having you there made everything feel calmer; you honestly felt like the cure to my insomnia. I could have had the busiest mind in the world, but hearing you nearby made it easier to settle down.</p>
    <p>I miss the closeness too — not just the physical side, but the trust and affection that made it feel like ours. When we shared intimate moments, it was never just about pleasure or lust to me. It meant something because it was with you, because I cared about you, and because I felt safe being that close. I wasn't used to being that open or playful in that way, but you made it feel natural and special. I admire you in every sense, including how beautiful I find you, but what made those moments matter was that it was <em>you</em>. The chemistry, the little ways you knew how to get under my skin, the way you could make me miss you even more afterwards — none of that could be replaced by someone else. I still feel that pull toward you, but more than anything I miss the tenderness and connection underneath it.</p>
    <p>I don't want these words to make you feel pressured or responsible for how I feel. I just wanted to be honest about what our time meant to me. You were comfort, excitement, laughter, affection and a person I wanted beside me at the end of the day. I hope I can show you more care and consistency than I did before, whatever happens next.</p>
    <div class="letter-signoff">Merry Christmas, Riah.<br><span>With all my care, Leo ♡</span></div>`;
  openModal("DECEMBER 25 · FINAL DELIVERY", "For you, Riah", final, "KEEP THIS ONE ✦");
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

function launchGift(id, preview = false) {
  const item = giftSchedule.find((entry) => entry.id === id);
  if (!item) return;
  if (!preview && new Date() < releaseAt(item.day)) { showLockedGift(item); return; }
  const gift = document.querySelector(`[data-gift="${id}"]`);
  const scene = $("scene");
  if (gift) {
    gift.classList.remove("opened", "opening");
    void gift.offsetWidth;
    gift.classList.add("opening");
  }
  scene.classList.remove("cinematic-opening");
  void scene.offsetWidth;
  scene.classList.add("cinematic-opening");
  const flash = $("gift-flash");
  flash.classList.remove("flash"); void flash.offsetWidth; flash.classList.add("flash");
  createGiftSparkles(scene);
  playUiSound("gift");
  window.setTimeout(() => {
    if (gift) { gift.classList.remove("opening"); gift.classList.add("opened"); }
    if (id === "memory") showLittleThings();
    else if (id === "game") { quizIndex = 0; quizScore = 0; showQuiz(); }
    else if (id === "letter") showLetter();
    else if (id === "reasons") showLittleReasons();
    else showFinalGift();
    scene.classList.remove("cinematic-opening");
  }, 1900);
}
function createGiftSparkles(scene) {
  const layer = document.createElement("div");
  layer.className = "gift-sparkle-layer";
  for (let i = 0; i < 34; i += 1) {
    const spark = document.createElement("i");
    spark.style.setProperty("--x", `${18 + Math.random() * 64}%`);
    spark.style.setProperty("--y", `${35 + Math.random() * 42}%`);
    spark.style.setProperty("--delay", `${Math.random() * 420}ms`);
    spark.style.setProperty("--drift", `${(Math.random() - .5) * 180}px`);
    layer.appendChild(spark);
  }
  scene.appendChild(layer);
  window.setTimeout(() => layer.remove(), 2100);
}
document.querySelectorAll(".gift").forEach((gift) => {
  gift.addEventListener("click", () => {
    startMusic();
    const item = giftSchedule.find((entry) => entry.id === gift.dataset.gift);
    if (!item) return;
    if (new Date() < releaseAt(item.day)) { showLockedGift(item); return; }
    launchGift(item.id);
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
