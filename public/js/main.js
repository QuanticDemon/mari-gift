const countrySpan = document.getElementById("country");


const SECOND = 1000;
const MINUTE = SECOND * 60;
const HOUR = MINUTE * 60;
const DAY = HOUR * 24;
const days = document.getElementById("days");
const hours = document.getElementById("hours");
const minutes = document.getElementById("minutes");
const seconds = document.getElementById("seconds");
const clock = document.getElementById("clock");
const dateSpan = document.getElementById("date");
const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

const target = new Date("2026-12-21T00:00:00");




function updateContador() {
  const now = new Date();
  const diffDate = target - now; 
  const diffDays = Math.floor(diffDate/DAY);
  const diffHours = Math.floor((diffDate % DAY) / HOUR);
  const diffMinutes = Math.floor((diffDate % HOUR) / MINUTE);
  const diffSeconds = Math.floor((diffDate % MINUTE) / SECOND);
  
  countrySpan && (countrySpan.innerText = timezone);
  days && (days.innerText = diffDays);
  hours && (hours.innerText = diffHours);
  minutes && (minutes.innerText = diffMinutes);
  seconds && (seconds.innerText = diffSeconds);
  clock && (clock.innerText = new Intl.DateTimeFormat('es', {
    hour: '2-digit',
    minute: '2-digit',
    
  }).format(now));

  dateSpan && (dateSpan.innerText = new Intl.DateTimeFormat('es', {
    weekday: 'short',
    day: '2-digit',
    month: 'short'
  }).format(now));
  }

updateContador();
setInterval(updateContador, 1000);

//popups-home
const noteRen = document.getElementById("note-from-ren");
const hedwing = document.getElementById("hedwing");
const btn_open_note = document.getElementById("open-note");
const overlay = document.getElementById("overlay");
btn_open_note &&(btn_open_note.addEventListener("click", (e) => {
  e.preventDefault();
  overlay.classList.toggle("active");
  noteRen.classList.toggle("active");
  hedwing.classList.toggle("active");
}));


overlay && (overlay.addEventListener("click", () => {
  noteRen && (noteRen.classList.remove("active"));
  overlay.classList.toggle("active");
  hedwing && (hedwing.classList.toggle("active"));
}));

//aps-btns 
const card_btn = document.getElementById("cards-app");
const gallery_btn = document.getElementById("gallery-btn");
const cards_close_btn = document.getElementById("close-card-app");
const closeGallery = document.getElementById("close-gallery");
//aps-windows
const cards_win = document.getElementById("card-app");
const gallery_win = document.getElementById("gallery-app");
//apps-function

cards_close_btn && (cards_close_btn.addEventListener("click", () => {
  
  cards_win&&(cards_win.classList.toggle("active"));
  
}));
card_btn && (card_btn.addEventListener("click", () => {
  console.log("hii");
  cards_win && (cards_win.classList.toggle("active"));
  
}));


gallery_btn && (gallery_btn.addEventListener("click", () => {
    gallery_win.classList.add("active");
    overlay.classList.add("active");
}));

closeGallery && (closeGallery.addEventListener("click", () => {
    gallery_win.classList.remove("active");
    overlay.classList.remove("active");
}));


//cards-logic
async function loadData(emotion) {
  const response = await fetch("../data/souls.json");
  const  data = await response.json();
  const emotions = data[emotion];

  if (!emotions || emotions.length === 0) {
    return null;
  }
  const nRandom = Math.floor(Math.random() * emotions.length);
  
  
  return emotions[nRandom];
  
}
async function openCard(cardName) {
  const cardsView = document.getElementById("cards-view");
  const messageView = document.getElementById("message-view");
  const messageSpan = document.getElementById("frase");
  const backBtn = document.getElementById("back-card-view");

  backBtn.addEventListener("click", (e) => {
    e.preventDefault();
    messageView && (messageView.classList.remove("flex"));
    messageView && (messageView.classList.add("hidden"));
    cardsView && (cardsView.classList.remove("hidden"));  
  });
  const msg = await loadData(cardName);
  cardsView && (cardsView.classList.add("hidden"));  
  messageView && (messageView.classList.remove("hidden"));
  messageView && (messageView.classList.add("flex"));
  messageSpan.innerText = msg;
}

