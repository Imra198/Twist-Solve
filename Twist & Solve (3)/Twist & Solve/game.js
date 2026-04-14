

class PuzzlePiece {
    constructor(id, image, correctRow, correctCol) {
        this.id = id;
        this.image = image;
        this.correctRow = correctRow;
        this.correctCol = correctCol;
        this.currentRow = null;
        this.currentCol = null;
        this.rotation = 0; // in degrees
    }
    rotate() {
        this.rotation = (this.rotation + 90) % 360;
    }
}

//Board class goes here

class Board {
    constructor(size, image, ctx) {
        this.size = size;
        this.image = image;
        this.ctx = ctx;
        this.pieces = [];
        this.pieceSize= ctx.canvas.width / size;
        this.emptyRow = size - 1;
        this.emptyCol = size - 1;
        this.createPieces(image);
        this.shuffle();
        
        this.draw();
    }

   shuffle() {
    let flat;
    do {
        flat = [];
        for (let r = 0; r < this.size; r++) {
            for (let c = 0; c < this.size; c++) {
                if (this.pieces[r][c]) {// Only add non-null pieces to the flat array
                    flat.push(this.pieces[r][c]); //add pieces to flat array for shuffling, skip empty space
                }
            }
        }

        // Shuffle using Fisher-Yates algorithm
        for (let i = flat.length - 1; i > 0; i--) {// Loop backwards through the array
            const j = Math.floor(Math.random() * (i + 1));// Generate random index from 0 to i
            [flat[i], flat[j]] = [flat[j], flat[i]]; // Swap elements at indices i and j
        }
        // put pieces back
        let index = 0;
        for (let r = 0; r < this.size; r++) {
            for (let c = 0; c < this.size; c++) {
                if (r === this.size - 1 && c === this.size - 1) {   
                    this.pieces[r][c] = null; // Empty space
                } else {
                    const piece = flat[index++];
                    this.pieces[r][c] = piece;
                    piece.currentRow = r;
                    piece.currentCol = c;
                }
            }
        }
        this.emptyCol = this.size - 1;
        this.emptyRow = this.size - 1;
    } while (!this.isSolvable());
}

isSolvable() {
    const arr = [];//

    for (let r = 0; r < this.size; r++) {
        for (let c = 0; c < this.size; c++) {//goes through each piece in the board
            const piece = this.pieces[r][c];// Get piece at current position
            if (piece) {
                arr.push(piece.id);// Add piece ID to array for inversion count
            }
        }
    }

    let inversions = 0;// Count inversions in the array of piece IDs
    for (let i = 0; i < arr.length; i++) {
        for (let j = i + 1; j < arr.length; j++) {
            if (arr[i] > arr[j]) { inversions++; }// Increment count if a higher ID piece comes before a lower ID piece
        }
    }

   // For odd grid sizes, the puzzle is solvable if the number of inversions is even
    if (this.size % 2 === 1) {
        return inversions % 2 === 0;
}
    // For even grid sizes, the puzzle is solvable if:
    // - the blank is on an even row counting from the bottom and the number of inversions is odd
    // - the blank is on an odd row counting from the bottom and the number of inversions is even
    const blankRowFromBottom = this.size - this.emptyRow;
    if (blankRowFromBottom % 2 === 0) {
        return inversions % 2 === 1;
    } else {
        return inversions % 2 === 0;
    }
}


// Create pieces by slicing the image into a grid based on the specified size
createPieces(image) {
        const w = image.width / this.size;
        const h = image.height / this.size;
        
        for (let r = 0; r < this.size; r++) {
            this.pieces[r] = [];

            for (let c = 0; c < this.size; c++) {
                if (r === this.size - 1 && c === this.size - 1) {
                    this.pieces[r][c] = null; // Empty space
                    continue;
                }
                const pieceCanvas = document.createElement('canvas');
                pieceCanvas.width = w;
                pieceCanvas.height = h;
                pieceCanvas
                    .getContext('2d')
                    .drawImage(image, c * w, r * h, w, h, 0, 0, w, h);

                const piece = new PuzzlePiece(r * this.size + c, pieceCanvas, r, c);
                piece.currentRow = r;
                piece.currentCol = c;
                this.pieces[r][c] = piece;
            }
        }
    }


        draw() {
            this.ctx.clearRect(0, 0, this.ctx.canvas.width, this.ctx.canvas.height);
            for (let r = 0; r < this.size; r++) {
                for (let c = 0; c < this.size; c++) {
                    const piece = this.pieces[r][c];    
                    if (!piece) continue; // Skip empty space
                    
                    this.ctx.save();
                    this.ctx.translate(
                        c * this.pieceSize + this.pieceSize / 2,
                        r * this.pieceSize + this.pieceSize / 2
                    );
                    this.ctx.rotate((piece.rotation * Math.PI) / 180);
                    this.ctx.drawImage(
                        piece.image,
                        -this.pieceSize / 2,
                        -this.pieceSize / 2,
                        this.pieceSize,
                        this.pieceSize
                    );
                    this.ctx.restore();
                }
            }
        }

    }

