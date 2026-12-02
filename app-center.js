document.addEventListener("DOMContentLoaded", () => {
    const $ = (id) => document.getElementById(id);

    const backgroundVideo = $("appCenterBackground");
    const appListScreen = $("appListScreen");
    const appDetailsScreen = $("appDetailsScreen");
    const backButton = $("backButton");
    const gameCenterButton = $("gameCenterButton");
    const detailsBackButton = $("detailsBackButton");
    const installButton = $("installButton");
    const installModal = $("installModal");
    const modalClose = $("modalClose");
    const downloadButton = $("downloadButton");
    const downloadMessage = $("downloadMessage");
    const downloadCount = $("downloadCount");
    const downloadStatus = $("downloadStatus");

    const detailsIcon = $("detailsIcon");
    const detailsTitle = $("detailsTitle");
    const detailsDeveloper = $("detailsDeveloper");
    const detailsTags = $("detailsTags");
    const detailsVersion = $("detailsVersion");
    const detailsDescription = $("detailsDescription");
    const detailsWhatsNew = $("detailsWhatsNew");
    const safeDownloadText = $("safeDownloadText");
    const modalIcon = $("modalIcon");
    const modalTitle = $("modalTitle");
    const modalSubtitle = $("modalSubtitle");

    // Keep each app's release repository separate.
    const APPS = {
        privateVault: {
            name: "Private Vault",
            icon: "🔐",
            version: "1.0.1",
            category: ["PRIVACY", "STORAGE", "ANDROID"],
            description: "Private Vault is a personal Android app for securely storing private files, images, videos and audio.",
            whatsNew: "Private Vault v1.0.1.",
            releaseTag: "v1.0.1",
            apkName: "private-vault.apk",
            repository: "selvarajann66/selva-games"
        },

        doodleJump: {
            name: "Doodle Jump Astro",
            icon: "★",
            version: "1.0.2",
            category: ["ARCADE", "ADVENTURE", "ANDROID"],
            description: "Doodle Jump Astro is an arcade adventure game from SELVA.",
            whatsNew: "Updated Doodle Jump Astro Android release. Cleaned and optimized the project package.",
            releaseTag: "v1.0.2",
            apkName: "DoodleJumpAstro-app-release.apk",
            repository: "selvarajann66/selvaweb"
        },

        music: {
            name: "Music",
            icon: "🎵",
            version: "1",
            category: ["MUSIC", "ENTERTAINMENT", "ANDROID"],
            description: "Music is an offline-first Android music player designed for anime music lovers, with library, playlists, albums, artists, folders, history, lyrics, favorites and Game Center integration.",
            whatsNew: "Music v1 — initial release.",
            releaseTag: "v1",
            apkName: "music.apk",
            repository: "selvarajann66/selva-games"
        }
    };

    let currentApp = APPS.privateVault;

    function getApkUrl(app) {
        return `https://github.com/${app.repository}/releases/download/${encodeURIComponent(app.releaseTag)}/${encodeURIComponent(app.apkName)}`;
    }

    function getReleaseApiUrl(app) {
        return `https://api.github.com/repos/${app.repository}/releases/tags/${encodeURIComponent(app.releaseTag)}`;
    }

    if (backgroundVideo) {
        backgroundVideo.muted = true;
        backgroundVideo.play().catch(() => {
            console.log("Background autoplay waiting for browser permission.");
        });
    }

    function showAppList() {
        appDetailsScreen.classList.remove("active");
        appListScreen.classList.add("active");
        window.scrollTo({ top: 0, behavior: "auto" });
    }

    function updateDetails(app) {
        currentApp = app;
        detailsIcon.textContent = app.icon;
        detailsTitle.innerHTML = `${app.name} <span class="verified">✓</span>`;
        detailsDeveloper.textContent = "SELVA";
        detailsTags.innerHTML = app.category.map(tag => `<span>${tag}</span>`).join("");
        detailsVersion.textContent = `Version ${app.version}`;
        detailsDescription.textContent = app.description;
        detailsWhatsNew.textContent = app.whatsNew;
        safeDownloadText.textContent = `Official ${app.name} APK hosted through SELVA's GitHub Release.`;
        modalIcon.textContent = app.icon;
        modalTitle.textContent = app.name;
        modalSubtitle.textContent = `SELVA • Android • v${app.version}`;
        downloadMessage.textContent = "Android will handle the APK installation after the download.";
    }

    function showAppDetails(app) {
        updateDetails(app);
        appListScreen.classList.remove("active");
        appDetailsScreen.classList.add("active");
        window.scrollTo({ top: 0, behavior: "auto" });
        loadDownloadCount();
    }

    $("privateVaultApp")?.addEventListener("click", () => showAppDetails(APPS.privateVault));
    $("doodleJumpApp")?.addEventListener("click", () => showAppDetails(APPS.doodleJump));
    $("musicApp")?.addEventListener("click", () => showAppDetails(APPS.music));
    detailsBackButton?.addEventListener("click", showAppList);

    backButton?.addEventListener("click", () => {
        window.location.href = "home.html";
    });

    gameCenterButton?.addEventListener("click", () => {
        window.location.href = "game-center.html";
    });

    installButton?.addEventListener("click", () => {
        installModal.classList.remove("hidden");
        document.body.style.overflow = "hidden";
    });

    function closeModal() {
        installModal.classList.add("hidden");
        document.body.style.overflow = "";
    }

    modalClose?.addEventListener("click", closeModal);
    installModal?.addEventListener("click", (event) => {
        if (event.target === installModal) closeModal();
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !installModal.classList.contains("hidden")) {
            closeModal();
        }
    });

    downloadButton?.addEventListener("click", () => {
        const link = document.createElement("a");
        link.href = getApkUrl(currentApp);
        link.download = currentApp.apkName;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        document.body.appendChild(link);
        link.click();
        link.remove();
        downloadMessage.textContent = "Download started. Android will handle the installation step.";
    });

    async function loadDownloadCount() {
        if (!downloadCount || !downloadStatus) return;

        downloadCount.textContent = "—";
        downloadStatus.textContent = "Checking GitHub Releases...";

        try {
            const response = await fetch(getReleaseApiUrl(currentApp), {
                headers: { "Accept": "application/vnd.github+json" }
            });

            if (!response.ok) throw new Error(`GitHub API returned ${response.status}`);

            const release = await response.json();
            const asset = release.assets?.find(item => item.name === currentApp.apkName);

            if (!asset) {
                downloadCount.textContent = "0";
                downloadStatus.textContent = "APK asset not found.";
                return;
            }

            downloadCount.textContent = Number(asset.download_count).toLocaleString();
            downloadStatus.textContent = "Downloads from GitHub Releases";
        } catch (error) {
            console.warn("Download count error:", error);
            downloadCount.textContent = "—";
            downloadStatus.textContent = "Download count unavailable.";
        }
    }

    updateDetails(APPS.privateVault);
    loadDownloadCount();
});
