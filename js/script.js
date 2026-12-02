// ======================================
// PUZZLE ADVENTURE - 10 LEVEL
// ======================================

const homeScreen = document.getElementById("homeScreen");
const gameScreen = document.getElementById("gameScreen");
const resultScreen = document.getElementById("resultScreen");

const board = document.getElementById("board");
const piecesArea = document.getElementById("pieces");

const timerText = document.getElementById("timer");
const scoreText = document.getElementById("score");
const progressText = document.getElementById("progress");
const feedback = document.getElementById("feedback");

const instructions = document.getElementById("instructions");

// DATA GAMBAR 10 LEVEL
const levels = [
    {
        name: "Pulau Tropis",
        size: 3,
        image: "https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1200&q=85"
    },
    {
        name: "Kucing Lucu",
        size: 3,
        image: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=1200&q=85"
    },
    {
        name: "Kota Malam",
        size: 4,
        image: "https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1200&q=85"
    },
    {
        name: "Bunga Berwarna",
        size: 4,
        image: "https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=1200&q=85"
    },
    {
        name: "Gajah",
        size: 5,
        image: "https://images.unsplash.com/photo-1564760055775-d63b17a55c44?auto=format&fit=crop&w=1200&q=85"
    },
    {
        name: "Aurora",
        size: 5,
        image: "https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=1200&q=85"
    },
    {
        name: "Burung Berwarna",
        size: 6,
        image: "https://images.unsplash.com/photo-1552728089-57bdde30beb3?auto=format&fit=crop&w=1200&q=85"
    },
    {
        name: "Arsitektur Kota",
        size: 6,
        image: "https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&w=1200&q=85"
    },
    {
        name: "Galaksi",
        size: 7,
        image: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=1200&q=85"
    },
    {
        name: "Pegunungan Salju",
        size: 7,
        image: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1200&q=85"
    }
];

// VARIABEL GAME
let currentLevel = 0;
let order = [];
let placed = new Set();

let seconds = 0;
let moves = 0;

let timerId = null;
let started = false;

let activeDrag = null;
let ghost = null;

let totalScore = 0;
let levelScore = 0;

// FORMAT WAKTU
function formatTime(value) {
    const min = String(Math.floor(value / 60)).padStart(2, "0");
    const sec = String(value % 60).padStart(2, "0");

    return `${min}:${sec}`;
}

// ACAK POTONGAN
function shuffle(array) {
    const result = [...array];

    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [result[i], result[j]] = [result[j], result[i]];
    }

    if (result.every((value, index) => value === index)) {
        [result[0], result[1]] = [result[1], result[0]];
    }

    return result;
}

// FEEDBACK
function setFeedback(message, type = "") {
    feedback.textContent = message;
    feedback.className = `feedback ${type}`;
}

// GAMBAR PUZZLE
function setPuzzleImage(url) {
    document.documentElement.style.setProperty(
        "--image",
        `url("${url}")`
    );
}

// MEMBUAT POTONGAN GAMBAR
function makeTileImage(index, size) {
    const row = Math.floor(index / size);
    const col = index % size;

    const image = document.createElement("div");

    image.className = "tile-image";

    image.style.setProperty(
        "--bg-size",
        `${size * 100}% ${size * 100}%`
    );

    const x = (col / (size - 1)) * 100;
    const y = (row / (size - 1)) * 100;

    image.style.backgroundPosition = `${x}% ${y}%`;

    return image;
}

// MEMULAI LEVEL
function startLevel(levelIndex) {
    clearInterval(timerId);

    currentLevel = levelIndex;

    const level = levels[currentLevel];

    const size = level.size;
    const total = size * size;

    seconds = 0;
    moves = 0;
    levelScore = 0;

    placed = new Set();
    started = true;

    order = shuffle(
        Array.from({ length: total }, (_, i) => i)
    );

    // INFORMASI LEVEL
    document.getElementById("topLevel").textContent =
        `LEVEL ${currentLevel + 1}/10`;

    document.getElementById("levelTitle").textContent =
        `Level ${currentLevel + 1} – ${level.name}`;

    document.getElementById("levelProgressBar").style.width =
        `${((currentLevel + 1) / 10) * 100}%`;

    // RESET TAMPILAN
    timerText.textContent = "00:00";
    scoreText.textContent = "0";
    progressText.textContent = `0/${total}`;

    setPuzzleImage(level.image);

    setFeedback("Tarik potongan gambar ke kotak yang cocok.");

    homeScreen.classList.add("hidden");
    resultScreen.classList.add("hidden");
    gameScreen.classList.remove("hidden");

    // UKURAN PUZZLE
    board.style.setProperty("--grid-size", size);
    piecesArea.style.setProperty("--grid-size", size);

    buildBoard(total);
    buildPieces(size);

    // TIMER
    timerId = setInterval(() => {
        seconds++;
        timerText.textContent = formatTime(seconds);
    }, 1000);
}

