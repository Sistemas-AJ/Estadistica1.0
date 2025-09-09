
import axios from 'axios';

export const obtenerFrecuencia = async (datos) => {
	try {
		const res = await axios.post('http://127.0.0.1:5000/api/frecuencia', { datos });
		return res.data;
	} catch (err) {
		return { error: 'Error de conexión con el backend' };
	}
};
