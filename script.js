(() => {
	const rowsInput = document.querySelector('#rows');
	const colsInput = document.querySelector('#cols');
	const matrix = document.querySelector('#matrix');
	const values = [[0, 0], [0, 0]];
	let rows = 2;
	let cols = 2;
	rowsInput.addEventListener('input', resizeMatrix);
	colsInput.addEventListener('input', resizeMatrix);

	for (const cell of matrix.children) {
		cell.addEventListener('input', updateStoredMatrix);
	}

	function updateStoredMatrix(event) {
		const m = event.target.id.split('-')[1];
		const n = event.target.id.split('-')[3];
		values[m][n] = Number(event.target.value);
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
					matrix.append(makeCell(m, n));
				}
			}
			rows = rowsInput.value;
			matrix.style.setProperty('--matrix-rows', rows);
		} else if (colsInput.value > cols) {
			for (let n = cols; n < colsInput.value; n++) {
				for (let m = 0; m < rows; m++) {
					document.querySelector(`#row-${m}-col-${n - 1}`).after(makeCell(m, n));
				}
			}
			cols = colsInput.value;
			matrix.style.setProperty('--matrix-cols', cols);
		} else if (rowsInput.value < rows) {
			for (let i = 0; i < cols * (rows - rowsInput.value); i++) {
				Array.from(matrix.children).at(-1).remove();
			}
			rows = rowsInput.value;
			matrix.style.setProperty('--matrix-rows', rows);
		} else {
			for (let n = colsInput.value; n < cols; n++) {
				for (let m = 0; m < rows; m++) {
					document.querySelector(`#row-${m}-col-${n}`).remove();
				}
			}
			cols = colsInput.value;
			matrix.style.setProperty('--matrix-cols', cols);
		}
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
})();