// MEMBUAT PAPAN PUZZLE
function buildBoard(total) {
    board.innerHTML = "";

    for (let i = 0; i < total; i++) {
        const slot = document.createElement("div");

        slot.className = "slot";
        slot.dataset.target = i;

        board.appendChild(slot);
    }
}

// MEMBUAT POTONGAN
function buildPieces(size) {
    piecesArea.innerHTML = "";

    order.forEach((pieceIndex) => {
        const tile = document.createElement("div");

        tile.className = "tile";
        tile.dataset.piece = pieceIndex;

        tile.setAttribute("role", "button");
        tile.setAttribute(
            "aria-label",
            `Potongan gambar ${pieceIndex + 1}`
        );

        tile.appendChild(makeTileImage(pieceIndex, size));

        tile.addEventListener("pointerdown", onPointerDown);

        piecesArea.appendChild(tile);
    });
}

// SAAT POTONGAN DITEKAN
function onPointerDown(event) {
    if (!started || event.button !== 0) return;

    const tile = event.currentTarget;
    const pieceIndex = Number(tile.dataset.piece);

    if (placed.has(pieceIndex)) return;

    event.preventDefault();

    const rect = tile.getBoundingClientRect();

    activeDrag = {
        tile,
        pieceIndex,
        offsetX: event.clientX - rect.left,
        offsetY: event.clientY - rect.top
    };

    tile.classList.add("dragging");

    ghost = document.createElement("div");
    ghost.className = "drag-ghost";

    ghost.appendChild(
        makeTileImage(pieceIndex, levels[currentLevel].size)
    );

    document.body.appendChild(ghost);

    moveGhost(event.clientX, event.clientY);

    document.addEventListener("pointermove", onPointerMove);
    document.addEventListener("pointerup", onPointerUp, { once: true });
    document.addEventListener("pointercancel", onPointerCancel, { once: true });
}

// MENGGERAKKAN POTONGAN
function moveGhost(x, y) {
    if (!ghost || !activeDrag) return;

    ghost.style.left = `${x - activeDrag.offsetX}px`;
    ghost.style.top = `${y - activeDrag.offsetY}px`;
}

// SAAT POTONGAN DIGERAKKAN
function onPointerMove(event) {
    if (!activeDrag) return;

    moveGhost(event.clientX, event.clientY);

    const target = document
        .elementFromPoint(event.clientX, event.clientY)
        ?.closest(".slot");

    document.querySelectorAll(".slot.over").forEach(slot => {
        slot.classList.remove("over");
    });

    if (target && !target.classList.contains("correct")) {
        target.classList.add("over");
    }
}

// MEMBERSIHKAN DRAG
function cleanDrag() {
    document.removeEventListener("pointermove", onPointerMove);

    document.querySelectorAll(".slot.over").forEach(slot => {
        slot.classList.remove("over");
    });

    if (activeDrag) {
        activeDrag.tile.classList.remove("dragging");
    }

    if (ghost) {
        ghost.remove();
    }

    ghost = null;
    activeDrag = null;
}

// DRAG DIBATALKAN
function onPointerCancel() {
    cleanDrag();
}

// SAAT POTONGAN DILEPASKAN
function onPointerUp(event) {
    document.removeEventListener("pointermove", onPointerMove);

    if (!activeDrag) return;

    const target = document
        .elementFromPoint(event.clientX, event.clientY)
        ?.closest(".slot");

    const { tile, pieceIndex } = activeDrag;

    tile.classList.remove("dragging");

    document.querySelectorAll(".slot.over").forEach(slot => {
        slot.classList.remove("over");
    });

    const size = levels[currentLevel].size;

    // JIKA POSISI BENAR
    if (
        target &&
        Number(target.dataset.target) === pieceIndex &&
        !placed.has(pieceIndex)
    ) {
        target.classList.add("correct");
        target.innerHTML = "";

        target.appendChild(makeTileImage(pieceIndex, size));

        placed.add(pieceIndex);
        tile.classList.add("placed");

        moves++;

        setFeedback("Hebat! Potongan berhasil dipasang!", "good");

        updateStats();

        if (placed.size === size * size) {
            finishLevel();
        }

    } else if (target) {
        moves++;

        setFeedback("Belum tepat! Coba tempatkan di kotak lain.", "bad");

        updateStats();
    }

    if (ghost) {
        ghost.remove();
    }

    ghost = null;
    activeDrag = null;
}

