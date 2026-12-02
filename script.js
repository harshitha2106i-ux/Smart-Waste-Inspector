
const MODEL_URL = "https://teachablemachine.withgoogle.com/models/gZG936uZ3/";

let model;
let history = JSON.parse(localStorage.getItem("wasteInspectionHistory")) || [];

const imageInput = document.getElementById("imageInput");
const previewImage = document.getElementById("previewImage");
const inspectButton = document.getElementById("inspectButton");

const prediction = document.getElementById("prediction");
const confidence = document.getElementById("confidence");
const qualityScore = document.getElementById("qualityScore");
const scoreCircle = document.getElementById("scoreCircle");
const scoreValue = document.getElementById("scoreValue");
const recommendation = document.getElementById("recommendation");
const historyList = document.getElementById("historyList");
const clearHistoryButton = document.getElementById("clearHistoryButton");

// Load AI model
async function loadModel() {
    try {
        model = await tmImage.load(
            MODEL_URL + "model.json",
            MODEL_URL + "metadata.json"
        );

        console.log("AI Model loaded successfully");

    } catch (error) {
        console.error("Model loading error:", error);
        alert("Unable to load the AI model. Check your internet connection.");
    }
}

loadModel();

// Display uploaded image
imageInput.addEventListener("change", function () {
    const file = imageInput.files[0];

    if (file) {
        previewImage.src = URL.createObjectURL(file);
        previewImage.style.display = "block";
    }
});

// Inspect waste image
inspectButton.addEventListener("click", async function () {

    if (!imageInput.files[0]) {
        alert("Please upload a waste image first.");
        return;
    }

    if (!model) {
        alert("AI model is still loading. Please wait.");
        return;
    }

    try {
        const results = await model.predict(previewImage);

        results.sort((a, b) => b.probability - a.probability);

        const wasteClass = results[0].className.toLowerCase().trim();
        const confidenceValue =
            (results[0].probability * 100).toFixed(2);

        let score;
        let message;

        if (wasteClass === "clean plastic") {
            score = 92;
            message = "Suitable for recycling. Keep it clean and dry.";

        } else if (wasteClass === "contaminated plastic") {
            score = 38;
            message = "Requires cleaning before recycling.";

        } else if (wasteClass === "clean paper") {
            score = 95;
            message = "Suitable for paper recycling. Keep it dry.";

        } else if (wasteClass === "contaminated paper") {
            score = 35;
            message = "Requires cleaning or proper waste disposal.";

        } else {
            score = 50;
            message = "Please check the waste item manually.";
        }

        // Display inspection results
        prediction.textContent = wasteClass;
        confidence.textContent = confidenceValue + "%";
        qualityScore.textContent = score + "/100";
        scoreValue.textContent = score;
        recommendation.textContent = message;

        // Update score circle
        let color = score >= 70 ? "#16a34a" :
                    score >= 40 ? "#eab308" : "#dc2626";

        scoreCircle.style.background =
            `conic-gradient(${color} ${score * 3.6}deg, #e5e7eb 0deg)`;

        // Create inspection history record
        const record = {
            waste: wasteClass,
            confidence: confidenceValue,
            score: score,
            date: new Date().toLocaleString()
        };

        // Save record permanently in browser
        history.unshift(record);

        localStorage.setItem(
            "wasteInspectionHistory",
            JSON.stringify(history)
        );

        displayHistory();

    } catch (error) {
        console.error("Inspection error:", error);
        alert("Something went wrong during inspection. Please try again.");
    }
});

// Display saved inspection history
function displayHistory() {

    historyList.innerHTML = "";

    if (history.length === 0) {
        historyList.textContent = "No inspection history available.";
        return;
    }

    history.forEach(function (record) {

        const item = document.createElement("div");
        item.className = "history-item";

        const waste = document.createElement("strong");
        waste.textContent = "Waste: " + record.waste;

        const confidenceText = document.createElement("p");
        confidenceText.textContent =
            "Confidence: " + record.confidence + "%";

        const scoreText = document.createElement("p");
        scoreText.textContent =
            "Quality Score: " + record.score + "/100";

        const dateText = document.createElement("small");
        dateText.textContent = record.date;

        item.append(
            waste,
            confidenceText,
            scoreText,
            dateText
        );

        historyList.appendChild(item);
    });
}

// Clear inspection history
clearHistoryButton.addEventListener("click", function () {

    if (history.length === 0) {
        alert("There is no inspection history to clear.");
        return;
    }

    const confirmDelete = confirm(
        "Are you sure you want to clear all inspection history?"
    );

    if (confirmDelete) {

        history = [];

        localStorage.removeItem("wasteInspectionHistory");

        displayHistory();

        alert("Inspection history cleared successfully!");
    }
});

// Display previous history when website opens
displayHistory();
