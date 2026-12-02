'use strict';

// ============================================================
// AUDORA — interaksi antarmuka dan pengelolaan playlist
// Endpoint PHP yang digunakan: get/create/edit/delete_playlists.php
// ============================================================

const getElement = (id) => document.getElementById(id);

const searchInput = getElement('searchInput');
const playlistContainer = getElement('playlistContainer');
const discoverPlaylistContainer = getElement('discoverPlaylistContainer');
const myPlaylistContainer = getElement('myPlaylistContainer');
const favoriteContainer = getElement('favoriteContainer');
const recentContainer = getElement('recentContainer');
const songsGrid = getElement('songsGrid');
const songsEmpty = getElement('songsEmpty');
const songsCount = getElement('songsCount');
const addSongBtn = getElement('addSongBtn');
const songFilterButtons = document.querySelectorAll('[data-song-filter]');
const audioPlayer = getElement('audioPlayer');
const audioPlayerBar = getElement('audioPlayerBar');
const playerTitle = getElement('playerTitle');
const playerArtist = getElement('playerArtist');
const playerPlayBtn = getElement('playerPlayBtn');
const playerPrevBtn = getElement('playerPrevBtn');
const playerNextBtn = getElement('playerNextBtn');
const playerProgress = getElement('playerProgress');
const playerCurrentTime = getElement('playerCurrentTime');
const playerDuration = getElement('playerDuration');
const playerVolume = getElement('playerVolume');

const emptyMessage = getElement('emptyMessage');
const discoverEmptyMessage = getElement('discoverEmptyMessage');
const myPlaylistEmpty = getElement('myPlaylistEmpty');
const favoriteEmpty = getElement('favoriteEmpty');
const recentEmpty = getElement('recentEmpty');

const addPlaylistBtn = getElement('addPlaylistBtn');
const addPlaylistBtnSecondary = getElement('addPlaylistBtnSecondary');
const navLinks = document.querySelectorAll('.nav-link');
const pageViews = document.querySelectorAll('.page-view');
const pageGreeting = getElement('pageGreeting');
const cursorGlow = getElement('cursorGlow');

const modalBackdrop = getElement('modalBackdrop');
const modalContent = getElement('modalContent');
const modalCloseBtn = getElement('modalCloseBtn');
const toastRegion = getElement('toastRegion');
const clearMoodBtn = getElement('clearMoodBtn');

let playlists = [];
let songs = [];
let activeSongFilter = 'all';
let currentSongId = null;
let currentView = 'home';
let activeMood = null;
let toastTimer = null;
let lastFocusedElement = null;
let isSaving = false;

const pageTitles = {
    home: 'Home',
    discover: 'Discover Your Sound',
    playlists: 'My Music Collection',
    favorites: 'Your Favorite Music',
    recent: 'Recently Played',
    songs: 'Your Music Library'
};

const moodKeywords = {
    chill: ['chill', 'relax', 'calm', 'slow', 'lofi', 'lo-fi'],
    ocean: ['ocean', 'peace', 'dream', 'calm', 'sea', 'rain', 'ambient'],
    lovely: ['lovely', 'happy', 'love', 'happiness', 'joy', 'cheerful'],
    golden: ['golden', 'sun', 'hour', 'beautiful', 'warm', 'sunset']
};

// ------------------------- Penyimpanan lokal -------------------------
function getStoredArray(key) {
    try {
        const value = JSON.parse(localStorage.getItem(key) || '[]');
        return Array.isArray(value) ? value.map(String) : [];
    } catch (error) {
        console.warn('Data lokal Audora tidak dapat dibaca:', error);
        return [];
    }
}

let favorites = getStoredArray('audoraFavorites');
let recentlyPlayed = getStoredArray('audoraRecent');

function saveStoredArray(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.warn('Data lokal Audora tidak dapat disimpan:', error);
        showToast('Penyimpanan browser penuh atau tidak tersedia.', 'error');
    }
}

function saveFavorites() {
    saveStoredArray('audoraFavorites', favorites);
}

function saveRecentlyPlayed() {
    saveStoredArray('audoraRecent', recentlyPlayed);
}

// ------------------------- Notifikasi toast -------------------------
function showToast(message, type = 'success') {
    if (!toastRegion) return;

    if (toastTimer) window.clearTimeout(toastTimer);
    toastRegion.innerHTML = '';

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    const icon = document.createElement('span');
    icon.className = 'toast-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = type === 'error' ? '!' : type === 'warning' ? '•' : '✓';

    const text = document.createElement('span');
    text.className = 'toast-message';
    text.textContent = message;

    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'toast-close';
    close.setAttribute('aria-label', 'Tutup notifikasi');
    close.textContent = '×';
    close.addEventListener('click', () => toast.remove());

    toast.append(icon, text, close);
    toastRegion.appendChild(toast);

    requestAnimationFrame(() => toast.classList.add('show'));
    toastTimer = window.setTimeout(() => {
        toast.classList.remove('show');
        window.setTimeout(() => toast.remove(), 240);
    }, 3600);
}

// ------------------------- Modal global -------------------------
function openModal(contentElement) {
    if (!modalBackdrop || !modalContent) return;

    lastFocusedElement = document.activeElement;
    modalContent.innerHTML = '';
    modalContent.appendChild(contentElement);
    modalBackdrop.hidden = false;
    document.body.classList.add('modal-open');

    const focusTarget = modalContent.querySelector('input, textarea, button');
    if (focusTarget) window.setTimeout(() => focusTarget.focus(), 30);
}

function closeModal() {
    if (!modalBackdrop || modalBackdrop.hidden) return;

    modalBackdrop.hidden = true;
    document.body.classList.remove('modal-open');
    modalContent.innerHTML = '';

    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
        lastFocusedElement.focus();
    }
}

function createModalHeading(eyebrow, title, description) {
    const wrapper = document.createElement('div');
    wrapper.className = 'modal-heading';

    const label = document.createElement('span');
    label.className = 'eyebrow';
    label.textContent = eyebrow;

    const heading = document.createElement('h2');
    heading.id = 'modalTitle';
    heading.textContent = title;

    const detail = document.createElement('p');
    detail.id = 'modalDescription';
    detail.textContent = description;

    wrapper.append(label, heading, detail);
    return wrapper;
}

