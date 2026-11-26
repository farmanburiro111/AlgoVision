
const bars = document.getElementById("bars");
const generateBtn = document.getElementById("generateBtn");
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resetBtn = document.getElementById("resetBtn");
const sortAlgorithm = document.getElementById("sortAlgorithm");
const arraySize = document.getElementById("arraySize");
const speed = document.getElementById("speed");
const sortStatus = document.getElementById("sortStatus");

let array = [];
let sorting = false;
let paused = false;
let stopRequested = false;

function generateArray() {
    if (sorting) return;

    array = [];

    for (let i = 0; i < Number(arraySize.value); i++) {
        array.push(Math.floor(Math.random() * 250) + 20);
    }

    renderBars();
    sortStatus.textContent = "New random array generated.";
}

function renderBars(active = [], sorted = []) {
    bars.innerHTML = "";

    const max = Math.max(...array);

    array.forEach((value, index) => {
        const bar = document.createElement("div");

        bar.style.height = `${(value / max) * 100}%`;
        bar.style.flex = "1";

        bar.style.background = sorted.includes(index)
            ? "#10B981"
            : active.includes(index)
            ? "#D6B36A"
            : "#087A53";

        bar.style.borderRadius = "4px 4px 0 0";
        bar.title = value;

        bars.appendChild(bar);
    });
}

function wait() {
    return new Promise(resolve => {
        const check = () => {
            if (stopRequested) {
                resolve(false);
                return;
            }

            if (paused) {
                setTimeout(check, 100);
                return;
            }

            setTimeout(() => resolve(true),
                101 - Number(speed.value));
        };

        check();
    });
}

async function bubbleSort() {
    const sorted = [];

    for (let i = 0; i < array.length; i++) {
        for (let j = 0; j < array.length - i - 1; j++) {
            if (!await wait()) return;

            renderBars([j, j + 1], sorted);

            if (array[j] > array[j + 1]) {
                [array[j], array[j + 1]] =
                [array[j + 1], array[j]];
            }
        }

        sorted.push(array.length - i - 1);
    }

    renderBars([], array.map((_, i) => i));
}

async function selectionSort() {
    for (let i = 0; i < array.length; i++) {
        let min = i;

        for (let j = i + 1; j < array.length; j++) {
            if (!await wait()) return;

            renderBars([min, j], array.slice(0, i)
                .map((_, index) => index));

            if (array[j] < array[min]) {
                min = j;
            }
        }

        [array[i], array[min]] = [array[min], array[i]];
    }

    renderBars([], array.map((_, i) => i));
}

async function insertionSort() {
    for (let i = 1; i < array.length; i++) {
        let key = array[i];
        let j = i - 1;

        while (j >= 0 && array[j] > key) {
            if (!await wait()) return;

            array[j + 1] = array[j];
            j--;

            renderBars([j + 1, j + 2]);
        }

        array[j + 1] = key;
        renderBars([j + 1]);
    }

    renderBars([], array.map((_, i) => i));
}

async function mergeSort() {
    async function merge(left, mid, right) {
        const L = array.slice(left, mid + 1);
        const R = array.slice(mid + 1, right + 1);

        let i = 0, j = 0, k = left;

        while (i < L.length && j < R.length) {
            if (!await wait()) return false;

            array[k] = L[i] <= R[j] ? L[i++] : R[j++];
            renderBars([k]);
            k++;
        }

        while (i < L.length) {
            if (!await wait()) return false;
            array[k] = L[i++];
            renderBars([k++]);
        }

        while (j < R.length) {
            if (!await wait()) return false;
            array[k] = R[j++];
            renderBars([k++]);
        }

        return true;
    }

    async function divide(left, right) {
        if (left >= right || stopRequested) return;

        const mid = Math.floor((left + right) / 2);

        await divide(left, mid);
        await divide(mid + 1, right);

        if (!await merge(left, mid, right)) return;
    }

    await divide(0, array.length - 1);

    if (!stopRequested) {
        renderBars([], array.map((_, i) => i));
    }
}

