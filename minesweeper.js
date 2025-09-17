const readline = require('node:readline/promises');

class Square {
    constructor(horizontal, vertical, isMine, status) {
        this.horizontal = horizontal;
        this.vertical = vertical;
        this.isMine = isMine;   
        this.status = status;
        this.number = undefined;
    }

    openSquaresAround(minesweep, struct) {
        // Parte de cima
        if (this.horizontal - 1 >= 0) {
            minesweep[this.horizontal - 1][this.vertical].openSquare(minesweep, struct);
        }

        if (this.horizontal - 1 >= 0 && this.vertical - 1 >= 0) {
            minesweep[this.horizontal - 1][this.vertical - 1].openSquare(minesweep, struct);
        }

        if(this.horizontal - 1 >= 0 && this.vertical + 1 < struct.horizontal) {
            minesweep[this.horizontal - 1][this.vertical + 1].openSquare(minesweep, struct);
        }

        // Parte do meio
        if (this.vertical - 1 >= 0) {
            minesweep[this.horizontal][this.vertical - 1].openSquare(minesweep, struct);
        }

        if(this.vertical + 1 < struct.horizontal) {
            minesweep[this.horizontal][this.vertical + 1].openSquare(minesweep, struct);
        }

        // Parte debaixo
        if (this.horizontal + 1 < struct.vertical) {
            minesweep[this.horizontal + 1][this.vertical].openSquare(minesweep, struct);
        }

        if (this.horizontal + 1 < struct.vertical && this.vertical - 1 > 0) {
            minesweep[this.horizontal + 1][this.vertical - 1].openSquare(minesweep, struct);
        }

        if (this.horizontal + 1 < struct.vertical && this.vertical + 1 < struct.horizontal) {
           minesweep[this.horizontal + 1][this.vertical + 1].openSquare(minesweep, struct);
        }
    }

    verifySquaresAround(minesweep, struct) {
        let mineCounter = 0;

        // Parte acima
        if (this.horizontal - 1 >= 0) {
            if(minesweep[this.horizontal - 1][this.vertical].isMine === true) { mineCounter++ }
        }

        if (this.horizontal - 1 >= 0 && this.vertical - 1 >= 0) {
            if(minesweep[this.horizontal - 1][this.vertical - 1].isMine === true) { mineCounter++ }
        }

        if(this.horizontal - 1 >= 0 && this.vertical + 1 < struct.horizontal) {
            if(minesweep[this.horizontal - 1][this.vertical + 1].isMine === true) { mineCounter++ }
        }

        // Parte do meio
        if (this.vertical - 1 >= 0) {
            if(minesweep[this.horizontal][this.vertical - 1].isMine === true) { mineCounter++ }
        }

        if(this.vertical + 1 < struct.horizontal) {
            if(minesweep[this.horizontal][this.vertical + 1].isMine === true) { mineCounter++ }
        }

        // Parte abaixo
        if (this.horizontal + 1 < struct.vertical) {
            if(minesweep[this.horizontal + 1][this.vertical].isMine === true) { mineCounter++ }
        }

        if (this.horizontal + 1 < struct.vertical && this.vertical - 1 >= 0) {
            if(minesweep[this.horizontal + 1][this.vertical - 1].isMine === true) { mineCounter++ }
        }

        if (this.horizontal + 1 < struct.vertical && this.vertical + 1 < struct.horizontal) {
            if(minesweep[this.horizontal + 1][this.vertical + 1].isMine === true) { mineCounter++ }
        }

        return mineCounter;
    }

    openSquare (minesweep, struct) {
        if(this.status === 'Open') { return }
        this.status = 'Open';

        if (this.isMine === true) { return }

        this.number = this.verifySquaresAround(minesweep, struct);
        if(this.number === 0) { this.openSquaresAround(minesweep, struct) }
    }
}

class Board {
    constructor(horizontal, vertical, mines, minesList) {
        this.horizontal = horizontal;
        this.vertical = vertical;
        this.mines = mines;
        this.minesList = minesList;
    }
}

async function inputCoordinates() {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });
    
    const coordinates = await rl.question('Escreva a coordenada: ');
    rl.close();
    return coordinates;
};

async function inputDifficulty() {
    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout
    });
    
    const coordinates = await rl.question('Escreva a dificuldade: ');
    rl.close();
    return coordinates;
};

function minesweepConfig (difficult) {
    let [horizontal, vertical, mines, ilegal] = ['', '', '', ''];
    switch (difficult) {
        case '1': // fácil
            horizontal = 10;
            vertical = 8;
            mines = 10;
            ilegal = false;
            break;
        case '2': // médio
            horizontal = 18;
            vertical = 14;
            mines = 40;
            ilegal = false;
            break; 
        case '3': // difícil
            horizontal = 18;
            vertical = 24;
            mines = 99;
            ilegal = false;
            break;
        default:
            ilegal = true;
    }

    return {horizontal: horizontal, vertical: vertical, mines: mines, ilegal: ilegal};
}