function createPlaylistForm(mode, playlist = null) {
    const isEdit = mode === 'edit';
    const form = document.createElement('form');
    form.className = 'playlist-form';
    form.id = 'playlistModalForm';
    form.noValidate = true;

    form.appendChild(createModalHeading(
        isEdit ? 'REFINE YOUR COLLECTION' : 'ADD TO YOUR COLLECTION',
        isEdit ? 'Edit Playlist' : 'Create Playlist',
        isEdit ? 'Perbarui nama dan deskripsi playlist kamu.' : 'Buat ruang baru untuk musik yang kamu sukai.'
    ));

    const nameLabel = document.createElement('label');
    nameLabel.className = 'form-label';
    nameLabel.htmlFor = 'playlistNameInput';
    nameLabel.textContent = 'Nama playlist';

    const nameInput = document.createElement('input');
    nameInput.className = 'form-control';
    nameInput.id = 'playlistNameInput';
    nameInput.name = 'name';
    nameInput.type = 'text';
    nameInput.maxLength = 255;
    nameInput.placeholder = 'Contoh: Late Night Thoughts';
    nameInput.required = true;
    nameInput.value = isEdit ? String(playlist.name || '') : '';

    const descriptionLabel = document.createElement('label');
    descriptionLabel.className = 'form-label';
    descriptionLabel.htmlFor = 'playlistDescriptionInput';
    descriptionLabel.textContent = 'Deskripsi';

    const descriptionInput = document.createElement('textarea');
    descriptionInput.className = 'form-control form-textarea';
    descriptionInput.id = 'playlistDescriptionInput';
    descriptionInput.name = 'description';
    descriptionInput.rows = 4;
    descriptionInput.maxLength = 2000;
    descriptionInput.placeholder = 'Ceritakan suasana playlist ini (opsional)...';
    descriptionInput.value = isEdit ? String(playlist.description || '') : '';

    const hint = document.createElement('small');
    hint.className = 'form-hint';
    hint.textContent = 'Nama maksimal 255 karakter. Deskripsi boleh dikosongkan.';

    const error = document.createElement('p');
    error.className = 'form-error';
    error.id = 'playlistFormError';
    error.hidden = true;

    const actions = document.createElement('div');
    actions.className = 'modal-actions';

    const cancelButton = document.createElement('button');
    cancelButton.type = 'button';
    cancelButton.className = 'secondary-button';
    cancelButton.textContent = 'Cancel';
    cancelButton.addEventListener('click', closeModal);

    const submitButton = document.createElement('button');
    submitButton.type = 'submit';
    submitButton.className = 'primary-button modal-submit';
    submitButton.textContent = isEdit ? 'Save Changes' : 'Create Playlist';

    actions.append(cancelButton, submitButton);
    form.append(nameLabel, nameInput, descriptionLabel, descriptionInput, hint, error, actions);

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (isSaving) return;

        const name = nameInput.value.trim();
        const description = descriptionInput.value.trim();

        if (!name) {
            error.textContent = 'Nama playlist wajib diisi.';
            error.hidden = false;
            nameInput.focus();
            return;
        }

        if (name.length > 255) {
            error.textContent = 'Nama playlist maksimal 255 karakter.';
            error.hidden = false;
            nameInput.focus();
            return;
        }

        error.hidden = true;
        await submitPlaylist(mode, playlist, name, description, submitButton, error);
    });

    return form;
}

function createPlaylist() {
    openModal(createPlaylistForm('create'));
}

function editPlaylist(playlist) {
    openModal(createPlaylistForm('edit', playlist));
}

function openDeleteConfirmation(playlist) {
    const panel = document.createElement('div');
    panel.className = 'confirm-panel';
    panel.appendChild(createModalHeading(
        'PLEASE CONFIRM',
        'Delete Playlist?',
        'Playlist ini akan dihapus dari koleksi Audora kamu. Tindakan ini tidak dapat dibatalkan.'
    ));

    const name = document.createElement('div');
    name.className = 'delete-target';
    name.textContent = playlist.name;

    const actions = document.createElement('div');
    actions.className = 'modal-actions';

    const cancelButton = document.createElement('button');
    cancelButton.type = 'button';
    cancelButton.className = 'secondary-button';
    cancelButton.textContent = 'Keep Playlist';
    cancelButton.addEventListener('click', closeModal);

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'danger-button';
    deleteButton.textContent = 'Yes, Delete';
    deleteButton.addEventListener('click', async () => {
        if (isSaving) return;
        deleteButton.disabled = true;
        deleteButton.textContent = 'Deleting...';
        await deletePlaylist(playlist.id);
    });

    actions.append(cancelButton, deleteButton);
    panel.append(name, actions);
    openModal(panel);
}

modalCloseBtn?.addEventListener('click', closeModal);
modalBackdrop?.addEventListener('click', (event) => {
    if (event.target === modalBackdrop) closeModal();
});
document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modalBackdrop && !modalBackdrop.hidden) closeModal();
});

// ------------------------- Efek kursor -------------------------
if (cursorGlow && window.matchMedia('(pointer: fine)').matches) {
    document.addEventListener('pointermove', (event) => {
        cursorGlow.style.left = `${event.clientX}px`;
        cursorGlow.style.top = `${event.clientY}px`;
        cursorGlow.classList.add('is-visible');
    }, { passive: true });

    document.addEventListener('pointerleave', () => cursorGlow.classList.remove('is-visible'));
}

// ------------------------- Navigasi halaman -------------------------
function updateGreeting() {
    const hour = new Date().getHours();
    const greeting = hour < 11 ? 'Good Morning' : hour < 15 ? 'Good Afternoon' : hour < 18 ? 'Good Evening' : 'Good Evening';
    return `${greeting} ✦`;
}

function showView(viewName) {
    const targetView = getElement(`view-${viewName}`);
    if (!targetView) return;

    currentView = viewName;
    pageViews.forEach((view) => view.classList.toggle('active', view === targetView));

    navLinks.forEach((link) => {
        const isActive = link.dataset.view === viewName;
        link.classList.toggle('active', isActive);
        if (isActive) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
    });

    if (pageGreeting) {
        pageGreeting.textContent = viewName === 'home' ? updateGreeting() : `${pageTitles[viewName] || 'Welcome to Audora'} ✦`;
    }

    if (searchInput) searchInput.value = '';
    if (viewName !== 'discover') activeMood = null;
    updateMoodButtons();
    renderCurrentView();
    if (viewName === 'songs') loadSongs();
    if (searchInput) searchInput.placeholder = viewName === 'songs' ? 'Search your songs...' : 'Search your playlists...';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

navLinks.forEach((link) => {
    link.addEventListener('click', (event) => {
        event.preventDefault();
        showView(link.dataset.view);
    });
});

document.querySelector('.logo')?.addEventListener('click', (event) => {
    event.preventDefault();
    showView('home');
});

getElement('exploreBtn')?.addEventListener('click', () => showView('discover'));
addPlaylistBtn?.addEventListener('click', createPlaylist);
addPlaylistBtnSecondary?.addEventListener('click', createPlaylist);

// ------------------------- Komunikasi dengan PHP -------------------------
async function readJsonResponse(response, fallbackMessage) {
    let result;
    try {
        result = await response.json();
    } catch (error) {
        throw new Error('Server tidak mengirim respons JSON yang valid. Periksa file PHP.');
    }

    if (!response.ok) {
        throw new Error(result && result.message ? result.message : fallbackMessage);
    }
    return result;
}

async function loadPlaylists() {
    try {
        const response = await fetch('get_playlists.php', {
            method: 'GET',
            headers: { 'Accept': 'application/json' },
            cache: 'no-store'
        });
        const data = await readJsonResponse(response, 'Gagal mengambil data playlist.');

        if (!Array.isArray(data)) {
            throw new Error('Format data playlist tidak sesuai. Endpoint harus mengembalikan array JSON.');
        }

        playlists = data;
        const validIds = new Set(playlists.map((playlist) => String(playlist.id)));
        favorites = favorites.filter((id) => validIds.has(id));
        recentlyPlayed = recentlyPlayed.filter((id) => validIds.has(id));
        saveFavorites();
        saveRecentlyPlayed();
        renderCurrentView();
    } catch (error) {
        console.error('Audora loadPlaylists:', error);
        showToast(error.message || 'Playlist gagal dimuat.', 'error');
        setCurrentViewError();
    }
}

async function postForm(url, values, fallbackMessage) {
    const body = new URLSearchParams();
    Object.entries(values).forEach(([key, value]) => body.append(key, String(value)));

    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', 'Accept': 'application/json' },
        body: body.toString()
    });

    const result = await readJsonResponse(response, fallbackMessage);
    if (!result || result.success !== true) {
        throw new Error(result && result.message ? result.message : fallbackMessage);
    }
    return result;
}