async function quickSort() {
    async function partition(low, high) {
        let pivot = array[high];
        let i = low - 1;

        for (let j = low; j < high; j++) {
            if (!await wait()) return null;

            renderBars([j, high]);

            if (array[j] < pivot) {
                i++;
                [array[i], array[j]] = [array[j], array[i]];
            }
        }

        [array[i + 1], array[high]] =
        [array[high], array[i + 1]];

        return i + 1;
    }

    async function quick(low, high) {
        if (low < high && !stopRequested) {
            const pi = await partition(low, high);

            if (pi === null) return;

            await quick(low, pi - 1);
            await quick(pi + 1, high);
        }
    }

    await quick(0, array.length - 1);

    if (!stopRequested) {
        renderBars([], array.map((_, i) => i));
    }
}

async function startSorting() {
    if (sorting) return;

    sorting = true;
    paused = false;
    stopRequested = false;

    sortStatus.textContent = "Sorting in progress...";

    try {
        const algorithms = {
            bubble: bubbleSort,
            selection: selectionSort,
            insertion: insertionSort,
            merge: mergeSort,
            quick: quickSort
        };

        await algorithms[sortAlgorithm.value]();

        if (!stopRequested) {
            sortStatus.textContent = "Sorting completed successfully!";
        } else {
            sortStatus.textContent = "Sorting stopped.";
        }
    } catch (error) {
        sortStatus.textContent = "An error occurred.";
        console.error(error);
    } finally {
        sorting = false;
        paused = false;
    }
}

generateBtn.addEventListener("click", generateArray);
startBtn.addEventListener("click", startSorting);

pauseBtn.addEventListener("click", () => {
    if (!sorting) return;

    paused = !paused;
    pauseBtn.textContent = paused ? "Resume" : "Pause";
});

resetBtn.addEventListener("click", () => {
    stopRequested = true;
    paused = false;
    pauseBtn.textContent = "Pause";

    if (!sorting) {
        generateArray();
    }

    sortStatus.textContent = "Visualizer reset.";
});

arraySize.addEventListener("input", generateArray);

generateArray();



const searchBars = document.getElementById("searchBars");
const searchBtn = document.getElementById("searchBtn");
const searchValue = document.getElementById("searchValue");
const searchAlgorithm = document.getElementById("searchAlgorithm");
const searchStatus = document.getElementById("searchStatus");

let searchArray = [];

function generateSearchArray() {
    searchArray = Array.from(
        { length: 20 },
        () => Math.floor(Math.random() * 100) + 1
    );

    renderSearchBars();

    searchStatus.textContent =
        "Array Values: " + searchArray.join(", ");
}

function renderSearchBars(active = [], found = -1) {
    searchBars.innerHTML = "";

    const max = Math.max(...searchArray);

    searchArray.forEach((value, index) => {
        const bar = document.createElement("div");

        bar.style.height = `${(value / max) * 100}%`;
        bar.style.flex = "1";

        bar.style.background = index === found
            ? "#10B981"
            : active.includes(index)
            ? "#D6B36A"
            : "#087A53";

        bar.style.borderRadius = "4px 4px 0 0";
        bar.title = value;

        searchBars.appendChild(bar);
    });
}

