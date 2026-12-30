const screens = [...document.querySelectorAll(".screen")];
const progress = document.querySelector("#progress");
const envelope = document.querySelector(".envelope");
const envelopeHint = document.querySelector("#envelope-hint");
const spotifyPlayer = document.querySelector("#spotify-player");
const spotifyPlayerShell = spotifyPlayer.parentElement;
const recordToggle = document.querySelector("#record-toggle");
const record = document.querySelector("#record");
const musicStatus = document.querySelector("#music-status");
const spotifyTrackUri = "spotify:track:2LlOeW5rVcvl3QcPNPcDus";
const screenOrder = ["start", "resist", "gate", "gifts", "photos", "music", "letter", "ask", "yes", "no", "new-letter"];
let spotifyApiPromise;
let spotifyControllerPromise;
let spotifyController;
let playbackIntentId = 0;
let isPlaying = false;

function loadSpotifyIframeApi() {
  if (spotifyApiPromise) return spotifyApiPromise;

  spotifyApiPromise = new Promise((resolve, reject) => {
    window.onSpotifyIframeApiReady = resolve;
    const apiScript = document.createElement("script");
    apiScript.src = "https://open.spotify.com/embed/iframe-api/v1";
    apiScript.async = true;
    apiScript.addEventListener("error", () => reject(new Error("Spotify's player API failed to load.")), { once: true });
    document.head.append(apiScript);
  });

  return spotifyApiPromise;
}

function setPlaybackState(playing) {
  isPlaying = playing;
  record.classList.toggle("is-playing", playing);
  recordToggle.setAttribute("aria-pressed", String(playing));
  recordToggle.setAttribute("aria-label", `${playing ? "Pause" : "Play"} music`);
  musicStatus.textContent = playing ? "Music is playing." : "Music is paused.";
}

function getSpotifyController() {
  if (spotifyController) return Promise.resolve(spotifyController);
  if (spotifyControllerPromise) return spotifyControllerPromise;

  spotifyControllerPromise = loadSpotifyIframeApi().then((iframeApi) => new Promise((resolve, reject) => {
    try {
      iframeApi.createController(spotifyPlayer, {
        uri: spotifyTrackUri,
        width: "100%",
        height: 152,
      }, (controller) => {
        spotifyController = controller;
        const playerFrame = spotifyPlayerShell.querySelector("iframe");
        playerFrame?.setAttribute("aria-hidden", "true");
        playerFrame?.setAttribute("tabindex", "-1");
        controller.addListener("playback_update", ({ data }) => {
          setPlaybackState(!data.isPaused && !data.isBuffering);
        });
        controller.addListener("playback_started", () => setPlaybackState(true));
        resolve(controller);
      });
    } catch (error) {
      reject(error);
    }
  }));

  return spotifyControllerPromise;
}

function showScreen(id) {
  const nextScreen = document.getElementById(id);
  if (!nextScreen) return;

  screens.forEach((screen) => {
    const active = screen === nextScreen;
    screen.classList.toggle("active", active);
    screen.setAttribute("aria-hidden", String(!active));
  });

  const step = screenOrder.indexOf(id);
  progress.style.width = `${Math.max(1, step + 1) / screenOrder.length * 100}%`;
  nextScreen.querySelector("h1, h2")?.focus({ preventScroll: true });

  if (id === "photos") {
    shufflePhotos();
    showPhoto(0);
  }
}

document.addEventListener("click", (event) => {
  const navigationButton = event.target.closest("[data-go]");
  if (navigationButton) showScreen(navigationButton.dataset.go);
});

envelope.addEventListener("click", () => {
  envelope.disabled = true;
  envelope.classList.add("is-opening");
  envelopeHint.textContent = "Opening your surprise...";
  window.setTimeout(() => showScreen("gifts"), 650);
});

