(() => {
	const rowsInput = document.querySelector('#rows');
	const colsInput = document.querySelector('#cols');
	rowsInput.addEventListener('input', resizeMatrix);
	colsInput.addEventListener('input', resizeMatrix);

	function resizeMatrix() {
		if (rowsInput.validity.valid && colsInput.validity.valid) {
			// TODO
		}
	}
})();