async function submitPlaylist(mode, playlist, name, description, submitButton, errorElement) {
    isSaving = true;
    const originalText = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.textContent = mode === 'edit' ? 'Saving...' : 'Creating...';

    try {
        if (mode === 'edit') {
            await postForm('edit_playlist.php', {
                id: playlist.id,
                name,
                description
            }, 'Gagal memperbarui playlist.');
            closeModal();
            showToast('Playlist berhasil diperbarui.', 'success');
        } else {
            await postForm('create_playlist.php', { name, description }, 'Gagal membuat playlist.');
            closeModal();
            showToast('Playlist baru berhasil dibuat.', 'success');
        }

        if (searchInput) searchInput.value = '';
        await loadPlaylists();
        if (mode === 'create') showView('playlists');
    } catch (error) {
        console.error('Audora submitPlaylist:', error);
        errorElement.textContent = error.message || 'Terjadi kesalahan. Silakan coba lagi.';
        errorElement.hidden = false;
        submitButton.disabled = false;
        submitButton.textContent = originalText;
    } finally {
        isSaving = false;
    }
}

async function deletePlaylist(id) {
    isSaving = true;
    try {
        await postForm('delete_playlist.php', { id }, 'Gagal menghapus playlist.');
        favorites = favorites.filter((item) => item !== String(id));
        recentlyPlayed = recentlyPlayed.filter((item) => item !== String(id));
        saveFavorites();
        saveRecentlyPlayed();
        closeModal();
        showToast('Playlist berhasil dihapus.', 'success');
        await loadPlaylists();
    } catch (error) {
        console.error('Audora deletePlaylist:', error);
        showToast(error.message || 'Gagal menghapus playlist.', 'error');
        const deleteButton = modalContent.querySelector('.danger-button');
        if (deleteButton) {
            deleteButton.disabled = false;
            deleteButton.textContent = 'Yes, Delete';
        }
    } finally {
        isSaving = false;
    }
}

// ------------------------- Kartu playlist -------------------------
function createPlaylistCard(playlist, index = 0) {
    const card = document.createElement('article');
    card.className = 'playlist-card';
    card.style.setProperty('--card-index', String(index % 8));

    const cover = document.createElement('div');
    const coverThemes = ['purple', 'blue', 'pink', 'orange'];
    cover.className = `cover ${coverThemes[index % coverThemes.length]}`;
    cover.setAttribute('aria-hidden', 'true');

    const coverOrb = document.createElement('span');
    coverOrb.className = 'cover-orb';
    const coverNote = document.createElement('span');
    coverNote.className = 'cover-note';
    coverNote.textContent = '♫';
    const coverIndex = document.createElement('span');
    coverIndex.className = 'cover-index';
    coverIndex.textContent = `AUDORA MIX / ${String(index + 1).padStart(2, '0')}`;
    cover.append(coverOrb, coverNote, coverIndex);

    const info = document.createElement('div');
    info.className = 'playlist-info';

    const title = document.createElement('h3');
    title.textContent = String(playlist.name || 'Untitled Playlist');

    const description = document.createElement('p');
    description.textContent = String(playlist.description || 'A collection made for your mood.');

    const actions = document.createElement('div');
    actions.className = 'card-actions';

    const favoriteButton = document.createElement('button');
    const isFavorite = favorites.includes(String(playlist.id));
    favoriteButton.type = 'button';
    favoriteButton.className = `favorite-button${isFavorite ? ' is-favorite' : ''}`;
    favoriteButton.textContent = isFavorite ? '♥' : '♡';
    favoriteButton.title = isFavorite ? 'Hapus dari Favorites' : 'Tambah ke Favorites';
    favoriteButton.setAttribute('aria-label', favoriteButton.title);
    favoriteButton.setAttribute('aria-pressed', String(isFavorite));
    favoriteButton.addEventListener('click', () => toggleFavorite(playlist.id));

    const openButton = document.createElement('button');
    openButton.type = 'button';
    openButton.className = 'open-playlist-btn';
    openButton.textContent = 'Open Playlist';
    openButton.addEventListener('click', () => openPlaylist(playlist));

    const editButton = document.createElement('button');
    editButton.type = 'button';
    editButton.className = 'edit-playlist-btn';
    editButton.textContent = 'Edit';
    editButton.addEventListener('click', () => editPlaylist(playlist));

    const deleteButton = document.createElement('button');
    deleteButton.type = 'button';
    deleteButton.className = 'delete-playlist-btn';
    deleteButton.textContent = 'Delete';
    deleteButton.addEventListener('click', () => openDeleteConfirmation(playlist));

    info.append(title, description);
    actions.append(favoriteButton, openButton, editButton, deleteButton);
    card.append(cover, info, actions);
    return card;
}

function renderPlaylistCollection(container, collection) {
    if (!container) return;
    container.innerHTML = '';
    collection.forEach((playlist, index) => {
        container.appendChild(createPlaylistCard(playlist, index));
    });
}

function getSearchResults(collection) {
    const keyword = searchInput ? searchInput.value.toLocaleLowerCase('id').trim() : '';
    if (!keyword) return collection;

    return collection.filter((playlist) => {
        const searchableText = `${playlist.name || ''} ${playlist.description || ''}`.toLocaleLowerCase('id');
        return searchableText.includes(keyword);
    });
}

// ------------------------- Halaman Home / Discover / Library -------------------------
function renderHome() {
    const results = getSearchResults(playlists);
    renderPlaylistCollection(playlistContainer, results);
    if (emptyMessage) {
        emptyMessage.hidden = results.length > 0;
        emptyMessage.textContent = searchInput?.value.trim()
            ? 'Playlist tidak ditemukan. Coba kata kunci lain.'
            : 'Belum ada playlist. Buat playlist pertamamu untuk memulai.';
    }
}

function renderDiscover() {
    let collection = playlists;
    if (activeMood) {
        const keywords = moodKeywords[activeMood] || [];
        collection = collection.filter((playlist) => {
            const text = `${playlist.name || ''} ${playlist.description || ''}`.toLocaleLowerCase('id');
            return keywords.some((keyword) => text.includes(keyword));
        });
    }

    collection = getSearchResults(collection);
    renderPlaylistCollection(discoverPlaylistContainer, collection);

    if (discoverEmptyMessage) {
        discoverEmptyMessage.hidden = collection.length > 0;
        discoverEmptyMessage.textContent = activeMood
            ? 'Belum ada playlist yang cocok dengan mood ini. Coba mood lain atau buat playlist baru.'
            : 'Belum ada playlist untuk ditampilkan. Buat playlist pertamamu di halaman My Playlist.';
    }

    const resultsTitle = getElement('discoverResultsTitle');
    if (resultsTitle) {
        const moodTitle = { chill: 'Chill playlists', ocean: 'Peaceful playlists', lovely: 'Happy playlists', golden: 'Golden Hour playlists' };
        resultsTitle.textContent = activeMood ? moodTitle[activeMood] : 'Explore Playlists';
    }
    if (clearMoodBtn) clearMoodBtn.hidden = !activeMood;
}

