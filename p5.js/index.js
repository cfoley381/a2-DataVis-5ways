var tripTable;
var maxFlipperLength = 240;
var minFlipperLength = 170;
var flipperLengthRange;
var maxBodyMass = 6500;
var minBodyMass = 2500;
var bodyMassRange;
var marginX = 50;
var marginY = 40;


async function setup() {
    createCanvas(800, 450);
    tripTable = await loadTable('../penglings.csv', "csv", "header");
    textSize(12);
    textFont('Roboto');
    getMaxValues();
    print(tripTable.getRowCount() + ' rows loaded...');
    print(tripTable.getColumnCount() + ' columns loaded...');
}


function getMaxValues() {
    for (var i = 0; i < tripTable.getRowCount(); i++) {
        var fl = tripTable.getNum(i, 'flipper_length_mm');
        var bm = tripTable.getNum(i, 'body_mass_g');
        if (!isNaN(fl)) {
            maxFlipperLength = max(maxFlipperLength, fl);
            minFlipperLength = min(minFlipperLength, fl);
        }
        if (!isNaN(bm)) {
            maxBodyMass = max(maxBodyMass, bm);
            minBodyMass = min(minBodyMass, bm);
        }
        maxFlipperLength = max(maxFlipperLength, fl);
        minFlipperLength = min(minFlipperLength, fl);
        maxBodyMass = max(maxBodyMass, bm);
        minBodyMass = min(minBodyMass, bm);
    }
    flipperLengthRange = maxFlipperLength - minFlipperLength;
    bodyMassRange = maxBodyMass - minBodyMass;
}


function draw(){
    var speciesColors = {
        'Adelie':    [31, 119, 180],   // blue
        'Chinstrap': [255, 127, 14],   // orange
        'Gentoo':    [44, 160, 44]     // green
    };
    background(255);
    var graphHeight = height - marginY * 2;
    var graphWidth = width - marginX * 2;
    // Draw minor axis lines
    stroke(230);
    for (var i = 0; i < 9; i++) {
        line(marginX, marginY + i * (graphHeight / 9), marginX + graphWidth, marginY + i * (graphHeight / 9));
        line(marginX + (i + 1) * (graphWidth / 9), marginY, marginX + (i + 1) * (graphWidth / 9), marginY + graphHeight);
    }
    // Draw mayor axis lines
    stroke(0);
    line(marginX, height - marginY, width - marginX, height - marginY);
    line(marginX, marginY, marginX, height - marginY);
    // Draw labels
    noStroke();
    push();
    fill(0);
    for (var i = 0; i < 10; i++) {

        textAlign(CENTER, TOP);
        text(round(minFlipperLength + i * (flipperLengthRange / 9)), marginX + (graphWidth / 9) * i, marginY + graphHeight + 5);
        textAlign(RIGHT, CENTER);
        text(round(maxBodyMass - i * (bodyMassRange / 9)), marginX - 5, marginY + (graphHeight / 9) * i);
    }
    for (var i = 0; i < tripTable.getRowCount(); i++) {
        for (var i = 0; i < tripTable.getRowCount(); i++) {
            var thisFlipperLength = float(tripTable.getString(i, 'flipper_length_mm'));
            var thisBodyMass = float(tripTable.getString(i, 'body_mass_g'));
            if (isNaN(thisFlipperLength) || isNaN(thisBodyMass)) continue;  // skip missing data

            var c = speciesColors[tripTable.getString(i, 'species')] || [120, 120, 120];
            fill(c[0], c[1], c[2], 180);

            var thisX = map(thisFlipperLength, minFlipperLength, maxFlipperLength, marginX, marginX + graphWidth);
            var thisY = map(thisBodyMass, minBodyMass, maxBodyMass, marginY + graphHeight, marginY);
            ellipse(thisX, thisY, 5, 5);
        }
    }
    pop();
    push();
    text(
        "Flipper Length (mm)",
        marginX + graphWidth / 2,
        marginY + graphHeight + 30
    );
    pop();
    push();
    translate(marginX - 45, marginY + graphHeight / 2);
    rotate(-HALF_PI);
    text(
        "Body Mass (g)", 0, 0
    );
    pop();
}
