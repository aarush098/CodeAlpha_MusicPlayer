# CodeAlpha Task 4: Music Player using JavaScript

A modern, responsive music player web application built with HTML, CSS, and vanilla JavaScript. It includes playlist playback, shuffle, repeat, volume controls, search, favorites, keyboard shortcuts, and a dark/light theme toggle.

## Features

- Professional responsive glassmorphism UI
- Album cover, song title, artist name, current time, and duration display
- Play, pause, next, previous, repeat, and shuffle controls
- Interactive seekable progress bar
- Volume slider with mute and unmute
- Playlist with 5 sample songs
- Click any playlist item to start playback
- Currently playing song highlight
- Autoplay next song when the current song ends
- Keyboard shortcuts:
  - Space: play or pause
  - Left Arrow: previous song
  - Right Arrow: next song
- Search songs by title or artist
- Favorite songs saved in local storage
- Rotating album cover while music is playing
- Dark and light mode

## Folder Structure

```text
Music-Player/
├── index.html
├── style.css
├── script.js
├── assets/
│   ├── songs/
│   └── images/
└── README.md
```

## Add Songs

The project includes 5 short sample WAV files, so it works immediately in the browser. To use your own music, place audio files in `assets/songs/` and update the `songs` array in `script.js`.

- `neon-horizon.wav`
- `midnight-drive.wav`
- `ocean-lights.wav`
- `city-pulse.wav`
- `golden-hour.wav`

Album artwork files are already referenced from `assets/images/`. You can replace those images or update the paths in `script.js`.

## Steps to Run

1. Download or clone the project.
2. Add the MP3 files inside `assets/songs/`.
3. Open `index.html` in any modern browser.
4. Click a song in the playlist or press the play button.

No frameworks, build tools, or external JavaScript libraries are required.