//musicplay
const open_play_music = document.getElementById("open-playmusic");
const play_popup = document.getElementById("music-popup");
open_play_music && (open_play_music.addEventListener("click", () => {
  play_popup && (play_popup.classList.toggle("active"));
}));



//breathing logic 
const breaths = [
 {
   title: "Respiración diafragmática",
   desc: "Respirar suavemente permitiendo que el abdomen se expanda al inhalar y vuelva a su posición al exhalar",
   fases: [
     { name: "Inhalar", duration: 4 },
     { name: "Exhalar", duration: 5 }
   ],
   image: "../../assets/breaths/diap.jpg"
 },
 {
   title: "Respiración cuadrada",
   desc: "Se divide el ciclo de respiración en diferentes fases: inhalar, mantener, exhalar y mantener",
   fases: [
     { name: "Inhalar", duration: 4 },
     { name: "Mantener", duration: 4 },
     { name: "Exhalar", duration: 4 },
     { name: "Mantener", duration: 4 }
   ],
   image: "../../assets/breaths/square.jpg"
 },
 {
   title: "Respiración lenta",
   desc: "Inhala y exhala despacio y con la misma duración, a un ritmo de unas 6 respiraciones por minuto",
   fases: [
     { name: "Inhalar", duration: 5 },
     { name: "Exhalar", duration: 5 }
   ],
   image: "../../assets/breaths/slow.png"
 },
 {
   title: "Suspiro cíclico",
   desc: "Inhala por la nariz, suma un segundo sorbo corto de aire y suelta una exhalación larga y lenta por la boca",
   fases: [
     { name: "Inhalar", duration: 3 },
     { name: "Inhalar otra vez", duration: 1 },
     { name: "Exhalar", duration: 6 }
   ],
   image: "../../assets/breaths/cicly.png"
 }
];

const body_bt = document.getElementById("body-breathing");
const breath_name = document.getElementById("name-breath");
const breath_desc = document.getElementById("name-desc");
const actual_breath_select_text = document.getElementById("actual-breath-select");
const select_breath = document.getElementById("select-breath");
const breath_ops = document.getElementById("options-breath");
const ops_breaths = document.querySelectorAll(".breath-option");
const breath_image = document.getElementById("breath-image");
const start_btn_breath = document.getElementById("start-btn-breath");
const start_btn_text = document.getElementById("text-start");
const restart_btn_breath = document.getElementById("restart-btn-breath");
const fase_name = document.getElementById("fase-name");
const fase_seg = document.getElementById("fase-seg");

const progressBreath = document.querySelector("#progress-breath");
const ciclosNumb = document.getElementById("ciclos-select");

let actualBreath = breaths[0].title;

breath_desc.innerText = breaths[0].desc;
breath_name.innerText = actualBreath;
actual_breath_select_text.innerText = actualBreath;

select_breath.addEventListener("click", () => {
 breath_ops.classList.toggle("active");
});

ops_breaths.forEach(op => { 
 op.addEventListener("click", () => {
   breath_ops.classList.toggle("active");
 });
});

function changeBreath(breathName) {
 if (isRunning) return;

 clearInterval(timer);
 finishBreath();

 progressBreath.style.width = "0%";

 const breath = breaths.find(b => b.title === breathName);
 if (!breath) {
   console.error("Breath not found:", breathName);
   return;
 }

 actualBreath = breath.title;
 breath_name.innerText = breath.title;
 breath_image.src = breath.image;
 breath_desc.innerText = breath.desc;
 actual_breath_select_text.innerText = breath.title;
}

let timer = null;
let indexFase = 0;
let currentCycle = 0;

let isRunning = false;
let isPaused = false;

let remainingTime = 0;
let phaseStartTime = 0;
let currentBreathData = null;


