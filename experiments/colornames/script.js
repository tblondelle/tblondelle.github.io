let data = null;
let gridColor = {};

const boxSize = Math.sqrt(window.innerWidth * window.innerHeight / 341);
const canvasSize = window.innerWidth - window.innerWidth % boxSize;
let multiple = canvasSize / boxSize;

function updateGridColor() {
    data.forEach(item => {
        gridColor[item.row] ??= {};
        gridColor[item.row][item.column] = item.color_code;
    });
}

function xyToColor(c, r) {
    return gridColor[r][c]
}

function xToC(x) {
    return Math.floor(Math.max(
        0,
        Math.floor(x) / boxSize))
}

function yToR(y) {
    return Math.floor(Math.max(
        0,
        Math.floor(y) / boxSize))
}

const svg = d3.select(".content")
    .selectAll("svg")
    .data([null])
    .join("svg")
    .attr("viewBox", `0 0 ${window.innerWidth} ${window.innerHeight}`)
    .style("display", "block");

function draw() {
    let blocks = svg.selectAll(".colorbox")
        .data(data, d => d.color_code)
        .join("rect")
        .attr('class', 'colorbox')
        .attr("x", d => d.column * boxSize)
        .attr("y", d => d.row * boxSize)
        .attr("width", boxSize)
        .attr("height", boxSize)
        .attr("fill", d => d.color_code)
        .attr("stroke", d => d.color_code)
        .call(
            d3.drag()
                .on("start", function (event) {
                    d3.select(this).raise().attr("stroke-width", "5px");

                })
                .on("drag", function (event) {
                    const rect = d3.select(this);
                    const x = Number(rect.attr("x")) + event.dx;
                    const y = Number(rect.attr("y")) + event.dy;

                    rect
                        .attr("x", x)
                        .attr("y", y);

                    const hovercolor = xyToColor(xToC(x + boxSize / 2), yToR(y + boxSize / 2));

                    d3.select(".content")
                        .style("background-color", hovercolor);

                })
                .on("end", function (event, d) {
                    const rect = d3.select(this);
                    rect.attr("stroke-width", "0px");

                    const oldColumn = Number(d.column);
                    const oldRow = Number(d.row);

                    const newColumn = xToC(+rect.attr("x") + boxSize / 2)
                    const newRow = yToR(+rect.attr("y") + boxSize / 2)

                    // Rien à faire si le rectangle est resté dans sa case.
                    if (newColumn === oldColumn && newRow === oldRow) { draw(); return };

                    const target = data.find(d2 =>
                        Number(d2.column) === newColumn &&
                        Number(d2.row) === newRow
                    );

                    d.column = newColumn;
                    d.row = newRow;

                    if (target && target !== d) {
                        target.column = oldColumn;
                        target.row = oldRow;
                    }

                    updateGridColor();
                    draw();
                })
        )

    // Add or update each rectangle's tooltip title
    blocks.selectAll("title")
        .data(d => [d])
        .join("title")
        .text(d => d.french_name); // replace with the property you want to display

}

function loadCsvText(text) {
    const header = text.split(/\r?\n/).find(line => line.trim() !== "") ?? "";
    data = d3.dsvFormat(";").parse(text, d => {
        var line = {
            color_code: d.color_code,
            french_name: d.french_name,
            category: d.category,
            row: null,
            column: null
        }
        return line
    });
    data = d3.sort(data, (d) => d.category);

    data = data.map((d, ind) => ({
        ...d,
        column: (ind % multiple),
        row: Math.floor(ind / multiple),
    }));

    updateGridColor()
    draw();
}


// Initial load
fetch("data.csv")
    .then(response => {
        if (!response.ok) throw new Error(`Erreur HTTP : ${response.status}`);
        return response.text();
    })
    .then(loadCsvText)
    .catch(error => {
        console.error("Impossible to load CSV file:", error);
        alert("The default CSV file could not be loaded.\n" + error);
    });
