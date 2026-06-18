const songs = [
  {
    title: "Neon Horizon",
    artist: "Ava Sterling",
    src: "assets/songs/neon-horizon.wav",
    cover: "assets/images/neon-horizon.svg",
    duration: "0:18"
  },
  {
    title: "Midnight Drive",
    artist: "Noah Vale",
    src: "assets/songs/midnight-drive.wav",
    cover: "assets/images/midnight-drive.svg",
    duration: "0:18"
  },
  {
    title: "Ocean Lights",
    artist: "Mira Sol",
    src: "assets/songs/ocean-lights.wav",
    cover: "assets/images/ocean-lights.svg",
    duration: "0:18"
  },
  {
    title: "City Pulse",
    artist: "Echo Lane",
    src: "assets/songs/city-pulse.wav",
    cover: "assets/images/city-pulse.svg",
    duration: "0:18"
  },
  {
    title: "Golden Hour",
    artist: "Luna Reed",
    src: "assets/songs/golden-hour.wav",
    cover: "assets/images/golden-hour.svg",
    duration: "0:18"
  }
];

const audio = document.querySelector(".audio");
const playerPanel = document.querySelector(".player-panel");
const cover = document.querySelector(".cover");
const songTitle = document.querySelector(".song-title");
const artistName = document.querySelector(".artist-name");
const songDuration = document.querySelector(".song-duration");
const currentTimeEl = document.querySelector(".current-time");
const totalTimeEl = document.querySelector(".total-time");
const progressBar = document.querySelector(".progress-bar");
const playToggle = document.querySelector(".play-toggle");
const playIcon = document.querySelector(".play-icon");
const prevBtn = document.querySelector(".prev-btn");
const nextBtn = document.querySelector(".next-btn");
const repeatBtn = document.querySelector(".repeat-btn");
const shuffleBtn = document.querySelector(".shuffle-btn");
const muteBtn = document.querySelector(".mute-btn");
const volumeSlider = document.querySelector(".volume-slider");
const playlistEl = document.querySelector(".playlist");
const searchInput = document.querySelector(".search-input");
const themeToggle = document.querySelector(".theme-toggle");
const trackCount = document.querySelector(".track-count");

let currentSongIndex = 0;
let isPlaying = false;
let isRepeat = false;
let isShuffle = false;
let previousVolume = 0.8;
const favorites = new Set(JSON.parse(localStorage.getItem("favoriteSongs") || "[]"));