const photos = [
  { src: "images/memory-01.jpeg", alt: "A photo booth strip of us making playful poses", caption: "First photobooth together." },
  { src: "images/memory-02.jpeg", alt: "The two of us walking through a shop together", caption: "Random gala" },
  { src: "images/memory-03.jpeg", alt: "The two of us smiling together behind a laptop", caption: "Just you showing me your pretty pictures" },
  { src: "images/memory-04.jpeg", alt: "The two of us sitting together in school uniforms", caption: "Clingy ko talaga sayo eh" },
  { src: "images/memory-05.jpeg", alt: "Walking together beneath a magenta umbrella", caption: "ermmm, hilig mang pic ni Elijah" },
  { src: "images/memory-06.jpeg", alt: "The two of us dressed up together at a track", caption: "Oh, Aking Binibini" },
  { src: "images/memory-07.jpeg", alt: "The two of us at an outdoor playground at night", caption: "We look so cute here" },
  { src: "images/memory-08.jpeg", alt: "The two of us together in red tops in a field", caption: "You look so pretty here, Ky☺️" },
  { src: "images/memory-09.jpeg", alt: "A playful outdoor selfie together", caption: "Our silly selfie." },
  { src: "images/memory-10.jpeg", alt: "A close-up selfie together outdoors", caption: "You look so cute here" },
  { src: "images/memory-11.jpeg", alt: "The two of us smiling together outdoors", caption: "Keeping this little memory close." },
  { src: "images/memory-12.jpeg", alt: "Another outdoor photo together", caption: "One of my favorite." },
  { src: "images/memory-13.jpeg", alt: "The two of us sitting close together at a table on a night out", caption: "I'll take care of you" },
  { src: "images/memory-14.jpeg", alt: "The two of us standing in front of a brightly lit Christmas tree", caption: "December with you" },
  { src: "images/memory-15.jpeg", alt: "The two of us walking under a purple umbrella on a rainy day", caption: "You are safe with me" },
  { src: "images/memory-16.jpeg", alt: "The two of us leaning close together while working at laptops", caption: "Clingy mo dito bff" },
  { src: "images/memory-17.jpeg", alt: "The two of us sitting together beneath colorful flags", caption: "Ikaw talaga ang pahinga ko" },
  { src: "images/memory-18.jpeg", alt: "The two of us sharing a meal at a restaurant", caption: "'Wag mo ako suntok, mama ha" },
  { src: "images/memory-19.jpeg", alt: "A woman looking at a smiling person on her phone during a video call", caption: "You showing me your picture before mag exam sa DSA" },
];
let photoOrder = [...photos];
let photoIndex = 0;
const albumImage = document.querySelector("#album-image");
const photoDecorationContainer = document.querySelector("#photo-decorations");
const photoDecorations = [
  "images/sticker-loopy-bee.png",
  "images/sticker-loopy-teddy.png",
  "images/sticker-snoopy-bow.png",
  "images/sticker-snoopy-tulips.png",
  "images/sticker-snoopy-cool.png",
  "images/sticker-snoopy-shark.png",
  "images/loopy-resist.png",
  "images/loopy-hi.png",
  "images/sticker-loopy-calm.png",
  "images/sticker-loopy-heart.png",
  "images/sticker-loopy-bow.png",
  "images/loopy-note-rose.png",
  "images/sticker-loopy-shy.png",
  "images/loopy-note-smile.png",
];
const decorationPositions = ["top-left", "top-right", "middle-left", "middle-right", "bottom-left", "bottom-right"];
let previousDecorationLayout = "";

function shuffled(items) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

function shufflePhotos() {
  photoOrder = shuffled(photos);
}

function showPhotoDecorations() {
  const count = 2 + Math.floor(Math.random() * 2);
  const selected = shuffled(photoDecorations).slice(0, count);
  const positions = shuffled(decorationPositions).slice(0, count);
  const sizes = ["small", "medium", "large"];
  const layout = selected.map((src, index) => ({
    src,
    position: positions[index],
    size: sizes[Math.floor(Math.random() * sizes.length)],
    tilt: `${Math.round(Math.random() * 16 - 8)}deg`,
  }));
  let layoutKey = layout.map(({ src, position }) => `${src}:${position}`).sort().join("|");

  if (layoutKey === previousDecorationLayout) {
    const alternate = photoDecorations.find((src) => !layout.some((decoration) => decoration.src === src));
    layout[0].src = alternate;
    layoutKey = layout.map(({ src, position }) => `${src}:${position}`).sort().join("|");
  }
  previousDecorationLayout = layoutKey;

  const stickers = layout.map(({ src, position, size, tilt }) => {
    const sticker = document.createElement("img");
    sticker.className = `photo-decoration photo-decoration--${position} photo-decoration--${size}`;
    sticker.src = src;
    sticker.alt = "";
    sticker.style.setProperty("--sticker-tilt", tilt);
    return sticker;
  });
  photoDecorationContainer.replaceChildren(...stickers);
}

function showPhoto(index) {
  photoIndex = (index + photoOrder.length) % photoOrder.length;
  const photo = photoOrder[photoIndex];
  albumImage.src = photo.src;
  albumImage.alt = photo.alt;
  document.querySelector("#album-caption").textContent = photo.caption;
  document.querySelector("#photo-count").textContent = `${String(photoIndex + 1).padStart(2, "0")} / ${String(photoOrder.length).padStart(2, "0")}`;
  showPhotoDecorations();
}

document.querySelector("#photo-prev").addEventListener("click", () => showPhoto(photoIndex - 1));
document.querySelector("#photo-next").addEventListener("click", () => showPhoto(photoIndex + 1));

recordToggle.addEventListener("click", async () => {
  const intentId = ++playbackIntentId;

  if (spotifyController) {
    spotifyController.togglePlay();
    musicStatus.textContent = isPlaying ? "Pausing music." : "Resuming music.";
    return;
  }

  recordToggle.disabled = true;
  musicStatus.textContent = "Connecting to Spotify.";

  try {
    const controller = await getSpotifyController();
    if (intentId !== playbackIntentId) return;
    controller.togglePlay();
    musicStatus.textContent = "Starting music.";
  } catch (error) {
    musicStatus.textContent = "Spotify couldn't load. Check your connection.";
    console.error("Spotify playback could not be started.", error);
  } finally {
    recordToggle.disabled = false;
  }
});