function renderMyPlaylists() {
    const results = getSearchResults(playlists);
    renderPlaylistCollection(myPlaylistContainer, results);
    if (myPlaylistEmpty) {
        myPlaylistEmpty.hidden = results.length > 0;
        myPlaylistEmpty.textContent = searchInput?.value.trim() ? 'Playlist tidak ditemukan.' : 'Kamu belum memiliki playlist.';
    }
}

function toggleFavorite(id) {
    const playlistId = String(id);
    if (favorites.includes(playlistId)) {
        favorites = favorites.filter((item) => item !== playlistId);
        showToast('Playlist dihapus dari Favorites.', 'success');
    } else {
        favorites.push(playlistId);
        showToast('Playlist ditambahkan ke Favorites.', 'success');
    }
    saveFavorites();
    renderCurrentView();
}

function renderFavorites() {
    const favoritePlaylists = getSearchResults(playlists.filter((playlist) => favorites.includes(String(playlist.id))));
    renderPlaylistCollection(favoriteContainer, favoritePlaylists);
    if (favoriteEmpty) {
        favoriteEmpty.hidden = favoritePlaylists.length > 0;
        favoriteEmpty.textContent = searchInput?.value.trim()
            ? 'Playlist favorit tidak ditemukan.'
            : 'Belum ada playlist favorit. Tekan ikon ♡ pada playlist untuk menambahkannya.';
    }
}

async function openPlaylist(playlist) {
    const playlistId = String(playlist.id);
    recentlyPlayed = [playlistId, ...recentlyPlayed.filter((id) => id !== playlistId)].slice(0, 12);
    saveRecentlyPlayed();
    await showPlaylistDetails(playlist, false);
}

async function showPlaylistDetails(playlist, showLoading = true) {
    if (showLoading) {
        const loading = document.createElement('div');
        loading.className = 'playlist-detail-panel';
        loading.appendChild(createModalHeading('YOUR COLLECTION', playlist.name, 'Memuat lagu dalam playlist...'));
        const message = document.createElement('p');
        message.className = 'empty-message';
        message.textContent = 'Sedang mengambil daftar lagu...';
        loading.appendChild(message);
        openModal(loading);
    }

    try {
        const response = await fetch(`get_playlist_songs.php?playlist_id=${encodeURIComponent(playlist.id)}`, {
            method: 'GET',
            headers: { 'Accept': 'application/json' },
            cache: 'no-store'
        });
        const result = await readJsonResponse(response, 'Gagal mengambil lagu dari playlist.');
        if (!result || result.success !== true || !Array.isArray(result.songs)) {
            throw new Error(result?.message || 'Data playlist tidak valid.');
        }
        openModal(buildPlaylistDetailsPanel(result.playlist || playlist, result.songs));
    } catch (error) {
        console.error('Audora showPlaylistDetails:', error);
        closeModal();
        showToast(error.message || 'Playlist gagal dibuka.', 'error');
    }
}

function buildPlaylistDetailsPanel(playlist, playlistSongs) {
    const panel = document.createElement('div');
    panel.className = 'playlist-detail-panel';
    panel.appendChild(createModalHeading(
        'PLAYLIST COLLECTION',
        playlist.name || 'Untitled Playlist',
        playlist.description || 'Lagu-lagu yang kamu kumpulkan di playlist ini.'
    ));

    const summary = document.createElement('div');
    summary.className = 'playlist-detail-summary';
    summary.textContent = `${playlistSongs.length} ${playlistSongs.length === 1 ? 'song' : 'songs'} in this playlist`;

    const addSongsButton = document.createElement('button');
    addSongsButton.type = 'button';
    addSongsButton.className = 'primary-button playlist-detail-add';
    addSongsButton.textContent = '+ Add Songs';
    addSongsButton.addEventListener('click', () => openAddSongsToPlaylist(playlist, playlistSongs));

    const songList = document.createElement('div');
    songList.className = 'playlist-track-list';

    if (playlistSongs.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'empty-message';
        empty.textContent = 'Playlist ini masih kosong. Tekan “Add Songs” untuk memasukkan lagu dari My Songs.';
        songList.appendChild(empty);
    } else {
        playlistSongs.forEach((song) => {
            const row = document.createElement('article');
            row.className = 'playlist-track-row';

            const info = document.createElement('div');
            info.className = 'playlist-track-info';
            const title = document.createElement('strong');
            title.textContent = song.title || 'Untitled Song';
            const artist = document.createElement('span');
            artist.textContent = song.artist || 'Unknown Artist';
            info.append(title, artist);

            const actions = document.createElement('div');
            actions.className = 'playlist-track-actions';

            const play = document.createElement('button');
            play.type = 'button';
            play.className = 'playlist-track-play';
            play.textContent = '▶';
            play.title = 'Putar lagu';
            play.setAttribute('aria-label', `Putar ${song.title || 'lagu'}`);
            play.addEventListener('click', () => {
                closeModal();
                playSong(song);
            });

            const remove = document.createElement('button');
            remove.type = 'button';
            remove.className = 'playlist-track-remove';
            remove.textContent = 'Remove';
            remove.addEventListener('click', async () => {
                if (isSaving) return;
                remove.disabled = true;
                remove.textContent = 'Removing...';
                try {
                    await postForm('remove_song_from_playlist.php', {
                        playlist_id: playlist.id,
                        song_id: song.id
                    }, 'Gagal mengeluarkan lagu dari playlist.');
                    showToast('Lagu dikeluarkan dari playlist. Lagu tetap ada di My Songs.', 'success');
                    await showPlaylistDetails(playlist, true);
                } catch (error) {
                    showToast(error.message || 'Gagal mengeluarkan lagu.', 'error');
                    remove.disabled = false;
                    remove.textContent = 'Remove';
                }
            });

            actions.append(play, remove);
            row.append(info, actions);
            songList.appendChild(row);
        });
    }

    const footer = document.createElement('div');
    footer.className = 'modal-actions playlist-detail-footer';
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'secondary-button';
    close.textContent = 'Close';
    close.addEventListener('click', closeModal);
    footer.appendChild(close);

    panel.append(summary, addSongsButton, songList, footer);
    return panel;
}