// Convert seconds from the audio element into an easy-to-read m:ss label.
function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${remainingSeconds}`;
}

function saveFavorites() {
  localStorage.setItem("favoriteSongs", JSON.stringify([...favorites]));
}

// Load song details into the UI and prepare the audio element.
function loadSong(index) {
  const song = songs[index];
  currentSongIndex = index;
  audio.src = song.src;
  cover.src = song.cover;
  cover.alt = `${song.title} album cover`;
  songTitle.textContent = song.title;
  artistName.textContent = song.artist;
  songDuration.textContent = song.duration;
  totalTimeEl.textContent = song.duration;
  progressBar.value = 0;
  currentTimeEl.textContent = "0:00";
  renderPlaylist(searchInput.value);
}

// Browsers block autoplay until the user interacts with the page, so play() is async.
async function playSong() {
  try {
    await audio.play();
    isPlaying = true;
    playerPanel.classList.add("is-playing");
    playToggle.setAttribute("aria-label", "Pause");
    playIcon.textContent = "⏸";
  } catch (error) {
    isPlaying = false;
    playerPanel.classList.remove("is-playing");
    playToggle.setAttribute("aria-label", "Play");
    playIcon.textContent = "▶";
    console.warn("Playback could not start. Check browser audio permissions or audio file paths.", error);
  }
}

// Reset the visual playing state whenever the track pauses.
function pauseSong() {
  audio.pause();
  isPlaying = false;
  playerPanel.classList.remove("is-playing");
  playToggle.setAttribute("aria-label", "Play");
  playIcon.textContent = "▶";
}

function togglePlay() {
  if (isPlaying) {
    pauseSong();
  } else {
    playSong();
  }
}

// Shuffle chooses a different random song when possible.
function getNextIndex() {
  if (!isShuffle) return (currentSongIndex + 1) % songs.length;

  let randomIndex = currentSongIndex;
  while (randomIndex === currentSongIndex && songs.length > 1) {
    randomIndex = Math.floor(Math.random() * songs.length);
  }
  return randomIndex;
}

function nextSong() {
  loadSong(getNextIndex());
  playSong();
}

function previousSong() {
  const previousIndex = (currentSongIndex - 1 + songs.length) % songs.length;
  loadSong(previousIndex);
  playSong();
}

// Keep the range input and time labels in sync with the current audio position.
function updateProgress() {
  if (!audio.duration) return;

  const progressPercent = (audio.currentTime / audio.duration) * 100;
  progressBar.value = progressPercent;
  currentTimeEl.textContent = formatTime(audio.currentTime);
  totalTimeEl.textContent = formatTime(audio.duration);
  songDuration.textContent = formatTime(audio.duration);
}

// Move playback to the clicked or dragged progress-bar position.
function seekSong() {
  if (!audio.duration) return;
  audio.currentTime = (progressBar.value / 100) * audio.duration;
}

// The volume slider controls both audio volume and mute icon state.
function setVolume() {
  audio.volume = volumeSlider.value;
  audio.muted = Number(volumeSlider.value) === 0;
  muteBtn.querySelector("span").textContent = audio.muted ? "🔇" : "🔊";
}

function toggleMute() {
  if (audio.muted || Number(volumeSlider.value) === 0) {
    audio.muted = false;
    volumeSlider.value = previousVolume || 0.8;
  } else {
    previousVolume = volumeSlider.value;
    audio.muted = true;
    volumeSlider.value = 0;
  }
  setVolume();
}

// Favorites are stored in localStorage so they remain after refreshing the page.
function toggleFavorite(index) {
  if (favorites.has(index)) {
    favorites.delete(index);
  } else {
    favorites.add(index);
  }
  saveFavorites();
  renderPlaylist(searchInput.value);
}

// Rebuild playlist items whenever search, favorites, or the current song changes.
function renderPlaylist(filter = "") {
  const searchTerm = filter.trim().toLowerCase();
  const visibleSongs = songs
    .map((song, index) => ({ ...song, index }))
    .filter((song) =>
      song.title.toLowerCase().includes(searchTerm) ||
      song.artist.toLowerCase().includes(searchTerm)
    );

  playlistEl.innerHTML = "";
  trackCount.textContent = `${visibleSongs.length} track${visibleSongs.length === 1 ? "" : "s"}`;

  visibleSongs.forEach((song) => {
    const li = document.createElement("li");
    li.className = `playlist-item ${song.index === currentSongIndex ? "active" : ""}`;

    li.innerHTML = `
      <img class="playlist-thumb" src="${song.cover}" alt="">
      <button class="playlist-info" type="button">
        <span class="playlist-title">${song.title}</span>
        <span class="playlist-artist">${song.artist}</span>
      </button>
      <div class="playlist-actions">
        <span class="playlist-duration">${song.duration}</span>
        <button class="favorite-btn ${favorites.has(song.index) ? "active" : ""}" type="button" aria-label="Toggle favorite">♥</button>
      </div>
    `;

    li.querySelector(".playlist-info").addEventListener("click", () => {
      loadSong(song.index);
      playSong();
    });

    li.querySelector(".favorite-btn").addEventListener("click", (event) => {
      event.stopPropagation();
      toggleFavorite(song.index);
    });

    playlistEl.appendChild(li);
  });
}

playToggle.addEventListener("click", togglePlay);
nextBtn.addEventListener("click", nextSong);
prevBtn.addEventListener("click", previousSong);

repeatBtn.addEventListener("click", () => {
  isRepeat = !isRepeat;
  repeatBtn.classList.toggle("active", isRepeat);
});

shuffleBtn.addEventListener("click", () => {
  isShuffle = !isShuffle;
  shuffleBtn.classList.toggle("active", isShuffle);
});

progressBar.addEventListener("input", seekSong);
audio.addEventListener("timeupdate", updateProgress);
audio.addEventListener("loadedmetadata", updateProgress);
audio.addEventListener("ended", () => {
  if (isRepeat) {
    audio.currentTime = 0;
    playSong();
  } else {
    nextSong();
  }
});

volumeSlider.addEventListener("input", setVolume);
muteBtn.addEventListener("click", toggleMute);
searchInput.addEventListener("input", (event) => renderPlaylist(event.target.value));

themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("light-mode");
  const isLight = document.body.classList.contains("light-mode");
  themeToggle.querySelector("span").textContent = isLight ? "☀" : "☾";
});

document.addEventListener("keydown", (event) => {
  const isTyping = ["INPUT", "TEXTAREA"].includes(document.activeElement.tagName);
  if (isTyping) return;

  if (event.code === "Space") {
    event.preventDefault();
    togglePlay();
  }
  if (event.code === "ArrowLeft") previousSong();
  if (event.code === "ArrowRight") nextSong();
});

audio.volume = Number(volumeSlider.value);
loadSong(currentSongIndex);
