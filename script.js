const rowsInput = document.querySelector('#rows');
const colsInput = document.querySelector('#cols');
const matrixBox = document.querySelector('#matrix');
const values = [[0, 0], [0, 0]];
let rows = 2;
let cols = 2;
rowsInput.addEventListener('input', resizeMatrix);
colsInput.addEventListener('input', resizeMatrix);

for (const cell of matrixBox.children) {
	cell.addEventListener('input', updateStoredMatrix);
}

function liveMatrix() {
	return values.slice(0, rows).map(r => r.slice(0, cols));
}

function rref(matrix) {
	const orderedMatrix = [];
	matrix.sort((a, b) => a.filter(Boolean).length - b.filter(Boolean).length);

	for (const n in matrix[0]) {
		for (const m in matrix) {
			if (matrix[m][n]) {
				orderedMatrix.push(matrix[m]);
				matrix.splice(m, 1);
				break;
			}
		}
	}

	orderedMatrix.push(...matrix);
	matrix = orderedMatrix;

	for (const i in matrix) {
		const x = matrix[i].indexOf(matrix[i].filter(Boolean)[0]);
		if (matrix[i][x]) {
			for (const m in matrix) {
				if (i !== m) {
					const factor = matrix[m][x] / matrix[i][x];
					for (const n in matrix[m]) {
						matrix[m][n] -= matrix[i][n] * factor;
					}
				}
			}

			const denominator = matrix[i][x];
			for (const n in matrix[i]) {
				matrix[i][n] /= denominator;
			}
		}
	}

	return matrix;
}

function updateStoredMatrix(event) {
	const m = event.target.id.split('-')[1];
	const n = event.target.id.split('-')[3];
	values[m][n] = Number(event.target.value);
	updateRrefMatrix();
}

function updateRrefMatrix() {
	const rrefCells = Array.from(document.querySelectorAll('#rref tr')).map(r => r.children);
	const rrefMatrix = rref(liveMatrix());

	for (const cell of document.querySelectorAll('#rref td')) {
		cell.innerText = '';
	}

	for (const m in rrefMatrix) {
		for (const n in rrefMatrix[m]) {
			rrefCells[m][n].innerText = rrefMatrix[m][n];
		}
	}
}

function resizeMatrix() {
	if (!rowsInput.validity.valid || !colsInput.validity.valid || (rowsInput.value == rows && colsInput.value == cols)) {
		return;
	}

	if (rowsInput.value > rows) {
		for (let m = rows; m < rowsInput.value; m++) {
			if (!values[m]) {
				values.push([]);
			}
			for (let n = 0; n < cols; n++) {
				matrixBox.append(makeCell(m, n));
			}
		}
		rows = rowsInput.value;
		matrixBox.style.setProperty('--matrix-rows', rows);
	} else if (colsInput.value > cols) {
		for (let n = cols; n < colsInput.value; n++) {
			for (let m = 0; m < rows; m++) {
				document.querySelector(`#row-${m}-col-${n - 1}`).after(makeCell(m, n));
			}
		}
		cols = colsInput.value;
		matrixBox.style.setProperty('--matrix-cols', cols);
	} else if (rowsInput.value < rows) {
		for (let i = 0; i < cols * (rows - rowsInput.value); i++) {
			Array.from(matrixBox.children).at(-1).remove();
		}
		rows = rowsInput.value;
		matrixBox.style.setProperty('--matrix-rows', rows);
	} else {
		for (let n = colsInput.value; n < cols; n++) {
			for (let m = 0; m < rows; m++) {
				document.querySelector(`#row-${m}-col-${n}`).remove();
			}
		}
		cols = colsInput.value;
		matrixBox.style.setProperty('--matrix-cols', cols);
	}

	updateRrefMatrix();
}

function makeCell(m, n) {
	const cell = document.createElement('input');
	cell.type = 'number';
	cell.placeholder = 0;
	cell.id = `row-${m}-col-${n}`;
	cell.name = `row-${m}-col-${n}`;
	cell.addEventListener('input', updateStoredMatrix);

	if (values[m][n]) {
		cell.value = values[m][n];
	} else {
		values[m][n] = 0;
	}

	return cell;
}