function searchDelay() {
    return new Promise(resolve => {
        setTimeout(resolve, 400);
    });
}
async function linearSearch(target) {
    for (let i = 0; i < searchArray.length; i++) {
        renderSearchBars([i]);

        searchStatus.textContent =
            `Checking position ${i + 1}: ${searchArray[i]}`;

        await searchDelay();

        if (Number(searchArray[i]) === Number(target)) {
            renderSearchBars([], i);

            searchStatus.textContent =
                `Value ${target} found at position ${i + 1}!`;

            return;
        }
    }

    renderSearchBars();
    searchStatus.textContent = "Value not found!";
}
async function binarySearch(target) {
    const sortedArray = [...searchArray].sort((a, b) => a - b);
    searchArray = sortedArray;
    renderSearchBars();

    let left = 0;
    let right = searchArray.length - 1;

    while (left <= right) {
        const mid = Math.floor((left + right) / 2);

        renderSearchBars([mid]);

        searchStatus.textContent =
            `Checking middle value: ${searchArray[mid]}`;

        await searchDelay();

        if (searchArray[mid] === target) {
            renderSearchBars([], mid);

            searchStatus.textContent =
                `Value ${target} found at position ${mid + 1}!`;
            return;
        }

        if (searchArray[mid] < target) {
            left = mid + 1;
        } else {
            right = mid - 1;
        }
    }

    renderSearchBars();
    searchStatus.textContent = "Value not found!";
}

searchBtn.addEventListener("click", async () => {
    const target = Number(searchValue.value);

    if (searchValue.value.trim() === "") {
        searchStatus.textContent = "Please enter a number!";
        return;
    }

    searchBtn.disabled = true;

    try {
        if (searchAlgorithm.value === "linear") {
            await linearSearch(target);
        } else {
            await binarySearch(target);
        }
    } finally {
        searchBtn.disabled = false;
    }
});

generateSearchArray();

// GRAPH ALGORITHMS VISUALIZER

const graphArea = document.getElementById("graphArea");
const graphStart = document.getElementById("graphStart");
const graphReset = document.getElementById("graphReset");
const graphAlgorithm = document.getElementById("graphAlgorithm");
const graphStatus = document.getElementById("graphStatus");

const graph = {
    A: ["B", "C"],
    B: ["A", "D", "E"],
    C: ["A", "F"],
    D: ["B", "G"],
    E: ["B", "G"],
    F: ["C", "G"],
    G: ["D", "E", "F"]
};

const graphNodes = Object.keys(graph);

function drawGraph() {
    graphArea.innerHTML = "";

    graphNodes.forEach(node => {
        const div = document.createElement("div");

        div.className = "graph-node";
        div.id = "node-" + node;
        div.textContent = node;

        graphArea.appendChild(div);
    });
}

function resetGraph() {
    document.querySelectorAll(".graph-node").forEach(node => {
        node.className = "graph-node";
    });

    graphStatus.textContent = "Graph reset.";
}

function delay() {
    return new Promise(resolve => setTimeout(resolve, 700));
}

async function visitNode(node) {
    const element = document.getElementById("node-" + node);

    element.classList.add("current");

    graphStatus.textContent = "Visiting node: " + node;

    await delay();

    element.classList.remove("current");
    element.classList.add("visited");
}

async function bfs() {
    const visited = new Set(["A"]);
    const queue = ["A"];

    while (queue.length > 0) {
        const node = queue.shift();

        await visitNode(node);

        for (const neighbor of graph[node]) {
            if (!visited.has(neighbor)) {
                visited.add(neighbor);
                queue.push(neighbor);
            }
        }
    }
}

async function dfs() {
    const visited = new Set();

    async function explore(node) {
        visited.add(node);

        await visitNode(node);

        for (const neighbor of graph[node]) {
            if (!visited.has(neighbor)) {
                await explore(neighbor);
            }
        }
    }

    await explore("A");
}

async function dijkstra() {
    const distances = {
        A: 0, B: 1, C: 1,
        D: Infinity, E: Infinity,
        F: Infinity, G: Infinity
    };

    const visited = new Set();

    while (visited.size < graphNodes.length) {
        let current = null;

        for (const node of graphNodes) {
            if (!visited.has(node) &&
                (current === null ||
                distances[node] < distances[current])) {
                current = node;
            }
        }

        if (current === null || distances[current] === Infinity) {
            break;
        }

        visited.add(current);
        await visitNode(current);

        for (const neighbor of graph[current]) {
            if (!visited.has(neighbor)) {
                const newDistance = distances[current] + 1;

                if (newDistance < distances[neighbor]) {
                    distances[neighbor] = newDistance;
                }
            }
        }
    }

    graphStatus.textContent =
        "Dijkstra completed. Shortest distances: " +
        JSON.stringify(distances);
}