function startBreath() {
 if (isRunning) {
   pauseBreath();
   return;
 }

 if (isPaused) {
   resumeBreath();
   return;
 }

 const breath = breaths.find(b => b.title === actualBreath);
 if (!breath) return;

 indexFase = 0;
 currentCycle = 0;
 currentBreathData = breath;

 remainingTime = breath.fases[indexFase].duration * 1000;

 isRunning = true;
 isPaused = false;

 updateBreathButtons();
 startPhase(breath, remainingTime);
}


function pauseBreath() {
 if (!isRunning) return;

 clearInterval(timer);
 timer = null;

 remainingTime -= performance.now() - phaseStartTime;
 remainingTime = Math.max(0, remainingTime);

 isRunning = false;
 isPaused = true;

 breath_image.classList.remove("playing");
 updateBreathButtons();
}


function resumeBreath() {
 if (!isPaused || !currentBreathData) return;

 isPaused = false;
 isRunning = true;

 updateBreathButtons();
 startPhase(currentBreathData, remainingTime);
}


function restartBreath() {
    if (!currentBreathData) return;

    clearInterval(timer);
    timer = null;

    indexFase = 0;
    currentCycle = 0;

    isRunning = false;
    isPaused = false;

    remainingTime = 0;
    phaseStartTime = 0;

    breath_image.classList.remove("playing");

    fase_name.classList.add("invisible");
    fase_seg.classList.add("invisible");

    progressBreath.style.transition = "none";
    progressBreath.style.width = "0%";

    updateBreathButtons();
}


function updateBreathButtons() {
  start_btn_breath.classList.toggle("playing", isRunning);

  if (isRunning) {
    start_btn_text.innerText = "Ⅱ";
  } else {
    start_btn_text.innerText = isPaused ? "▶" : "Empezar";
  }

  
  if (isRunning || isPaused) {
    restart_btn_breath.classList.remove("hidden");
    restart_btn_breath.classList.add("flex");
  } else {
    restart_btn_breath.classList.add("hidden");
    restart_btn_breath.classList.remove("flex");
  }
}



function startPhase(breath, durationMs) {
 breath_image.classList.add("playing");

 const fase = breath.fases[indexFase];

 let lastSeconds = null;

 phaseStartTime = performance.now();

 fase_name.classList.remove("invisible");
 fase_seg.classList.remove("invisible");

 fase_name.innerText = fase.name;
 fase_seg.innerText = Math.ceil(durationMs / 1000);

 progressBreath.style.transition = "none";
 progressBreath.style.width = "0%";

 clearInterval(timer);

 timer = setInterval(() => {
   const elapsed = performance.now() - phaseStartTime;
   const progress = Math.min(elapsed / durationMs, 1);

   progressBreath.style.width = `${progress * 100}%`;

   const seconds = Math.max(0, Math.ceil((durationMs - elapsed) / 1000));

   if (seconds !== lastSeconds) {
     fase_seg.innerText = seconds;
     lastSeconds = seconds;
   }

   if (elapsed >= durationMs) {
     clearInterval(timer);
     timer = null;

     nextPhase(breath);
   }
 }, 50);
}


function nextPhase(breath) {
 indexFase++;

 if (indexFase >= breath.fases.length) {
   indexFase = 0;
   currentCycle++;

   if (currentCycle >= Number(ciclosNumb.value)) {
     finishBreath();
     return;
   }
 }

 remainingTime = breath.fases[indexFase].duration * 1000;
 startPhase(breath, remainingTime);
}


function finishBreath() {
 clearInterval(timer);
 timer = null;

 isRunning = false;
 isPaused = false;

 remainingTime = 0;
 currentBreathData = null;

 breath_image.classList.remove("playing");

 start_btn_breath.classList.remove("playing");
 start_btn_text.innerText = "Empezar";

 restart_btn_breath.classList.add("hidden");
 restart_btn_breath.classList.remove("flex");

 fase_name.classList.add("invisible");
 fase_seg.classList.add("invisible");

 progressBreath.style.transition = "none";
 progressBreath.style.width = "0%";
}