// Game controller goes here
const canvas = document.getElementById("boardCanvas");
const ctx = canvas.getContext("2d");

// Variable to hold the board instance and timer
// let is used when variables will change during the game
let board = null;
let time = 0;
let timerId = null;
let moves = 0;

// DOM References
// const variable ie startBTN references can not be reassigned
const startBTN = document.getElementById("startBtn");
const movesLabel = document.getElementById("moves");
const timerLabel = document.getElementById("timer");

// Functions
function startTimer() {
    clearInterval(timerId);
    time = 0;

    timerId = setInterval(() => {
        time++;
        const minutes = String(Math.floor(time / 60)).padStart(2, '0');
        const seconds = String(time % 60).padStart(2, '0');
        document.getElementById("timer").textContent = `Time: ${minutes}:${seconds}`;
    }, 1000);
}

// add an event listener ie mouse controls when the board exists, buttons 

const resetBTN = document.getElementById("resetBtn");// Reset button event listener
resetBTN.addEventListener("click", () => {
    if (board) return; // Do nothing if board isn't initialized
    board.shuffle();
    board.draw();
    moves = 0;
    movesLabel.textContent = `Moves: ${moves}`;
    startTimer();
});

canvas.addEventListener("contextmenu", e=> e.preventDefault()); // Disable right-click menu

// Listen for mouse clicks on the canvas to move or rotate pieces
canvas.addEventListener("mousedown", e => {
    if (!board) return;// Ignore clicks if board isn't initialized
    const row = Math.floor(e.offsetY / board.pieceSize);// Calculate row index based on click position and piece size
    const col = Math.floor(e.offsetX / board.pieceSize);
    
    const piece = board.pieces[row]?.[col];
    if (!piece) return; // Clicked on empty space

    //Right-click rotates the piece
    if (e.button === 2) {// Right-click
        piece.rotate();
        board.draw();

        // Check for win condition after rotation
        if (checkWin()) {
            clearInterval(timerId);
            setTimeout(() => {
                alert(`Congratulations! You solved the puzzle in ${moves} moves and ${timerLabel.textContent.slice(6)}.`);
            }, 100);
        }
    } 

    // Left-click moves the piece if it's adjacent to the empty space
    if (e.button === 0) {// Left-click
        const isAdjacent =
            (row === board.emptyRow && Math.abs(col - board.emptyCol) === 1) ||
            (col === board.emptyCol && Math.abs(row - board.emptyRow) === 1);   

        if (isAdjacent) {
           // move piece to empty space
            board.pieces[board.emptyRow][board.emptyCol] = piece;
            board.pieces[row][col] = null;

            piece.currentRow = board.emptyRow;
            piece.currentCol = board.emptyCol;

            board.emptyRow = row;
            board.emptyCol = col;

            moves++;
            movesLabel.textContent = `Moves: ${moves}`;

            board.draw();
            // Check for win condition after move
            if (checkWin()) {
                clearInterval(timerId);
                setTimeout(() => {
                    alert(`Congratulations! You solved the puzzle in ${moves} moves and ${timerLabel.textContent.slice(6)}.`);
                }, 100);
            }
            
        }

    }
});

// Check for win condition after each move or rotation
function checkWin() {
    for (let r = 0; r < board.size; r++) {
        for (let c = 0; c < board.size; c++) {
            const piece = board.pieces[r][c];

            if (!piece) continue; // Skip empty space

            if (piece.currentRow !== piece.correctRow || piece.currentCol !== piece.correctCol || piece.rotation !== 0) {
                return false; // Not in correct position or orientation
            }
        }
    }
    return true; // All pieces are in correct position and orientation
}

// Start button event listener and image loading
const imageInput = document.getElementById("imageInput");
startBTN.addEventListener("click", () => {
    const size = parseInt(document.querySelector('input[name="level"]:checked').value);
    const file = imageInput.files[0];
    if (!file) {
        alert("Please select an image to start the game.");
        return;
    }
    const image
     = new Image();
    image
    .onload = () => {

        // Resize canvas to fit the image
        canvas.width = image
         .width;
        canvas.height = image
         .height;

        board = new Board(size, image
            , ctx);
        moves = 0;
        movesLabel.textContent = `Moves: ${moves}`;
        startTimer();
    };
    image.src = URL.createObjectURL(file);
});