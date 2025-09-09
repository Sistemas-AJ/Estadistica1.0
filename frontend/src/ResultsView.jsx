
import React, { useEffect, useState } from 'react';
import axios from 'axios';

const ResultsView = ({ datos }) => {
	const [tabla, setTabla] = useState([]);
	const [error, setError] = useState('');

	useEffect(() => {
		if (datos && datos.length > 0) {
			axios.post('http://127.0.0.1:5000/api/frecuencia', { datos })
				.then(res => {
					if (res.data.tabla) {
						setTabla(res.data.tabla);
						setError('');
					} else {
						setTabla([]);
						setError(res.data.error || 'Error desconocido');
					}
				})
				.catch(err => {
					setTabla([]);
					setError('Error de conexión con el backend');
				});
		}
	}, [datos]);

	return (
		<div>
			<h2>Tabla de Frecuencias</h2>
			{error && <div style={{color:'red'}}>{error}</div>}
			{tabla.length > 0 ? (
				<table style={{width:'100%', borderCollapse:'collapse'}}>
					<thead>
						<tr>
							{Object.keys(tabla[0]).map((col, idx) => (
								<th key={idx} style={{border:'1px solid #ccc', padding:'8px'}}>{col}</th>
							))}
						</tr>
					</thead>
					<tbody>
						{tabla.map((row, idx) => (
							<tr key={idx}>
								{Object.values(row).map((val, i) => (
									<td key={i} style={{border:'1px solid #eee', padding:'8px'}}>{val}</td>
								))}
							</tr>
						))}
					</tbody>
				</table>
			) : (
				<div>No hay datos para mostrar.</div>
			)}
		</div>
	);
};

export default ResultsView;