// MENGHITUNG SKOR
function updateStats() {
    const total = levels[currentLevel].size ** 2;

    progressText.textContent = `${placed.size}/${total}`;

    const correctPoints = placed.size * 100;
    const penalty = Math.max(0, moves - placed.size) * 5;

    levelScore = Math.max(0, correctPoints - penalty);

    scoreText.textContent = levelScore;
}

// MENYELESAIKAN LEVEL
function finishLevel() {
    started = false;
    clearInterval(timerId);

    const total = levels[currentLevel].size ** 2;

    const timeBonus = Math.max(0, 300 - seconds);
    const movePenalty = Math.max(0, moves - total) * 5;

    levelScore = Math.max(
        0,
        total * 100 + timeBonus - movePenalty
    );

    totalScore += levelScore;

    const isFinalLevel = currentLevel === levels.length - 1;

    // HASIL AKHIR
    document.getElementById("finalScore").textContent = levelScore;
    document.getElementById("finalTime").textContent = formatTime(seconds);
    document.getElementById("finalMoves").textContent = moves;
    document.getElementById("totalScore").textContent = totalScore;

    if (isFinalLevel) {
        document.getElementById("resultIcon").textContent = "👑";

        document.getElementById("resultEyebrow").textContent =
            "SEMUA LEVEL SELESAI";

        document.getElementById("resultTitle").textContent =
            "Petualangan Berhasil!";

        document.getElementById("resultMessage").textContent =
            "Luar biasa! Kamu berhasil menaklukkan seluruh 10 level Puzzle Adventure.";

        document.getElementById("nextBtn").textContent =
            "Main Lagi dari Level 1 ↻";

    } else {
        document.getElementById("resultIcon").textContent = "🏆";

        document.getElementById("resultEyebrow").textContent =
            `LEVEL ${currentLevel + 1} SELESAI`;

        document.getElementById("resultTitle").textContent =
            "Kerja Bagus!";

        document.getElementById("resultMessage").textContent =
            `Level ${currentLevel + 2} sudah terbuka. Siap melanjutkan petualangan?`;

        document.getElementById("nextBtn").textContent =
            "Level Berikutnya →";
    }

    gameScreen.classList.add("hidden");
    resultScreen.classList.remove("hidden");
}

// TOMBOL MULAI
document.getElementById("startBtn").addEventListener("click", () => {
    totalScore = 0;
    startLevel(0);
});

// TOMBOL ULANGI
document.getElementById("restartBtn").addEventListener("click", () => {
    startLevel(currentLevel);
});

// TOMBOL LEVEL BERIKUTNYA
document.getElementById("nextBtn").addEventListener("click", () => {
    if (currentLevel === levels.length - 1) {
        totalScore = 0;
        startLevel(0);
    } else {
        startLevel(currentLevel + 1);
    }
});

// KEMBALI KE HALAMAN UTAMA
document.getElementById("homeBtn").addEventListener("click", () => {
    clearInterval(timerId);

    started = false;

    resultScreen.classList.add("hidden");
    gameScreen.classList.add("hidden");
    homeScreen.classList.remove("hidden");

    document.getElementById("topLevel").textContent = "LEVEL 1/10";
});

// PETUNJUK PERMAINAN
document.getElementById("howBtn").addEventListener("click", () => {
    instructions.showModal();
});

document.getElementById("closeDialog").addEventListener("click", () => {
    instructions.close();
});

document.getElementById("gotItBtn").addEventListener("click", () => {
    instructions.close();
});

// TOMBOL BANTUAN
document.getElementById("hintBtn").addEventListener("click", () => {
    const size = levels[currentLevel].size;

    setFeedback(
        `Petunjuk: puzzle ini terdiri dari ${size} × ${size} potongan. Cocokkan setiap potongan dengan bagian gambarnya.`
    );
});