const rowsInput = document.querySelector('#rows');
const colsInput = document.querySelector('#cols');
const matrixBox = document.querySelector('#matrix');
const values = [[0, 0], [0, 0]];
let rows = 2;
let cols = 2;
rowsInput.addEventListener('input', resizeMatrix);
colsInput.addEventListener('input', resizeMatrix);

for (const cell of matrixBox.children) {
	cellConfig(cell);
}

function cellConfig(cell) {
	const m = Number(cell.id.split('-')[1]);
	const n = Number(cell.id.split('-')[3]);

	cell.addEventListener('input', event => {
		values[m][n] = Number(event.target.value);
		updateAnnotations();
	});

	cell.addEventListener('keydown', event => {
		if (event.shiftKey) {
			return;
		}
		let id;
		switch (event.code) {
			case 'ArrowRight':
				id = `row-${m}-col-${n + 1}`;
				break;
			case 'ArrowLeft':
				id = `row-${m}-col-${n - 1}`;
				break;
			case 'ArrowDown':
				id = `row-${m + 1}-col-${n}`;
				break;
			case 'ArrowUp':
				id = `row-${m - 1}-col-${n}`;
				break;
			default:
				return;
		}
		event.preventDefault();
		const newTarget = document.querySelector(`#${id}`);
		if (newTarget) {
			newTarget.focus();
		}
	});
}

function liveMatrix() {
	return values.slice(0, rows).map(r => r.slice(0, cols));
}

function inverse(matrix) {
	if (matrix.length !== matrix[0].length) {
		return [['None']];
	}

	matrix = rref(augment(matrix, identity(matrix.length)));
	const lMatrix = [];
	const rMatrix = [];

	for (const row of matrix) {
		const lRow = [];
		const rRow = [];
		for (let i = 0; i < matrix.length; i++) {
			lRow.push(row[i]);
			rRow.unshift(row.at(-i - 1));
		}
		lMatrix.push(lRow);
		rMatrix.push(rRow);
	}

	for (let m = 0; m < matrix.length; m++) {
		for (let n = 0; n < matrix.length; n++) {
			if (m === n && lMatrix[m][n] !== 1 || m !== n && lMatrix[m][n] !== 0) {
				return [['None']];
			}
		}
	}

	return rMatrix;
}

function augment(a, b) {
	const matrix = [];
	for (const m in a) {
		matrix.push([...a[m], ...b[m]]);
	}
	return matrix;
}

function identity(height, width = height) {
	const matrix = [];
	for (let m = 0; m < height; m++) {
		const row = [];
		for (let n = 0; n < width; n++) {
			row.push(m === n ? 1 : 0);
		}
		matrix.push(row);
	}
	return matrix;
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
				matrix[i][n] = Math.round((matrix[i][n] / denominator) * 1000) / 1000;
			}
		}
	}

	return matrix;
}

function updateAnnotations() {
	updateRrefMatrix();
	updateInverseMatrix();
	updateProps();
}

function updateProps() {
	const matrix = liveMatrix();
	document.querySelector('#linearly-independent').innerText = isLinearlyIndependent(matrix);
	document.querySelector('#invertible').innerText = inverse(matrix)[0][0] !== 'None';
	document.querySelector('#r-value').innerText = matrix.length;
	document.querySelector('#basis').innerText = inverse(matrix)[0][0] !== 'None';
}

function isLinearlyIndependent(matrix) {
	matrix = rref(augment(matrix, identity(matrix.length, matrix[0].length)));
	const lMatrix = [];
	const rMatrix = [];

	for (const row of matrix) {
		const lRow = [];
		const rRow = [];
		for (let i = 0; i < matrix[0].length / 2; i++) {
			lRow.push(row[i]);
			rRow.unshift(row.at(-i - 1));
		}
		lMatrix.push(lRow);
		rMatrix.push(rRow);
	}

	for (let m = 0; m < lMatrix.length; m++) {
		for (let n = 0; n < lMatrix[0].length; n++) {
			if (m === n && lMatrix[m][n] !== 1 || m !== n && lMatrix[m][n] !== 0) {
				return false;
			}
		}
	}

	return true;
}

function updateRrefMatrix() {
	const cells = Array.from(document.querySelectorAll('#rref tr')).map(r => r.children);
	const matrix = rref(liveMatrix());

	for (const cell of document.querySelectorAll('#rref td')) {
		cell.innerText = '';
	}

	for (const m in matrix) {
		for (const n in matrix[m]) {
			cells[m][n].innerText = matrix[m][n];
		}
	}
}

function updateInverseMatrix() {
	const cells = Array.from(document.querySelectorAll('#inverse tr')).map(r => r.children);
	const matrix = inverse(liveMatrix());

	for (const cell of document.querySelectorAll('#inverse td')) {
		cell.innerText = '';
	}

	for (const m in matrix) {
		for (const n in matrix[m]) {
			cells[m][n].innerText = matrix[m][n];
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

	updateAnnotations();
}

function makeCell(m, n) {
	const cell = document.createElement('input');
	cell.type = 'number';
	cell.placeholder = 0;
	cell.id = `row-${m}-col-${n}`;
	cell.name = `row-${m}-col-${n}`;
	cellConfig(cell);

	if (values[m][n]) {
		cell.value = values[m][n];
	} else {
		values[m][n] = 0;
	}

	return cell;
}