graphStart.addEventListener("click", async () => {
    graphStart.disabled = true;

    try {
        resetGraph();

        if (graphAlgorithm.value === "bfs") {
            await bfs();
        } else if (graphAlgorithm.value === "dfs") {
            await dfs();
        } else {
            await dijkstra();
        }

        graphStatus.textContent = "Algorithm completed!";
    } finally {
        graphStart.disabled = false;
    }
});

graphReset.addEventListener("click", resetGraph);

drawGraph();

// ALGORITHM INFORMATION

const infoAlgorithm = document.getElementById("infoAlgorithm");
const showInfo = document.getElementById("showInfo");
const infoResult = document.getElementById("infoResult");

const algorithmDetails = {
    bubble: {
        name: "Bubble Sort",
        description: "Compares adjacent elements and swaps them if they are in the wrong order.",
        best: "O(n)",
        average: "O(n²)",
        worst: "O(n²)",
        space: "O(1)"
    },
    selection: {
        name: "Selection Sort",
        description: "Finds the smallest element and places it at the correct position.",
        best: "O(n²)",
        average: "O(n²)",
        worst: "O(n²)",
        space: "O(1)"
    },
    insertion: {
        name: "Insertion Sort",
        description: "Builds a sorted array by inserting each element into its correct position.",
        best: "O(n)",
        average: "O(n²)",
        worst: "O(n²)",
        space: "O(1)"
    },
    merge: {
        name: "Merge Sort",
        description: "Divides the array into smaller parts, sorts them and merges them.",
        best: "O(n log n)",
        average: "O(n log n)",
        worst: "O(n log n)",
        space: "O(n)"
    },
    quick: {
        name: "Quick Sort",
        description: "Uses a pivot to divide elements into smaller and larger groups.",
        best: "O(n log n)",
        average: "O(n log n)",
        worst: "O(n²)",
        space: "O(log n)"
    },
    linear: {
        name: "Linear Search",
        description: "Checks each element one by one until the target is found.",
        best: "O(1)",
        average: "O(n)",
        worst: "O(n)",
        space: "O(1)"
    },
    binary: {
        name: "Binary Search",
        description: "Repeatedly divides a sorted array into halves to find a target.",
        best: "O(1)",
        average: "O(log n)",
        worst: "O(log n)",
        space: "O(1)"
    },
    bfs: {
        name: "Breadth First Search",
        description: "Visits graph nodes level by level using a queue.",
        best: "O(V + E)",
        average: "O(V + E)",
        worst: "O(V + E)",
        space: "O(V)"
    },
    dfs: {
        name: "Depth First Search",
        description: "Explores one path deeply before returning to other paths.",
        best: "O(V + E)",
        average: "O(V + E)",
        worst: "O(V + E)",
        space: "O(V)"
    },
    dijkstra: {
        name: "Dijkstra Algorithm",
        description: "Finds shortest paths in a graph with non-negative edge weights.",
        best: "O(V²)",
        average: "O(V²)",
        worst: "O(V²)",
        space: "O(V)"
    }
};

showInfo.addEventListener("click", () => {
    const data = algorithmDetails[infoAlgorithm.value];

    infoResult.innerHTML = `
        <h3>${data.name}</h3>
        <p>${data.description}</p>
        <p><strong>Best Case:</strong> ${data.best}</p>
        <p><strong>Average Case:</strong> ${data.average}</p>
        <p><strong>Worst Case:</strong> ${data.worst}</p>
        <p><strong>Space Complexity:</strong> ${data.space}</p>
    `;
});
