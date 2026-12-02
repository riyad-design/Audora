<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="theme-color" content="#0b0914">
    <meta name="description" content="Audora — your personal music space. Create playlists and organize the music that matches your mood.">
    <title>Audora — Your Music, Your Mood</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="style.css">
</head>
<body>
    <!-- Latar aurora dan efek cahaya yang mengikuti pointer -->
    <div class="ambient-background" aria-hidden="true">
        <div class="aurora aurora-one"></div>
        <div class="aurora aurora-two"></div>
        <div class="aurora aurora-three"></div>
        <div class="ambient-grain"></div>
    </div>
    <div class="cursor-glow" id="cursorGlow" aria-hidden="true"></div>

    <div class="app-container">
        <aside class="sidebar">
            <a href="#home" class="logo" data-view="home" aria-label="Audora Home">AUDORA<span>.</span></a>
            <div class="sidebar-label">MENU</div>
            <nav class="navigation" aria-label="Menu utama">
                <a href="#home" class="nav-link active" data-view="home"><span class="nav-icon">⌂</span><span>Home</span></a>
                <a href="#discover" class="nav-link" data-view="discover"><span class="nav-icon">⌕</span><span>Discover</span></a>
                <a href="#playlists" class="nav-link" data-view="playlists"><span class="nav-icon">▤</span><span>My Playlist</span></a>
                <a href="#favorites" class="nav-link" data-view="favorites"><span class="nav-icon">♡</span><span>Favorites</span></a>
            </nav>

            <div class="sidebar-label library-label">LIBRARY</div>
            <nav class="navigation" aria-label="Library">
                <a href="#recent" class="nav-link" data-view="recent"><span class="nav-icon">◷</span><span>Recently Played</span></a>
                <a href="#songs" class="nav-link" data-view="songs"><span class="nav-icon">♫</span><span>My Songs</span></a>
            </nav>

            <div class="sidebar-bottom">
                <div class="sidebar-note">
                    <span class="note-icon">♫</span>
                    <p>Your music.<br>Your own universe.</p>
                </div>
                <span class="version-text">AUDORA MUSIC EXPERIENCE</span>
            </div>
        </aside>

        <main class="main-content">
            <header class="topbar">
                <div class="mobile-brand">AUDORA<span>.</span></div>
                <div class="topbar-greeting">
                    <span class="eyebrow">YOUR PERSONAL MUSIC SPACE</span>
                    <h2 id="pageGreeting">Good Evening ✦</h2>
                </div>
                <div class="topbar-actions">
                    <label class="search-box" for="searchInput">
                        <span aria-hidden="true">⌕</span>
                        <input type="search" id="searchInput" placeholder="Search your playlists..." autocomplete="off">
                        <kbd>⌘ K</kbd>
                    </label>
                    <div class="profile-avatar" aria-label="Audora profile">A</div>
                </div>
            </header>

            <!-- HOME -->
            <section class="page-view active" id="view-home" aria-labelledby="homeTitle">
                <section class="welcome">
                    <div class="welcome-content">
                        <span class="eyebrow">WELCOME TO AUDORA</span>
                        <h1 id="homeTitle">Feel Every<br><span>Moment.</span></h1>
                        <p>Discover music that matches your mood. Create your own atmosphere.</p>
                        <button class="primary-button" id="exploreBtn" type="button">Explore Your Music <span aria-hidden="true">→</span></button>
                    </div>
                    <div class="welcome-art" aria-hidden="true">
                        <div class="art-orbit orbit-one"></div>
                        <div class="art-orbit orbit-two"></div>
                        <div class="art-orbit orbit-three"></div>
                        <div class="art-circle"><span>♫</span></div>
                        <div class="art-small-circle">✦</div>
                        <span class="art-spark spark-one">✧</span>
                        <span class="art-spark spark-two">✦</span>
                    </div>
                    <div class="welcome-decoration">AUDORA / 001</div>
                </section>

                <section class="playlist-section">
                    <div class="section-header">
                        <div>
                            <span class="eyebrow">YOUR COLLECTION</span>
                            <h2>Your Playlists</h2>
                        </div>
                        <button class="create-button" id="addPlaylistBtn" type="button"><span>＋</span> Create Playlist</button>
                    </div>
                    <div class="playlist-container" id="playlistContainer"></div>
                    <p class="empty-message" id="emptyMessage" hidden>Belum ada playlist. Buat playlist pertamamu untuk memulai.</p>
                </section>
            </section>

            <!-- DISCOVER -->
            <section class="page-view" id="view-discover" aria-labelledby="discoverTitle">
                <div class="page-heading">
                    <span class="eyebrow">FIND YOUR SOUND</span>
                    <h1 id="discoverTitle">Discover <span>Music.</span></h1>
                    <p>Explore different moods and find your next favorite playlist.</p>
                </div>
                <div class="section-header mood-section-heading">
                    <div><span class="eyebrow">EXPLORE BY MOOD</span><h2>Choose Your Vibe</h2></div>
                    <button class="text-button" id="clearMoodBtn" type="button" hidden>Show all moods</button>
                </div>
                <div class="mood-grid">
                    <button class="mood-card mood-purple" type="button" data-mood="chill"><span class="mood-icon">☁</span><strong>Chill</strong><small>Slow down and relax</small><span class="mood-arrow">↗</span></button>
                    <button class="mood-card mood-blue" type="button" data-mood="ocean"><span class="mood-icon">🌊</span><strong>Peaceful</strong><small>Find your calm</small><span class="mood-arrow">↗</span></button>
                    <button class="mood-card mood-pink" type="button" data-mood="lovely"><span class="mood-icon">✿</span><strong>Happy</strong><small>Feel the happiness</small><span class="mood-arrow">↗</span></button>
                    <button class="mood-card mood-orange" type="button" data-mood="golden"><span class="mood-icon">☀</span><strong>Golden Hour</strong><small>Enjoy the moment</small><span class="mood-arrow">↗</span></button>
                </div>
                <div class="section-header discover-playlists-heading">
                    <div><span class="eyebrow">MADE FOR YOUR MOOD</span><h2 id="discoverResultsTitle">Explore Playlists</h2></div>
                </div>
                <div class="playlist-container" id="discoverPlaylistContainer"></div>
                <p class="empty-message" id="discoverEmptyMessage" hidden>Belum ada playlist yang cocok. Coba mood lain atau buat playlist baru.</p>
            </section>

            <!-- MY PLAYLISTS -->
            <section class="page-view" id="view-playlists" aria-labelledby="myPlaylistsTitle">
                <div class="page-heading">
                    <span class="eyebrow">YOUR PERSONAL COLLECTION</span>
                    <h1 id="myPlaylistsTitle">My <span>Playlists.</span></h1>
                    <p>All your playlists, collected in one place.</p>
                </div>
                <div class="section-header">
                    <div><span class="eyebrow">ALL YOUR MIXES</span><h2>Your Collection</h2></div>
                    <button class="create-button" id="addPlaylistBtnSecondary" type="button"><span>＋</span> Create Playlist</button>
                </div>
                <div class="playlist-container" id="myPlaylistContainer"></div>
                <p class="empty-message" id="myPlaylistEmpty" hidden>Kamu belum memiliki playlist.</p>
            </section>

            <!-- FAVORITES -->
            <section class="page-view" id="view-favorites" aria-labelledby="favoritesTitle">
                <div class="page-heading">
                    <span class="eyebrow">YOUR MOST LOVED</span>
                    <h1 id="favoritesTitle">Favorite <span>Playlists.</span></h1>
                    <p>Your favorite playlists are waiting for you.</p>
                </div>
                <div class="playlist-container" id="favoriteContainer"></div>
                <p class="empty-message" id="favoriteEmpty" hidden>Belum ada playlist favorit. Tekan ikon ♡ pada playlist untuk menambahkannya.</p>
            </section>

            <!-- RECENTLY PLAYED -->
            <section class="page-view" id="view-recent" aria-labelledby="recentTitle">
                <div class="page-heading">
                    <span class="eyebrow">BACK TO YOUR MOMENTS</span>
                    <h1 id="recentTitle">Recently <span>Played.</span></h1>
                    <p>Pick up where you left off.</p>
                </div>
                <div class="playlist-container" id="recentContainer"></div>
                <p class="empty-message" id="recentEmpty" hidden>Playlist yang kamu buka akan muncul di sini.</p>
            </section>

            <!-- MY SONGS -->
            <section class="page-view" id="view-songs" aria-labelledby="songsTitle">
                <div class="page-heading">
                    <span class="eyebrow">YOUR PERSONAL MUSIC LIBRARY</span>
                    <h1 id="songsTitle">My <span>Songs.</span></h1>
                    <p>Kelola lagu MP3 dan audio dari tautan langsung dalam satu tempat.</p>
                </div>

                <section class="songs-library" aria-label="Koleksi lagu">
                    <div class="songs-toolbar">
                        <div>
                            <span class="eyebrow">YOUR SOUNDTRACK</span>
                            <h2>All Tracks <span id="songsCount">0 songs</span></h2>
                        </div>
                        <button class="create-button" id="addSongBtn" type="button"><span>＋</span> Add Song</button>
                    </div>

                    <div class="songs-filter-row">
                        <div class="song-filter-group" role="group" aria-label="Filter sumber lagu">
                            <button class="song-filter active" type="button" data-song-filter="all" aria-pressed="true">All Songs</button>
                            <button class="song-filter" type="button" data-song-filter="upload" aria-pressed="false">MP3 Uploads</button>
                            <button class="song-filter" type="button" data-song-filter="url" aria-pressed="false">Audio URLs</button>
                        </div>
                        <span class="song-library-note">MP3 up to 15 MB per file</span>
                    </div>

                    <div class="song-grid" id="songsGrid"></div>
                    <p class="empty-message" id="songsEmpty" hidden>Belum ada lagu. Tambahkan MP3 atau URL audio pertamamu.</p>
                </section>
            </section>

            <footer class="app-footer">
                <span>AUDORA © <span id="currentYear">2026</span></span>
                <span>MADE FOR EVERY MOOD ✦</span>
            </footer>
        </main>
    </div>


    <!-- Pemutar musik Audora -->
    <section class="audio-player-bar" id="audioPlayerBar" aria-label="Pemutar musik" hidden>
        <div class="player-track-info">
            <div class="player-cover" aria-hidden="true">♫</div>
            <div class="player-track-text">
                <strong id="playerTitle">Belum ada lagu diputar</strong>
                <span id="playerArtist">Pilih lagu dari My Songs</span>
            </div>
        </div>
        <div class="player-main-controls">
            <div class="player-buttons">
                <button class="player-icon-button" id="playerPrevBtn" type="button" aria-label="Lagu sebelumnya" title="Lagu sebelumnya">|◀</button>
                <button class="player-play-button" id="playerPlayBtn" type="button" aria-label="Putar" title="Putar">▶</button>
                <button class="player-icon-button" id="playerNextBtn" type="button" aria-label="Lagu berikutnya" title="Lagu berikutnya">▶|</button>
            </div>
            <div class="player-progress-row">
                <span id="playerCurrentTime">0:00</span>
                <input id="playerProgress" type="range" min="0" max="100" value="0" step="0.1" aria-label="Posisi lagu">
                <span id="playerDuration">0:00</span>
            </div>
        </div>
        <div class="player-volume-control">
            <span aria-hidden="true">♪</span>
            <input id="playerVolume" type="range" min="0" max="1" value="0.8" step="0.05" aria-label="Volume">
        </div>
    </section>
    <audio id="audioPlayer" preload="metadata"></audio>

    <!-- Modal global untuk Create, Edit, dan Delete -->
    <div class="modal-backdrop" id="modalBackdrop" hidden>
        <section class="modal-card" role="dialog" aria-modal="true" aria-labelledby="modalTitle" aria-describedby="modalDescription">
            <button class="modal-close" id="modalCloseBtn" type="button" aria-label="Tutup dialog">×</button>
            <div class="modal-content" id="modalContent"></div>
        </section>
    </div>

    <!-- Notifikasi dalam aplikasi -->
    <div class="toast-region" id="toastRegion" aria-live="polite" aria-atomic="true"></div>

    <script src="script.js" defer></script>
</body>
</html>
