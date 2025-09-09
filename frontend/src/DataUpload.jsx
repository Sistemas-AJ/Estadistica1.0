
import React, { useState } from 'react';
import ResultsView from './ResultsView';

const DataUpload = () => {
	const [datos, setDatos] = useState([]);
	const [input, setInput] = useState('');

	const handleInputChange = (e) => {
		setInput(e.target.value);
	};

	const handleProcesar = () => {
		// Espera una lista de números separados por coma
		const arr = input.split(',').map(x => parseFloat(x.trim())).filter(x => !isNaN(x));
		setDatos(arr);
	};

	return (
		<div>
			<h2>Ingresar datos para la tabla de frecuencias</h2>
			<input type="text" value={input} onChange={handleInputChange} placeholder="Ejemplo: 1,2,2,3,3,3,4" style={{width:'80%'}} />
			<button onClick={handleProcesar} style={{marginLeft:'1rem'}}>Procesar</button>
			<ResultsView datos={datos} />
		</div>
	);
};

export default DataUpload;
