
// ======================================================
// ELEMENTS
// ======================================================

const speech_content = document.getElementById("speech_content");
const speech_main_text = document.getElementById("speech_main_text");

const audio = document.getElementById("speech_audio");

const play_btn = document.getElementById("play_btn");
const pause_btn = document.getElementById("pause_btn");
const stop_btn = document.getElementById("stop_btn");

const toggle_speech_btn =
  document.getElementById("toggle_speech_btn");


// ======================================================
// SPEECH WORD SPANS
// ======================================================

const paragraphRanges = [
    {
        start: 0,
        end: 58,
        element: document.getElementById("para_1")
    },
    {
        start: 59,
        end: 163,
        element: document.getElementById("para_2")
    },
    {
        start: 164,
        end: 264,
        element: document.getElementById("para_3")
    },
    {
        start: 265,
        end: english_lyrics.length - 1,
        element: document.getElementById("para_4")
    }
];


english_lyrics.forEach((lyric, index) => {
  const span = document.createElement("span");

  span.textContent = lyric.word + " ";
  span.classList.add("word");
  span.dataset.index = index;

  const paragraph = paragraphRanges.find(
    range =>
      index >= range.start &&
      index <= range.end
  );

  if (paragraph) {
    paragraph.element.appendChild(span);
  }
});


const word_spans =
  document.querySelectorAll(".word");


// ======================================================
// SPEECH STATE
// ======================================================

let active_word_index = -1;
let active_paragraph = null;


// ======================================================
// SPEECH PAGE SCROLL HELPER
// ======================================================

const scroll_to_speech = () => {
  const speechTop =
    speech_content.getBoundingClientRect().top +
    window.scrollY;

  window.scrollTo({
    top: speechTop + 100,
    behavior: "smooth"
  });
};


// ======================================================
// RESET SPEECH
// ======================================================

const reset_speech = () => {
  audio.pause();
  audio.currentTime = 0;

  word_spans.forEach(span => {
    span.classList.remove("word-active");
  });

  active_word_index = -1;
  active_paragraph = null;

  // Default mode = full speech
  speech_main_text.classList.remove("follow-speech");

  speech_main_text.scrollTop = 0;

  toggle_speech_btn.textContent = "Follow Speech";
  toggle_speech_btn.disabled = true;
};


// ======================================================
// AUDIO CONTROLS
// ======================================================

play_btn.addEventListener("click", () => {
  scroll_to_speech();
  audio.play();
});


pause_btn.addEventListener("click", () => {
  audio.pause();
});


stop_btn.addEventListener("click", () => {
  reset_speech();
});


audio.addEventListener("play", () => {
  // Follow Speech becomes available while audio is running.
  if (
    !speech_main_text.classList.contains("follow-speech")
  ) {
    toggle_speech_btn.disabled = false;
  }
});


audio.addEventListener("pause", () => {
  // If we're currently showing the full speech,
  // Follow Speech is unavailable while paused.
  if (
    !speech_main_text.classList.contains("follow-speech")
  ) {
    toggle_speech_btn.disabled = true;
  }
});


audio.addEventListener("ended", () => {
  reset_speech();
});


// ======================================================
// SPEECH WORD HIGHLIGHTING
// ======================================================

audio.addEventListener("timeupdate", () => {
  const current_time = audio.currentTime;

  for (let i = 0; i < english_lyrics.length; i++) {
    const current = english_lyrics[i];
    const next = english_lyrics[i + 1];

    if (
      current_time >= current.time &&
      (!next || current_time < next.time)
    ) {
      // Already highlighting this word.
      if (i === active_word_index) {
        break;
      }

      // Remove previous highlight.
      if (active_word_index >= 0) {
        word_spans[active_word_index]
          .classList.remove("word-active");
      }

      active_word_index = i;

      const activeWord =
        word_spans[active_word_index];

      activeWord.classList.add("word-active");


      // ==================================================
      // FOLLOW MODE / TELEPROMPTER
      // ==================================================

      if (
        speech_main_text.classList.contains(
          "follow-speech"
        )
      ) {
        const wordRect =
          activeWord.getBoundingClientRect();

        const containerRect =
          speech_main_text.getBoundingClientRect();

        const scrollThreshold =
          containerRect.top +
          containerRect.height * 0.7;

        if (wordRect.bottom > scrollThreshold) {
          speech_main_text.scrollBy({
            top: containerRect.height * 0.3,
            behavior: "smooth"
          });
        }
      }


      // ==================================================
      // FULL SPEECH MODE
      // ==================================================

      else {
        const paragraph =
          activeWord.closest("p");

        if (
          paragraph &&
          paragraph !== active_paragraph
        ) {
          const paragraphTop =
            paragraph.getBoundingClientRect().top +
            window.scrollY;

          window.scrollTo({
            top: paragraphTop - 150,
            behavior: "smooth"
          });

          active_paragraph = paragraph;
        }
      }

      break;
    }
  }
});


// ======================================================
// FOLLOW SPEECH / VIEW FULL SPEECH
// ======================================================

toggle_speech_btn.addEventListener("click", () => {
  const isCurrentlyFollowing =
    speech_main_text.classList.contains(
      "follow-speech"
    );

  // User is trying to enter Follow mode,
  // but playback isn't running.
  if (!isCurrentlyFollowing && audio.paused) {
    return;
  }


  const isFollowing =
    speech_main_text.classList.toggle(
      "follow-speech"
    );


  toggle_speech_btn.textContent =
    isFollowing
      ? "View Full Speech"
      : "Follow Speech";


  // No word active yet.
  if (active_word_index < 0) {
    return;
  }


  const activeWord =
    word_spans[active_word_index];


  // ==================================================
  // ENTER FOLLOW MODE
  // ==================================================

  if (isFollowing) {
    toggle_speech_btn.disabled = false;

    scroll_to_speech();

    const wordRect =
      activeWord.getBoundingClientRect();

    const containerRect =
      speech_main_text.getBoundingClientRect();

    const target =
      speech_main_text.scrollTop +
      wordRect.top -
      containerRect.top -
      containerRect.height * 0.4;

    speech_main_text.scrollTo({
      top: target,
      behavior: "smooth"
    });
  }


  // ==================================================
  // RETURN TO FULL SPEECH
  // ==================================================

  else {
    const paragraph =
      activeWord.closest("p");

    if (paragraph) {
      const paragraphTop =
        paragraph.getBoundingClientRect().top +
        window.scrollY;

      window.scrollTo({
        top: paragraphTop - 150,
        behavior: "smooth"
      });

      active_paragraph = paragraph;
    }

    // Button now means "Follow Speech".
    toggle_speech_btn.disabled = audio.paused;
  }
});