function buildAddSongToPlaylistForm(song) {
    const form = document.createElement('form');
    form.className = 'playlist-form';
    form.noValidate = true;
    form.appendChild(createModalHeading(
        'ORGANIZE YOUR SOUND',
        'Add to Playlist',
        `Pilih playlist untuk “${song.title || 'lagu ini'}”.`
    ));

    const label = document.createElement('label');
    label.className = 'form-label';
    label.htmlFor = 'targetPlaylistSelect';
    label.textContent = 'Pilih playlist';

    const select = document.createElement('select');
    select.className = 'form-control';
    select.id = 'targetPlaylistSelect';
    select.required = true;
    playlists.forEach((playlist) => {
        const option = document.createElement('option');
        option.value = String(playlist.id);
        option.textContent = playlist.name;
        select.appendChild(option);
    });

    const hint = document.createElement('small');
    hint.className = 'form-hint';
    hint.textContent = 'Lagu akan tetap tersimpan di My Songs dan ditambahkan ke playlist yang dipilih.';

    const error = document.createElement('p');
    error.className = 'form-error';
    error.hidden = true;

    const actions = document.createElement('div');
    actions.className = 'modal-actions';
    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'secondary-button';
    cancel.textContent = 'Cancel';
    cancel.addEventListener('click', closeModal);
    const submit = document.createElement('button');
    submit.type = 'submit';
    submit.className = 'primary-button modal-submit';
    submit.textContent = 'Add to Playlist';
    actions.append(cancel, submit);
    form.append(label, select, hint, error, actions);

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (isSaving) return;
        isSaving = true;
        submit.disabled = true;
        submit.textContent = 'Adding...';
        try {
            await postForm('add_song_to_playlist.php', {
                playlist_id: select.value,
                song_id: song.id
            }, 'Gagal menambahkan lagu ke playlist.');
            const chosen = playlists.find((item) => String(item.id) === select.value);
            closeModal();
            showToast(`“${song.title}” ditambahkan ke “${chosen ? chosen.name : 'playlist'}”.`, 'success');
        } catch (requestError) {
            error.textContent = requestError.message || 'Lagu gagal ditambahkan.';
            error.hidden = false;
            submit.disabled = false;
            submit.textContent = 'Add to Playlist';
        } finally {
            isSaving = false;
        }
    });

    return form;
}

function openAddSongToPlaylist(song) {
    if (!playlists.length) {
        showToast('Buat playlist terlebih dahulu sebelum memasukkan lagu.', 'warning');
        showView('playlists');
        return;
    }
    openModal(buildAddSongToPlaylistForm(song));
}

async function openAddSongsToPlaylist(playlist, currentPlaylistSongs = []) {
    if (!songs.length) await loadSongs();
    const existingIds = new Set(currentPlaylistSongs.map((song) => String(song.id)));
    const availableSongs = songs.filter((song) => !existingIds.has(String(song.id)));

    const panel = document.createElement('div');
    panel.className = 'playlist-detail-panel';
    panel.appendChild(createModalHeading(
        'BUILD YOUR MIX',
        'Add Songs',
        `Pilih lagu dari My Songs untuk ditambahkan ke “${playlist.name}”.`
    ));

    const list = document.createElement('div');
    list.className = 'playlist-add-song-list';
    if (!availableSongs.length) {
        const empty = document.createElement('p');
        empty.className = 'empty-message';
        empty.textContent = songs.length ? 'Semua lagu di My Songs sudah ada di playlist ini.' : 'Belum ada lagu di My Songs. Tambahkan MP3 atau URL audio terlebih dahulu.';
        list.appendChild(empty);
    } else {
        availableSongs.forEach((song) => {
            const row = document.createElement('div');
            row.className = 'playlist-add-song-row';
            const info = document.createElement('div');
            info.className = 'playlist-track-info';
            const title = document.createElement('strong');
            title.textContent = song.title || 'Untitled Song';
            const artist = document.createElement('span');
            artist.textContent = song.artist || 'Unknown Artist';
            info.append(title, artist);

            const add = document.createElement('button');
            add.type = 'button';
            add.className = 'playlist-add-one-button';
            add.textContent = '+ Add';
            add.addEventListener('click', async () => {
                if (isSaving) return;
                isSaving = true;
                add.disabled = true;
                add.textContent = 'Adding...';
                try {
                    await postForm('add_song_to_playlist.php', {
                        playlist_id: playlist.id,
                        song_id: song.id
                    }, 'Gagal menambahkan lagu ke playlist.');
                    showToast(`“${song.title}” ditambahkan ke playlist.`, 'success');
                    const updated = [...currentPlaylistSongs, song];
                    await openAddSongsToPlaylist(playlist, updated);
                } catch (error) {
                    showToast(error.message || 'Gagal menambahkan lagu.', 'error');
                    add.disabled = false;
                    add.textContent = '+ Add';
                } finally {
                    isSaving = false;
                }
            });
            row.append(info, add);
            list.appendChild(row);
        });
    }

    const footer = document.createElement('div');
    footer.className = 'modal-actions playlist-detail-footer';
    const back = document.createElement('button');
    back.type = 'button';
    back.className = 'secondary-button';
    back.textContent = 'Back to Playlist';
    back.addEventListener('click', () => showPlaylistDetails(playlist, true));
    footer.appendChild(back);
    panel.append(list, footer);
    openModal(panel);
}

function renderRecent() {
    const recentPlaylists = recentlyPlayed
        .map((id) => playlists.find((playlist) => String(playlist.id) === id))
        .filter(Boolean);
    const results = getSearchResults(recentPlaylists);
    renderPlaylistCollection(recentContainer, results);
    if (recentEmpty) {
        recentEmpty.hidden = results.length > 0;
        recentEmpty.textContent = searchInput?.value.trim()
            ? 'Playlist tidak ditemukan di Recently Played.'
            : 'Playlist yang kamu buka akan muncul di sini.';
    }
}

function renderCurrentView() {
    switch (currentView) {
        case 'home': renderHome(); break;
        case 'discover': renderDiscover(); break;
        case 'playlists': renderMyPlaylists(); break;
        case 'favorites': renderFavorites(); break;
        case 'recent': renderRecent(); break;
        case 'songs': renderSongs(); break;
        default: renderHome();
    }
}

function setCurrentViewError() {
    const activeEmpty = {
        home: emptyMessage,
        discover: discoverEmptyMessage,
        playlists: myPlaylistEmpty,
        favorites: favoriteEmpty,
        recent: recentEmpty,
        songs: songsEmpty
    }[currentView];
    if (activeEmpty) {
        activeEmpty.hidden = false;
        activeEmpty.textContent = currentView === 'songs'
            ? 'Lagu gagal dimuat. Pastikan tabel songs sudah dibuat dan database aktif.'
            : 'Playlist gagal dimuat. Pastikan Apache, MySQL, dan koneksi database aktif.';
    }
}

// ------------------------- Pencarian -------------------------
searchInput?.addEventListener('input', renderCurrentView);

// ------------------------- Filter mood -------------------------
function updateMoodButtons() {
    document.querySelectorAll('.mood-card').forEach((button) => {
        const selected = button.dataset.mood === activeMood;
        button.classList.toggle('selected', selected);
        button.setAttribute('aria-pressed', String(selected));
    });
    if (clearMoodBtn) clearMoodBtn.hidden = !activeMood;
}