function getRandomInt (max) {
    let generateRandom = Math.floor(Math.random() * Number(max));
    return generateRandom;
}

function createMinesList (dimension, mines) {
    let collectionTest = {};
    let minesList = [];

    while (true) {
        const minePosition = getRandomInt(dimension);

        if(collectionTest[minePosition] === undefined) {
            minesList.push(minePosition);
            collectionTest[minePosition] = true;
        }

        if(minesList.length === mines) { break }
    }

    minesList.sort((a, b) => a - b);
    return minesList;
}

function minesweepStruct (struct) {
    let { horizontal, vertical, mines } = struct;
    const dimension = horizontal * vertical;

    const minesList = createMinesList(dimension, mines);

    let mineQuantity = 0;
    let line = [];
    let minesweep = [];

    for(let i = 0; i < (horizontal * vertical); i++) {
        let horizontal_square = Math.floor(i/horizontal);
        let vertical_square = i % horizontal;
        let isMine = (i === minesList[mineQuantity]);
        let status = 'Closed';

        if (isMine) { mineQuantity++ }
        
        let square = new Square(horizontal_square, vertical_square, isMine, status);
        line.push(square);

        if(line.length % horizontal === 0) {
            minesweep.push(line);
            line = [];
        }
    }

    return [minesweep, minesList];
}

function squareData (element) {
    if (element.status === 'Closed') {
        return '■';
    } 
     
    if (element.isMine === true) {
        return '🅞';
    }

    return element.number;
}

function minesweepData (config, struct) {
    let { horizontal, vertical } = config;

    let boardView = [];
    let closedSquares = 0;

    for(let i = 0; i < vertical; i++) {
        let line = [];
        for(let j = 0; j < horizontal; j++) {

            let element = struct[i][j];
            if(element.status === 'Closed') { closedSquares++ }

            line.push(squareData(element));
        }
        line = line.join(' ');
        boardView.push(line);
    }

    return [boardView, closedSquares]
}

function generateCoordinate (numberPosition, struct) {
    const { horizontal } = struct;
    let coordinate = [];

    let firstCordinate = Math.floor(numberPosition/horizontal);
    let secondCordinate = numberPosition - (firstCordinate * horizontal);

    coordinate.push(firstCordinate)
    coordinate.push(secondCordinate);

    return coordinate;
}

function moveMine (square, struct, minesweep) {
    const { horizontal, vertical, mines, minesList } = struct;

    square.isMine = false;
    let squarePosition = (horizontal * square.horizontal) + (square.vertical);

    let newMinePosition;
    while(true) {
        newMinePosition = getRandomInt(horizontal * vertical);

        let isNumberOnList = false;
        for(let i = 0; i < mines; i++) {
            if(newMinePosition === minesList[i]) { isNumberOnList = true }
        }

        if(isNumberOnList === false) { break }
    }

    struct.minesList = struct.minesList.filter((mines) => mines !== squarePosition);
    struct.minesList.push(newMinePosition);

    let coordinate = generateCoordinate(newMinePosition, struct);
    minesweep[coordinate[0]][coordinate[1]].isMine = true;
}

async function main() {
    let config;
    while(true) {
        let difficult = await inputDifficulty();
        config = minesweepConfig(difficult);

        if(config.ilegal === false) { break }
        console.log('Insira uma dificuldade justa...');
    }

    let struct = new Board(config.horizontal, config.vertical, config.mines);
    let [minesweep, minesList] = minesweepStruct(struct);
    
    struct = new Board(config.horizontal, config.vertical, config.mines, minesList); 
    console.log(struct.minesList);

    for(let i = 0; ;i++) {
        let [boardView, closedSquares] = minesweepData(config, minesweep);
        if(closedSquares === struct.mines) { return console.log('Parabéns, você ganhou!') }

        console.log(boardView);
        let coordinates;
        
        while (true) {
            coordinates = await inputCoordinates();
            coordinates = coordinates.split(' ');

            if(
                coordinates[0] <= (struct.vertical - 1) && 
                coordinates[0] >= 0 &&
                coordinates[1] <= (struct.horizontal - 1) &&
                coordinates[1] >= 0
            ) { break }
            console.log('Coordenadas inválidas');
        }

        let square = minesweep[coordinates[0]][coordinates[1]];

        if(i === 0 && square.isMine === true) {
            moveMine(square, struct, minesweep);
        };

        square.openSquare(minesweep, struct);
        if(square.isMine === true) { return console.log('Você clicou numa bomba. Skill issue...') }
    }
}
main();