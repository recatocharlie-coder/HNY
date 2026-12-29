const screens = [...document.querySelectorAll(".screen")];
const progress = document.querySelector("#progress");
const spotifyPlayer = document.querySelector("#spotify-player");
const spotifyPlayerShell = spotifyPlayer.parentElement;
const recordToggle = document.querySelector("#record-toggle");
const record = document.querySelector("#record");
const musicStatus = document.querySelector("#music-status");
const spotifyTrackUri = "spotify:track:2LlOeW5rVcvl3QcPNPcDus";
const screenOrder = ["start", "resist", "gate", "gifts", "photos", "music", "letter", "ask", "yes", "no"];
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

  if (id !== "music") {
    playbackIntentId += 1;
    spotifyController?.pause();
  }
}

document.addEventListener("click", (event) => {
  const navigationButton = event.target.closest("[data-go]");
  if (navigationButton) showScreen(navigationButton.dataset.go);
});

const photos = [
  { src: "images/loopy-girl.jpg", alt: "Loopy with a pink bow", caption: "A little bow, a big mood." },
  { src: "images/loopy-cheer.jpg", alt: "Loopy smiling sweetly", caption: "Saving this smile for a rainy day." },
  { src: "images/loopy-surprised.jpg", alt: "Loopy making a surprised face", caption: "The face I make when you say you love me." },
];
let photoIndex = 0;
const albumImage = document.querySelector("#album-image");

function showPhoto(index) {
  photoIndex = (index + photos.length) % photos.length;
  const photo = photos[photoIndex];
  albumImage.src = photo.src;
  albumImage.alt = photo.alt;
  document.querySelector("#album-caption").textContent = photo.caption;
  document.querySelector("#photo-count").textContent = `${String(photoIndex + 1).padStart(2, "0")} / ${String(photos.length).padStart(2, "0")}`;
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
    if (intentId !== playbackIntentId || !document.querySelector("#music").classList.contains("active")) return;
    controller.togglePlay();
    musicStatus.textContent = "Starting music.";
  } catch (error) {
    musicStatus.textContent = "Spotify couldn't load. Check your connection.";
    console.error("Spotify playback could not be started.", error);
  } finally {
    recordToggle.disabled = false;
  }
});