document.querySelectorAll('.mood-card').forEach((button) => {
    button.addEventListener('click', () => {
        const mood = button.dataset.mood;
        activeMood = activeMood === mood ? null : mood;
        updateMoodButtons();
        renderDiscover();
        getElement('discoverPlaylistContainer')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
});

clearMoodBtn?.addEventListener('click', () => {
    activeMood = null;
    updateMoodButtons();
    renderDiscover();
});

// Shortcut pencarian: Ctrl/Command + K

// ============================================================
// MY SONGS — upload MP3, URL audio, dan pemutar musik
// ============================================================

const MAX_AUDIO_BYTES = 15 * 1024 * 1024;

async function loadSongs() {
    if (!songsGrid) return;
    try {
        const response = await fetch('get_songs.php', {
            method: 'GET',
            headers: { 'Accept': 'application/json' },
            cache: 'no-store'
        });
        const result = await readJsonResponse(response, 'Gagal mengambil koleksi lagu.');
        if (!result || result.success !== true || !Array.isArray(result.songs)) {
            throw new Error(result && result.message ? result.message : 'Format data lagu tidak valid.');
        }
        songs = result.songs;
        renderSongs();
        syncCurrentPlayerSong();
    } catch (error) {
        console.error('Audora loadSongs:', error);
        if (songsEmpty) {
            songsEmpty.hidden = false;
            songsEmpty.textContent = error.message || 'Lagu gagal dimuat. Periksa database.';
        }
        if (songsCount) songsCount.textContent = '—';
        showToast(error.message || 'Koleksi lagu gagal dimuat.', 'error');
    }
}

function formatAudioTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
    const minutes = Math.floor(seconds / 60);
    const remaining = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${minutes}:${remaining}`;
}

function getVisibleSongs() {
    const keyword = searchInput ? searchInput.value.toLocaleLowerCase('id').trim() : '';
    return songs.filter((song) => {
        const matchesFilter = activeSongFilter === 'all' || song.source_type === activeSongFilter;
        const searchable = `${song.title || ''} ${song.artist || ''}`.toLocaleLowerCase('id');
        return matchesFilter && searchable.includes(keyword);
    });
}

function renderSongs() {
    if (!songsGrid) return;
    const filteredSongs = getVisibleSongs();
    songsGrid.innerHTML = '';

    if (songsCount) {
        const count = songs.length;
        songsCount.textContent = `${count} ${count === 1 ? 'song' : 'songs'}`;
    }

    filteredSongs.forEach((song, index) => {
        const card = document.createElement('article');
        card.className = 'song-card';
        card.style.setProperty('--song-index', String(index % 8));

        const artwork = document.createElement('div');
        artwork.className = `song-artwork song-artwork-${index % 4}`;
        artwork.setAttribute('aria-hidden', 'true');
        const artworkNote = document.createElement('span');
        artworkNote.textContent = '♫';
        const artworkOrbit = document.createElement('i');
        artwork.append(artworkOrbit, artworkNote);

        const details = document.createElement('div');
        details.className = 'song-details';
        const title = document.createElement('h3');
        title.textContent = String(song.title || 'Untitled Song');
        const artist = document.createElement('p');
        artist.textContent = String(song.artist || 'Unknown Artist');
        const source = document.createElement('span');
        source.className = `song-source-badge ${song.source_type === 'upload' ? 'source-upload' : 'source-url'}`;
        source.textContent = song.source_type === 'upload' ? 'MP3 UPLOAD' : 'AUDIO URL';
        details.append(title, artist, source);

        const actions = document.createElement('div');
        actions.className = 'song-card-actions';

        const playButton = document.createElement('button');
        playButton.type = 'button';
        playButton.className = 'song-play-button';
        playButton.textContent = currentSongId === String(song.id) && audioPlayer && !audioPlayer.paused ? 'Playing' : '▶ Play';
        playButton.addEventListener('click', () => {
            if (currentSongId === String(song.id) && audioPlayer && !audioPlayer.paused) {
                audioPlayer.pause();
            } else if (currentSongId === String(song.id) && audioPlayer && audioPlayer.paused) {
                audioPlayer.play().catch(() => showToast('Audio tidak dapat diputar oleh browser.', 'error'));
            } else {
                playSong(song);
            }
        });

        const addToPlaylistButton = document.createElement('button');
        addToPlaylistButton.type = 'button';
        addToPlaylistButton.className = 'song-add-playlist-button';
        addToPlaylistButton.textContent = '+ Add to Playlist';
        addToPlaylistButton.addEventListener('click', () => openAddSongToPlaylist(song));

        const editButton = document.createElement('button');
        editButton.type = 'button';
        editButton.className = 'song-edit-button';
        editButton.textContent = 'Edit';
        editButton.addEventListener('click', () => openSongForm('edit', song));

        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.className = 'song-delete-button';
        deleteButton.textContent = 'Delete';
        deleteButton.addEventListener('click', () => openSongDeleteConfirmation(song));

        actions.append(playButton, addToPlaylistButton, editButton, deleteButton);
        card.append(artwork, details, actions);
        songsGrid.appendChild(card);
    });

    if (songsEmpty) {
        songsEmpty.hidden = filteredSongs.length > 0;
        if (songs.length === 0) {
            songsEmpty.textContent = 'Belum ada lagu. Tambahkan MP3 atau URL audio pertamamu.';
        } else if (searchInput && searchInput.value.trim()) {
            songsEmpty.textContent = 'Lagu tidak ditemukan. Coba kata kunci lain.';
        } else {
            songsEmpty.textContent = 'Tidak ada lagu pada filter ini.';
        }
    }
}

function updateSongFilterButtons() {
    songFilterButtons.forEach((button) => {
        const selected = button.dataset.songFilter === activeSongFilter;
        button.classList.toggle('active', selected);
        button.setAttribute('aria-pressed', String(selected));
    });
}

songFilterButtons.forEach((button) => {
    button.addEventListener('click', () => {
        activeSongFilter = button.dataset.songFilter || 'all';
        updateSongFilterButtons();
        renderSongs();
    });
});

function appendSongFormField(form, labelText, input, helpText = '') {
    const group = document.createElement('div');
    group.className = 'song-form-field';
    const label = document.createElement('label');
    label.className = 'form-label';
    label.htmlFor = input.id;
    label.textContent = labelText;
    group.append(label, input);
    if (helpText) {
        const hint = document.createElement('small');
        hint.className = 'form-hint';
        hint.textContent = helpText;
        group.appendChild(hint);
    }
    form.appendChild(group);
}

function openSongForm(mode = 'create', song = null) {
    const isEdit = mode === 'edit';
    const form = document.createElement('form');
    form.className = 'playlist-form song-form';
    form.noValidate = true;
    form.enctype = 'multipart/form-data';

    form.appendChild(createModalHeading(
        isEdit ? 'UPDATE YOUR LIBRARY' : 'EXPAND YOUR SOUND',
        isEdit ? 'Edit Song' : 'Add a Song',
        'Tambahkan file MP3 dari perangkat atau tautan audio langsung dari internet.'
    ));

    const titleInput = document.createElement('input');
    titleInput.className = 'form-control';
    titleInput.id = 'songTitleInput';
    titleInput.name = 'title';
    titleInput.type = 'text';
    titleInput.maxLength = 255;
    titleInput.required = true;
    titleInput.placeholder = 'Contoh: Midnight City';
    titleInput.value = isEdit ? String(song.title || '') : '';
    appendSongFormField(form, 'Judul lagu', titleInput);

    const artistInput = document.createElement('input');
    artistInput.className = 'form-control';
    artistInput.id = 'songArtistInput';
    artistInput.name = 'artist';
    artistInput.type = 'text';
    artistInput.maxLength = 255;
    artistInput.placeholder = 'Nama artis (opsional)';
    artistInput.value = isEdit ? String(song.artist || '') : '';
    appendSongFormField(form, 'Artis', artistInput);

    const sourceSelect = document.createElement('select');
    sourceSelect.className = 'form-control';
    sourceSelect.id = 'songSourceType';
    sourceSelect.name = 'source_type';
    [
        { value: 'upload', label: 'Upload file MP3 dari perangkat' },
        { value: 'url', label: 'Gunakan URL audio langsung' }
    ].forEach((item) => {
        const option = document.createElement('option');
        option.value = item.value;
        option.textContent = item.label;
        sourceSelect.appendChild(option);
    });
    sourceSelect.value = isEdit ? song.source_type : 'upload';
    appendSongFormField(form, 'Sumber audio', sourceSelect, 'Pilih salah satu sumber audio. Kamu bisa mengubahnya saat mengedit lagu.');

    const uploadGroup = document.createElement('div');
    uploadGroup.className = 'song-form-field';
    uploadGroup.id = 'songUploadGroup';
    const fileLabel = document.createElement('label');
    fileLabel.className = 'form-label';
    fileLabel.htmlFor = 'songAudioFile';
    fileLabel.textContent = 'File MP3';
    const fileInput = document.createElement('input');
    fileInput.className = 'form-control form-file-control';
    fileInput.id = 'songAudioFile';
    fileInput.name = 'audio_file';
    fileInput.type = 'file';
    fileInput.accept = '.mp3,audio/mpeg';
    const fileHint = document.createElement('small');
    fileHint.className = 'form-hint';
    fileHint.textContent = isEdit && song.source_type === 'upload'
        ? 'Kosongkan jika ingin tetap menggunakan file MP3 yang sekarang. Maksimal 15 MB.'
        : 'Format MP3 saja. Maksimal 15 MB.';
    uploadGroup.append(fileLabel, fileInput, fileHint);
    form.appendChild(uploadGroup);

    const urlGroup = document.createElement('div');
    urlGroup.className = 'song-form-field';
    urlGroup.id = 'songUrlGroup';
    const urlLabel = document.createElement('label');
    urlLabel.className = 'form-label';
    urlLabel.htmlFor = 'songAudioUrl';
    urlLabel.textContent = 'URL audio';
    const urlInput = document.createElement('input');
    urlInput.className = 'form-control';
    urlInput.id = 'songAudioUrl';
    urlInput.name = 'audio_url';
    urlInput.type = 'url';
    urlInput.maxLength = 2048;
    urlInput.placeholder = 'https://domain.com/audio/song.mp3';
    urlInput.value = isEdit && song.source_type === 'url' ? String(song.audio_src || '') : '';
    const urlHint = document.createElement('small');
    urlHint.className = 'form-hint';
    urlHint.textContent = 'Gunakan tautan langsung ke file audio, bukan halaman YouTube, Spotify, atau halaman web biasa.';
    urlGroup.append(urlLabel, urlInput, urlHint);
    form.appendChild(urlGroup);

    const error = document.createElement('p');
    error.className = 'form-error';
    error.hidden = true;

    const actions = document.createElement('div');
    actions.className = 'modal-actions';
    const cancelButton = document.createElement('button');
    cancelButton.type = 'button';
    cancelButton.className = 'secondary-button';
    cancelButton.textContent = 'Cancel';
    cancelButton.addEventListener('click', closeModal);
    const submitButton = document.createElement('button');
    submitButton.type = 'submit';
    submitButton.className = 'primary-button modal-submit';
    submitButton.textContent = isEdit ? 'Save Song' : 'Add to Library';
    actions.append(cancelButton, submitButton);
    form.append(error, actions);

    const updateSourceFields = () => {
        const useUpload = sourceSelect.value === 'upload';
        uploadGroup.hidden = !useUpload;
        urlGroup.hidden = useUpload;
        fileInput.required = useUpload && !isEdit;
        urlInput.required = !useUpload;
    };
    sourceSelect.addEventListener('change', updateSourceFields);
    updateSourceFields();

    form.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (isSaving) return;
        const title = titleInput.value.trim();
        const artist = artistInput.value.trim();
        const sourceType = sourceSelect.value;

        if (!title) {
            error.textContent = 'Judul lagu wajib diisi.';
            error.hidden = false;
            titleInput.focus();
            return;
        }
        if (title.length > 255 || artist.length > 255) {
            error.textContent = 'Judul dan nama artis maksimal 255 karakter.';
            error.hidden = false;
            return;
        }
        if (sourceType === 'upload') {
            if (!isEdit && !fileInput.files.length) {
                error.textContent = 'Pilih file MP3 terlebih dahulu.';
                error.hidden = false;
                fileInput.focus();
                return;
            }
            if (fileInput.files.length && fileInput.files[0].size > MAX_AUDIO_BYTES) {
                error.textContent = 'Ukuran file maksimal 15 MB.';
                error.hidden = false;
                fileInput.focus();
                return;
            }
            if (isEdit && song.source_type !== 'upload' && !fileInput.files.length) {
                error.textContent = 'Pilih file MP3 baru untuk mengganti sumber URL menjadi upload.';
                error.hidden = false;
                fileInput.focus();
                return;
            }
        } else if (!urlInput.value.trim()) {
            error.textContent = 'URL audio wajib diisi.';
            error.hidden = false;
            urlInput.focus();
            return;
        }

        error.hidden = true;
        const formData = new FormData();
        formData.append('title', title);
        formData.append('artist', artist);
        formData.append('source_type', sourceType);
        if (sourceType === 'url') formData.append('audio_url', urlInput.value.trim());
        if (fileInput.files.length) formData.append('audio_file', fileInput.files[0]);

        await submitSong(mode, song, formData, submitButton, error);
    });

    openModal(form);
}

async function submitSong(mode, song, formData, submitButton, errorElement) {
    isSaving = true;
    submitButton.disabled = true;
    const originalText = submitButton.textContent;
    submitButton.textContent = mode === 'edit' ? 'Saving...' : 'Uploading...';
    try {
        if (mode === 'edit') formData.append('id', String(song.id));
        const endpoint = mode === 'edit' ? 'edit_song.php' : 'create_song.php';
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Accept': 'application/json' },
            body: formData
        });
        const result = await readJsonResponse(response, mode === 'edit' ? 'Gagal memperbarui lagu.' : 'Gagal menambahkan lagu.');
        if (!result || result.success !== true) {
            throw new Error(result && result.message ? result.message : 'Operasi lagu gagal.');
        }
        closeModal();
        showToast(mode === 'edit' ? 'Informasi lagu berhasil diperbarui.' : 'Lagu berhasil ditambahkan ke My Songs.', 'success');
        await loadSongs();
    } catch (error) {
        console.error('Audora submitSong:', error);
        errorElement.textContent = error.message || 'Terjadi kesalahan saat menyimpan lagu.';
        errorElement.hidden = false;
        submitButton.disabled = false;
        submitButton.textContent = originalText;
    } finally {
        isSaving = false;
    }
}

function openSongDeleteConfirmation(song) {
    const panel = document.createElement('div');
    panel.className = 'confirm-panel';
    panel.appendChild(createModalHeading(
        'REMOVE FROM YOUR LIBRARY',
        'Delete this song?',
        'Lagu dan file MP3 yang diunggah ke Audora akan dihapus. Tindakan ini tidak dapat dibatalkan.'
    ));
    const target = document.createElement('div');
    target.className = 'delete-target';
    target.textContent = `${song.title} — ${song.artist || 'Unknown Artist'}`;
    const actions = document.createElement('div');
    actions.className = 'modal-actions';
    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'secondary-button';
    cancel.textContent = 'Keep Song';
    cancel.addEventListener('click', closeModal);
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'danger-button';
    remove.textContent = 'Yes, Delete';
    remove.addEventListener('click', () => deleteSong(song, remove));
    actions.append(cancel, remove);
    panel.append(target, actions);
    openModal(panel);
}

async function deleteSong(song, button) {
    if (isSaving) return;
    isSaving = true;
    button.disabled = true;
    button.textContent = 'Deleting...';
    try {
        const response = await fetch('delete_song.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', 'Accept': 'application/json' },
            body: new URLSearchParams({ id: String(song.id) }).toString()
        });
        const result = await readJsonResponse(response, 'Gagal menghapus lagu.');
        if (!result || result.success !== true) throw new Error(result?.message || 'Gagal menghapus lagu.');

        if (currentSongId === String(song.id)) stopCurrentSong();
        closeModal();
        showToast('Lagu berhasil dihapus dari My Songs.', 'success');
        await loadSongs();
    } catch (error) {
        console.error('Audora deleteSong:', error);
        showToast(error.message || 'Gagal menghapus lagu.', 'error');
        button.disabled = false;
        button.textContent = 'Yes, Delete';
    } finally {
        isSaving = false;
    }
}

addSongBtn?.addEventListener('click', () => openSongForm('create'));

// ------------------------- Audio player -------------------------
function updatePlayerButton() {
    if (!playerPlayBtn || !audioPlayer) return;
    const isPlaying = !audioPlayer.paused;
    playerPlayBtn.textContent = isPlaying ? 'Ⅱ' : '▶';
    playerPlayBtn.setAttribute('aria-label', isPlaying ? 'Jeda' : 'Putar');
    playerPlayBtn.title = isPlaying ? 'Jeda' : 'Putar';
}

function playSong(song) {
    if (!audioPlayer || !song || !song.audio_src) {
        showToast('Sumber audio untuk lagu ini tidak tersedia.', 'error');
        return;
    }
    currentSongId = String(song.id);
    audioPlayer.src = song.audio_src;
    if (playerProgress) playerProgress.value = '0';
    if (playerCurrentTime) playerCurrentTime.textContent = '0:00';
    if (playerDuration) playerDuration.textContent = '0:00';
    audioPlayer.load();
    if (playerTitle) playerTitle.textContent = String(song.title || 'Untitled Song');
    if (playerArtist) playerArtist.textContent = String(song.artist || 'Unknown Artist');
    if (audioPlayerBar) audioPlayerBar.hidden = false;
    renderSongs();
    audioPlayer.play().then(updatePlayerButton).catch((error) => {
        console.error('Audora audio playback:', error);
        showToast('Audio tidak dapat diputar. Pastikan URL merupakan tautan audio langsung dan file dapat diakses.', 'error');
        updatePlayerButton();
    });
}

function stopCurrentSong() {
    if (!audioPlayer) return;
    audioPlayer.pause();
    audioPlayer.removeAttribute('src');
    audioPlayer.load();
    currentSongId = null;
    if (audioPlayerBar) audioPlayerBar.hidden = true;
    if (playerProgress) playerProgress.value = '0';
    if (playerCurrentTime) playerCurrentTime.textContent = '0:00';
    if (playerDuration) playerDuration.textContent = '0:00';
    renderSongs();
}

function syncCurrentPlayerSong() {
    if (!currentSongId) return;
    const current = songs.find((song) => String(song.id) === currentSongId);
    if (!current) {
        stopCurrentSong();
        return;
    }
    if (playerTitle) playerTitle.textContent = String(current.title || 'Untitled Song');
    if (playerArtist) playerArtist.textContent = String(current.artist || 'Unknown Artist');
}

function playAdjacentSong(direction) {
    if (!songs.length) return;
    const index = songs.findIndex((song) => String(song.id) === currentSongId);
    if (index < 0) {
        playSong(songs[0]);
        return;
    }
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= songs.length) {
        if (direction > 0) stopCurrentSong();
        else audioPlayer.currentTime = 0;
        return;
    }
    playSong(songs[nextIndex]);
}

function initializeAudioPlayer() {
    if (!audioPlayer) return;
    audioPlayer.volume = playerVolume ? Number(playerVolume.value) : 0.8;
    playerVolume?.addEventListener('input', () => {
        audioPlayer.volume = Number(playerVolume.value);
    });
    playerPlayBtn?.addEventListener('click', () => {
        if (!currentSongId) {
            if (songs.length) playSong(songs[0]);
            return;
        }
        if (audioPlayer.paused) audioPlayer.play().catch(() => showToast('Audio tidak dapat diputar.', 'error'));
        else audioPlayer.pause();
    });
    playerPrevBtn?.addEventListener('click', () => {
        if (audioPlayer.currentTime > 3) audioPlayer.currentTime = 0;
        else playAdjacentSong(-1);
    });
    playerNextBtn?.addEventListener('click', () => playAdjacentSong(1));
    playerProgress?.addEventListener('input', () => {
        if (Number.isFinite(audioPlayer.duration) && audioPlayer.duration > 0) {
            audioPlayer.currentTime = (Number(playerProgress.value) / 100) * audioPlayer.duration;
        }
    });
    audioPlayer.addEventListener('timeupdate', () => {
        if (!Number.isFinite(audioPlayer.duration) || audioPlayer.duration <= 0) return;
        if (playerProgress) playerProgress.value = String((audioPlayer.currentTime / audioPlayer.duration) * 100);
        if (playerCurrentTime) playerCurrentTime.textContent = formatAudioTime(audioPlayer.currentTime);
    });
    audioPlayer.addEventListener('loadedmetadata', () => {
        if (playerDuration) playerDuration.textContent = formatAudioTime(audioPlayer.duration);
    });
    audioPlayer.addEventListener('play', () => { updatePlayerButton(); renderSongs(); });
    audioPlayer.addEventListener('pause', () => { updatePlayerButton(); renderSongs(); });
    audioPlayer.addEventListener('ended', () => playAdjacentSong(1));
    audioPlayer.addEventListener('error', () => {
        if (currentSongId) showToast('File audio gagal dimuat. Periksa file atau URL sumber audio.', 'error');
        updatePlayerButton();
    });
}

function initializeSongFeature() {
    updateSongFilterButtons();
    initializeAudioPlayer();
}

// ------------------------- Inisialisasi -------------------------
document.addEventListener('keydown', (event) => {
    const isSearchShortcut = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k';
    if (isSearchShortcut) {
        event.preventDefault();
        searchInput?.focus();
    }
});

const currentYear = getElement('currentYear');
if (currentYear) currentYear.textContent = String(new Date().getFullYear());
if (pageGreeting) pageGreeting.textContent = updateGreeting();
updateMoodButtons();
initializeSongFeature();
loadPlaylists();
