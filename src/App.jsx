import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Film, Users, Calendar, Ticket, CreditCard, Star, User, LogOut, Menu, X, Building2, RefreshCw, Edit3, Trash2, Save, TrendingUp, TrendingDown } from 'lucide-react';
import { 
  MdTheaters, MdLocationOn, MdRefresh, MdEdit, MdDelete, MdSave, MdAdd,
  MdMovie, MdSchedule, MdEventSeat, MdPeople, MdAttachMoney,
  MdPlayArrow, MdAccessTime, MdCategory, MdStarRate
} from 'react-icons/md';
import { 
  FaRocket, FaTicketAlt, FaUsers, FaCreditCard, FaChartLine,
  FaFilm, FaCalendarAlt, FaCog
} from 'react-icons/fa';
import { 
  HiSparkles, HiLightningBolt, HiStar
} from 'react-icons/hi';
import { 
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, 
  Tooltip, Legend, ResponsiveContainer, LineChart, Line 
} from 'recharts';

const API_URL = 'http://localhost:3005';
const initialCinemaForm = { nombre_cine: '', codigo_postal: '' };
const initialCinemaStatus = { type: 'idle', message: '' };

const extractCinemaList = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.cines)) return payload.cines;
  if (Array.isArray(payload?.result)) return payload.result;
  return [];
};

const getCinemaId = (cine) => cine?.id ?? cine?._id ?? cine?.cine_id ?? cine?.id_cine;

const getErrorMessage = (error, fallback) => error?.response?.data?.message ?? fallback;
const statusColorMap = {
  success: 'text-green-400',
  error: 'text-red-400',
  info: 'text-blue-300',
  idle: 'text-gray-400'
};

export default function CinemaApp() {
  const [activeView, setActiveView] = useState('cines');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [cinemas, setCinemas] = useState([]);
  const [cinemaForm, setCinemaForm] = useState(initialCinemaForm);
  const [cinemaLoading, setCinemaLoading] = useState(false);
  const [cinemaError, setCinemaError] = useState('');
  const [cinemaStatus, setCinemaStatus] = useState(initialCinemaStatus);
  const [editingCinema, setEditingCinema] = useState(null);
  const [data, setData] = useState({
    peliculas: [],
    funciones: [],
    reservas: [],
    salas: [],
    asientos: [],
    usuarios: [],
    clientes: [],
    membresias: []
  });

  // Estados para las diferentes entidades
  const [salas, setSalas] = useState([]);
  const [peliculas, setPeliculas] = useState([]);
  const [funciones, setFunciones] = useState([]);
  const [reservas, setReservas] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState({
    salas: false,
    peliculas: false,
    funciones: false,
    reservas: false,
    usuarios: false
  });
  const [errors, setErrors] = useState({});

  // Formularios para cada entidad
  const [salaForm, setSalaForm] = useState({ nombre: '', capacidad: '', tipo: '', cine_id: '' });
  const [peliculaForm, setPeliculaForm] = useState({ titulo: '', genero: '', duracion: '', clasificacion: '', descripcion: '' });
  const [funcionForm, setFuncionForm] = useState({ pelicula_id: '', sala_id: '', fecha: '', hora: '', precio: '' });
  const [usuarioForm, setUsuarioForm] = useState({ nombre: '', apellidos: '', correo: '', telefono: '', fecha_nacimiento: '' });

  // Estados de edición
  const [editingItems, setEditingItems] = useState({
    sala: null,
    pelicula: null,
    funcion: null,
    usuario: null
  });

  // Datos de ejemplo (reemplazar con llamadas API reales)
  useEffect(() => {
    // Simular carga de datos
    setData({
      peliculas: [
        { id: 1, titulo: 'Avatar 3', genero: 'Ciencia Ficción', duracion: 180, clasificacion: 'PG-13', calificacion: 4.5 },
        { id: 2, titulo: 'Spider-Man: No Way Home', genero: 'Acción', duracion: 148, clasificacion: 'PG-13', calificacion: 4.8 },
        { id: 3, titulo: 'Oppenheimer', genero: 'Drama', duracion: 180, clasificacion: 'R', calificacion: 4.7 }
      ],
      funciones: [
        { id: 1, pelicula: 'Avatar 3', sala: 'Sala 1', fecha: '2025-11-20', hora: '15:00', precio: 150 },
        { id: 2, pelicula: 'Spider-Man', sala: 'Sala 2', fecha: '2025-11-20', hora: '18:00', precio: 150 },
        { id: 3, pelicula: 'Oppenheimer', sala: 'Sala 3', fecha: '2025-11-20', hora: '20:00', precio: 180 }
      ],
      salas: [
        { id: 1, nombre: 'Sala 1', capacidad: 100, tipo: 'Estándar' },
        { id: 2, nombre: 'Sala 2', capacidad: 80, tipo: 'VIP' },
        { id: 3, nombre: 'Sala 3', capacidad: 120, tipo: 'IMAX' }
      ]
    });
  }, []);

  const resetCinemaForm = () => {
    setCinemaForm({ ...initialCinemaForm });
    setEditingCinema(null);
  };

  const loadCinemas = useCallback(async () => {
    setCinemaLoading(true);
    setCinemaError('');
    try {
      const response = await axios.get(`${API_URL}/cines`);
      setCinemas(extractCinemaList(response.data));
    } catch (error) {
      setCinemaError(getErrorMessage(error, 'No se pudieron cargar los cines.'));
    } finally {
      setCinemaLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isLoggedIn) {
      setCinemas([]);
      setCinemaError('');
      setCinemaStatus(initialCinemaStatus);
      resetCinemaForm();
      return;
    }
    loadCinemas();
  }, [isLoggedIn, loadCinemas]);

  // Funciones para Salas
  const loadSalas = useCallback(async () => {
    setLoading(prev => ({ ...prev, salas: true }));
    // Simular datos de ejemplo (reemplazar con API real más tarde)
    setTimeout(() => {
      setSalas([
        { id: 1, nombre: 'Sala Premium 1', capacidad: 120, tipo: 'Premium', cine_id: 1 },
        { id: 2, nombre: 'Sala VIP 2', capacidad: 80, tipo: 'VIP', cine_id: 1 },
        { id: 3, nombre: 'Sala IMAX', capacidad: 200, tipo: 'IMAX', cine_id: 2 },
        { id: 4, nombre: 'Sala Estándar 1', capacidad: 150, tipo: 'Estándar', cine_id: 2 }
      ]);
      setLoading(prev => ({ ...prev, salas: false }));
    }, 1000);
  }, []);

  const handleSalaSubmit = async (formData) => {
    try {
      if (editingItems.sala) {
        await axios.patch(`${API_URL}/salas/${editingItems.sala.id}`, formData);
      } else {
        await axios.post(`${API_URL}/salas`, formData);
      }
      await loadSalas();
      setSalaForm({ nombre: '', capacidad: '', tipo: '', cine_id: '' });
      setEditingItems(prev => ({ ...prev, sala: null }));
    } catch (error) {
      setErrors(prev => ({ ...prev, salas: getErrorMessage(error, 'Error al guardar sala') }));
    }
  };

  const handleDeleteSala = async (id) => {
    if (window.confirm('¿Eliminar esta sala?')) {
      try {
        await axios.delete(`${API_URL}/salas/${id}`);
        await loadSalas();
      } catch (error) {
        setErrors(prev => ({ ...prev, salas: getErrorMessage(error, 'Error al eliminar sala') }));
      }
    }
  };

  // Funciones para Películas
  const loadPeliculas = useCallback(async () => {
    setLoading(prev => ({ ...prev, peliculas: true }));
    // Simular datos de ejemplo (reemplazar con API real más tarde)
    setTimeout(() => {
      setPeliculas([
        { id: 1, titulo: 'Avatar: El Camino del Agua', genero: 'Ciencia Ficción', duracion: 192, clasificacion: 'PG-13', descripcion: 'Secuela épica de Avatar' },
        { id: 2, titulo: 'Top Gun: Maverick', genero: 'Acción', duracion: 130, clasificacion: 'PG-13', descripcion: 'El regreso de Pete Maverick Mitchell' },
        { id: 3, titulo: 'Spider-Man: No Way Home', genero: 'Superhéroes', duracion: 148, clasificacion: 'PG-13', descripcion: 'El multiverso de Spider-Man' },
        { id: 4, titulo: 'Dune', genero: 'Ciencia Ficción', duracion: 155, clasificacion: 'PG-13', descripcion: 'Adaptación de la novela clásica' }
      ]);
      setLoading(prev => ({ ...prev, peliculas: false }));
    }, 800);
  }, []);

  const handlePeliculaSubmit = async (formData) => {
    try {
      if (editingItems.pelicula) {
        await axios.patch(`${API_URL}/peliculas/${editingItems.pelicula.id}`, formData);
      } else {
        await axios.post(`${API_URL}/peliculas`, formData);
      }
      await loadPeliculas();
      setPeliculaForm({ titulo: '', genero: '', duracion: '', clasificacion: '', descripcion: '' });
      setEditingItems(prev => ({ ...prev, pelicula: null }));
    } catch (error) {
      setErrors(prev => ({ ...prev, peliculas: getErrorMessage(error, 'Error al guardar película') }));
    }
  };

  const handleDeletePelicula = async (id) => {
    if (window.confirm('¿Eliminar esta película?')) {
      try {
        await axios.delete(`${API_URL}/peliculas/${id}`);
        await loadPeliculas();
      } catch (error) {
        setErrors(prev => ({ ...prev, peliculas: getErrorMessage(error, 'Error al eliminar película') }));
      }
    }
  };

  // Funciones para Funciones
  const loadFunciones = useCallback(async () => {
    setLoading(prev => ({ ...prev, funciones: true }));
    // Simular datos de ejemplo (reemplazar con API real más tarde)
    setTimeout(() => {
      setFunciones([
        { id: 1, pelicula_id: 1, sala_id: 1, fecha: '2025-11-21', hora: '15:00', precio: 180 },
        { id: 2, pelicula_id: 2, sala_id: 2, fecha: '2025-11-21', hora: '18:30', precio: 200 },
        { id: 3, pelicula_id: 3, sala_id: 3, fecha: '2025-11-22', hora: '20:00', precio: 250 },
        { id: 4, pelicula_id: 1, sala_id: 4, fecha: '2025-11-22', hora: '16:00', precio: 150 }
      ]);
      setLoading(prev => ({ ...prev, funciones: false }));
    }, 600);
  }, []);

  // Cargar datos cuando se inicia sesión
  useEffect(() => {
    if (isLoggedIn) {
      loadSalas();
      loadPeliculas();
      loadFunciones();
    }
  }, [isLoggedIn, loadSalas, loadPeliculas, loadFunciones]);

  const handleCinemaSubmit = async (event) => {
    event.preventDefault();
    const payload = {
      nombre_cine: cinemaForm.nombre_cine.trim(),
      codigo_postal: cinemaForm.codigo_postal.trim()
    };

    if (!payload.nombre_cine || !payload.codigo_postal) {
      setCinemaStatus({ type: 'error', message: 'Todos los campos son obligatorios.' });
      return;
    }

    const editingId = editingCinema ? getCinemaId(editingCinema) : null;
    if (editingCinema && !editingId) {
      setCinemaStatus({ type: 'error', message: 'No se encontró el identificador del cine.' });
      return;
    }

    try {
      if (editingId) {
        const response = await axios.put(`${API_URL}/cines/${editingId}`, payload);
        setCinemaStatus({ type: 'success', message: response.data?.message ?? 'Cine actualizado.' });
      } else {
        const response = await axios.post(`${API_URL}/cines`, payload);
        setCinemaStatus({ type: 'success', message: response.data?.message ?? 'Cine creado.' });
      }
      resetCinemaForm();
      await loadCinemas();
    } catch (error) {
      setCinemaStatus({ type: 'error', message: getErrorMessage(error, 'No se pudo guardar el cine.') });
    }
  };

  const handleEditCinema = (cine) => {
    setEditingCinema(cine);
    setCinemaStatus(initialCinemaStatus);
    setCinemaForm({
      nombre_cine: cine?.nombre_cine ?? '',
      codigo_postal: cine?.codigo_postal?.toString() ?? ''
    });
  };

  const cancelCinemaEdition = () => {
    resetCinemaForm();
    setCinemaStatus({ type: 'info', message: 'Edición cancelada.' });
  };

  const handleDeleteCinema = async (cine) => {
    const cinemaId = getCinemaId(cine);
    if (!cinemaId) {
      setCinemaStatus({ type: 'error', message: 'No se encontró el identificador del cine.' });
      return;
    }

    if (typeof window !== 'undefined') {
      const confirmed = window.confirm(`¿Eliminar "${cine?.nombre_cine ?? 'este cine'}"? Esta acción no se puede deshacer.`);
      if (!confirmed) {
        setCinemaStatus({ type: 'info', message: 'Eliminación cancelada.' });
        return;
      }
    }

    try {
      const response = await axios.delete(`${API_URL}/cines/${cinemaId}`);
      setCinemaStatus({ type: 'success', message: response.data?.message ?? 'Cine eliminado.' });
      if (editingCinema && getCinemaId(editingCinema) === cinemaId) {
        resetCinemaForm();
      }
      await loadCinemas();
    } catch (error) {
      setCinemaStatus({ type: 'error', message: getErrorMessage(error, 'No se pudo eliminar el cine.') });
    }
  };

  const LoginForm = () => (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 p-4 relative overflow-hidden">
      {/* Efectos de fondo sutiles */}
      <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-slate-500/5 to-blue-500/5"></div>
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-slate-500/10 rounded-full blur-3xl"></div>
      
      <div className="bg-white p-10 rounded-2xl professional-shadow-xl w-full max-w-md relative z-10 fade-in-up">
        <div className="flex justify-center mb-8">
          <div className="relative">
            <div className="absolute inset-0 w-20 h-20 bg-blue-600/20 rounded-full blur-lg"></div>
            <MdTheaters className="w-20 h-20 text-blue-600 relative z-10" />
          </div>
        </div>
        <h2 className="text-4xl font-bold text-gray-900 mb-2 text-center">Cinema App</h2>
        <p className="text-gray-600 mb-8 text-center text-base">Sistema de Gestión Cinematográfica</p>
        <form onSubmit={(e) => {
          e.preventDefault();
          setIsLoggedIn(true);
          setUser({ nombre: 'Usuario Demo', tipo: 'admin' });
        }}>
          <div className="mb-5">
            <label className="block text-gray-700 mb-2 font-medium text-sm">Correo Electrónico</label>
            <input 
              type="email" 
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
              placeholder="usuario@ejemplo.com"
              required
            />
          </div>
          <div className="mb-6">
            <label className="block text-gray-700 mb-2 font-medium text-sm">Contraseña</label>
            <input 
              type="password" 
              className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
              placeholder="••••••••"
              required
            />
          </div>
          <button 
            type="submit"
            className="w-full btn-primary text-white py-3 rounded-lg font-semibold text-base hover-lift"
          >
            <div className="flex items-center justify-center gap-2">
              <User className="w-5 h-5" />
              <span>Iniciar Sesión</span>
            </div>
          </button>
        </form>
      </div>
    </div>
  );

  const Navbar = () => (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50 professional-shadow">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-3">
            <Film className="w-7 h-7 text-blue-600" />
            <span className="text-xl font-bold text-gray-900">Cinema App</span>
          </div>
          
          <div className="hidden md:flex gap-1">
            <NavButton icon={<MdTheaters />} label="Cines" view="cines" />
            <NavButton icon={<MdEventSeat />} label="Salas" view="salas" />
            <NavButton icon={<MdMovie />} label="Películas" view="peliculas" />
            <NavButton icon={<MdSchedule />} label="Funciones" view="funciones" />
            <NavButton icon={<FaTicketAlt />} label="Reservas" view="reservas" />
            <NavButton icon={<FaUsers />} label="Clientes" view="clientes" />
            <NavButton icon={<FaChartLine />} label="Ventas" view="ventas" />
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 text-gray-700">
              <User className="w-5 h-5" />
              <span className="text-sm font-medium">{user?.nombre}</span>
            </div>
            <button 
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden text-gray-700"
            >
              {menuOpen ? <X /> : <Menu />}
            </button>
            <button 
              onClick={() => setIsLoggedIn(false)}
              className="hidden md:flex items-center gap-2 text-red-600 hover:text-red-700 transition-all duration-200 px-3 py-2 rounded-lg hover:bg-red-50"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="md:hidden pb-4 space-y-2">
            <NavButton icon={<MdTheaters />} label="Cines" view="cines" mobile />
            <NavButton icon={<MdEventSeat />} label="Salas" view="salas" mobile />
            <NavButton icon={<MdMovie />} label="Películas" view="peliculas" mobile />
            <NavButton icon={<MdSchedule />} label="Funciones" view="funciones" mobile />
            <NavButton icon={<FaTicketAlt />} label="Reservas" view="reservas" mobile />
            <NavButton icon={<FaUsers />} label="Clientes" view="clientes" mobile />
            <NavButton icon={<FaChartLine />} label="Ventas" view="ventas" mobile />
            <button 
              onClick={() => setIsLoggedIn(false)}
              className="w-full flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition"
            >
              <LogOut className="w-5 h-5" />
              <span>Cerrar Sesión</span>
            </button>
          </div>
        )}
      </div>
    </nav>
  );

  const NavButton = ({ icon, label, view, mobile }) => (
    <button
      onClick={() => {
        setActiveView(view);
        setMenuOpen(false);
      }}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 text-sm font-medium ${
        activeView === view 
          ? 'bg-blue-600 text-white professional-shadow' 
          : 'text-gray-700 hover:bg-gray-100 hover:text-blue-600'
      } ${mobile ? 'w-full' : ''}`}
    >
      {React.cloneElement(icon, { className: 'w-5 h-5' })}
      <span>{label}</span>
    </button>
  );

  const CinesView = () => (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="slide-in-left">
          <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <MdTheaters className="w-8 h-8 text-blue-600" />
            Gestión de Cines
          </h2>
          <p className="text-gray-600 text-base mt-2">Administra tu red de cines</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={loadCinemas}
            className="flex items-center gap-2 btn-secondary text-white px-5 py-2.5 rounded-lg font-medium text-sm hover-lift group"
          >
            <MdRefresh className={`w-5 h-5 transition-transform ${cinemaLoading ? 'animate-spin' : 'group-hover:rotate-180'} duration-300`} />
            <span>Actualizar</span>
          </button>
          {editingCinema && (
            <button
              onClick={cancelCinemaEdition}
              className="flex items-center gap-2 btn-danger text-white px-5 py-2.5 rounded-lg font-medium text-sm hover-lift"
            >
              <X className="w-5 h-5" />
              <span>Cancelar</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl professional-shadow-lg p-6 space-y-5">
          <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            {editingCinema ? (
              <><MdEdit className="w-6 h-6 text-blue-600" /> Editar Cine</>
            ) : (
              <><MdAdd className="w-6 h-6 text-blue-600" /> Registrar Nuevo Cine</>
            )}
          </h3>
          <form className="space-y-4" onSubmit={handleCinemaSubmit}>
            <div>
              <label className="block text-gray-700 mb-2 font-medium text-sm flex items-center gap-2">
                <MdTheaters className="w-4 h-4 text-blue-600" />
                Nombre del Cine
              </label>
              <input
                value={cinemaForm.nombre_cine}
                onChange={(event) => setCinemaForm((prev) => ({ ...prev, nombre_cine: event.target.value }))}
                className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                placeholder="Ej. Cinépolis Centro"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-2 font-medium text-sm flex items-center gap-2">
                <MdLocationOn className="w-4 h-4 text-blue-600" />
                Código Postal
              </label>
              <input
                value={cinemaForm.codigo_postal}
                onChange={(event) => setCinemaForm((prev) => ({ ...prev, codigo_postal: event.target.value }))}
                className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                placeholder="Ej. 28078"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 btn-primary text-white py-3 rounded-lg font-semibold text-base hover-lift"
            >
              <MdSave className="w-5 h-5" />
              <span>{editingCinema ? 'Actualizar Cine' : 'Crear Cine'}</span>
            </button>
          </form>
          {cinemaStatus.message && (
            <p className={`${statusColorMap[cinemaStatus.type]} text-sm font-medium`}>{cinemaStatus.message}</p>
          )}
        </div>

        <div className="bg-white rounded-xl professional-shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <MdTheaters className="w-6 h-6 text-blue-600" />
              Listado de Cines
            </h3>
            {cinemaLoading && (
              <div className="flex items-center gap-2 text-blue-600">
                <MdRefresh className="w-4 h-4 animate-spin" />
                <span className="text-sm">Cargando...</span>
              </div>
            )}
          </div>
          {cinemaError && (
            <div className="mb-4 text-red-600 text-sm font-medium bg-red-50 p-3 rounded-lg">{cinemaError}</div>
          )}
          <div className="space-y-3 max-h-[32rem] overflow-y-auto pr-2">
            {cinemas.length === 0 && !cinemaLoading ? (
              <div className="text-gray-500 text-sm text-center py-8 bg-gray-50 rounded-lg">No hay cines disponibles.</div>
            ) : (
              cinemas.map((cine) => (
                <div key={getCinemaId(cine) ?? cine?.nombre_cine} className="bg-gray-50 border border-gray-200 rounded-lg p-5 flex flex-col gap-3 hover:border-blue-300 hover:bg-blue-50/50 transition-all duration-200 hover-lift">
                  <div>
                    <p className="text-lg font-bold text-gray-900 flex items-center gap-2">
                      <MdTheaters className="w-5 h-5 text-blue-600" />
                      {cine?.nombre_cine ?? 'Sin nombre'}
                    </p>
                    <p className="text-gray-600 flex items-center gap-2 mt-1 text-sm">
                      <MdLocationOn className="w-4 h-4 text-gray-500" />
                      Código Postal: {cine?.codigo_postal ?? 'N/D'}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => handleEditCinema(cine)}
                      className="flex items-center gap-2 px-4 py-2 text-sm btn-secondary text-white rounded-lg font-medium hover-lift"
                    >
                      <MdEdit className="w-4 h-4" />
                      <span>Editar</span>
                    </button>
                    <button
                      onClick={() => handleDeleteCinema(cine)}
                      className="flex items-center gap-2 px-4 py-2 text-sm btn-danger text-white rounded-lg font-medium hover-lift"
                    >
                      <MdDelete className="w-4 h-4" />
                      <span>Eliminar</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const PeliculasView = () => (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="slide-in-left">
          <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <MdMovie className="w-8 h-8 text-blue-600" />
            Gestión de Películas
          </h2>
          <p className="text-gray-600 text-base mt-2">Administra el catálogo de películas</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={loadPeliculas}
            className="flex items-center gap-2 btn-secondary text-white px-5 py-2.5 rounded-lg font-medium text-sm hover-lift group"
          >
            <MdRefresh className={`w-5 h-5 transition-transform ${loading.peliculas ? 'animate-spin' : 'group-hover:rotate-180'} duration-300`} />
            <span>Actualizar</span>
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading.peliculas ? (
          Array.from({length: 6}).map((_, i) => (
            <div key={i} className="bg-white rounded-xl overflow-hidden professional-shadow animate-pulse">
              <div className="h-48 bg-gray-200"></div>
              <div className="p-6 space-y-3">
                <div className="h-6 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
            </div>
          ))
        ) : (
          peliculas.map(pelicula => (
            <div key={pelicula.id} className="bg-white rounded-xl overflow-hidden professional-shadow hover:professional-shadow-lg transition-all duration-200 hover-lift">
              <div className="h-48 professional-gradient flex items-center justify-center">
                <MdMovie className="w-20 h-20 text-white opacity-90" />
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <MdPlayArrow className="w-5 h-5 text-blue-600" />
                  {pelicula.titulo}
                </h3>
                <div className="space-y-2 text-gray-600 text-sm mb-4">
                  <p className="flex items-center gap-2">
                    <MdCategory className="w-4 h-4 text-blue-600" />
                    Género: {pelicula.genero}
                  </p>
                  <p className="flex items-center gap-2">
                    <MdAccessTime className="w-4 h-4 text-blue-600" />
                    Duración: {pelicula.duracion} min
                  </p>
                  <p className="flex items-center gap-2">
                    <MdStarRate className="w-4 h-4 text-blue-600" />
                    Clasificación: {pelicula.clasificacion}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button 
                    onClick={() => {
                      setEditingItems(prev => ({ ...prev, pelicula }));
                      setPeliculaForm({
                        titulo: pelicula.titulo,
                        genero: pelicula.genero,
                        duracion: pelicula.duracion.toString(),
                        clasificacion: pelicula.clasificacion,
                        descripcion: pelicula.descripcion || ''
                      });
                    }}
                    className="flex-1 btn-secondary text-white py-2 px-4 rounded-lg font-medium text-sm flex items-center justify-center gap-2 hover-lift"
                  >
                    <MdEdit className="w-4 h-4" />
                    Editar
                  </button>
                  <button 
                    onClick={() => handleDeletePelicula(pelicula.id)}
                    className="flex-1 btn-danger text-white py-2 px-4 rounded-lg font-medium text-sm flex items-center justify-center gap-2 hover-lift"
                  >
                    <MdDelete className="w-4 h-4" />
                    Eliminar
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );

  const FuncionesView = () => {
    // Función para obtener nombre de película por ID
    const getPeliculaName = (id) => {
      const pelicula = peliculas.find(p => p.id === id);
      return pelicula ? pelicula.titulo : `Película ${id}`;
    };

    // Función para obtener nombre de sala por ID
    const getSalaName = (id) => {
      const sala = salas.find(s => s.id === id);
      return sala ? sala.nombre : `Sala ${id}`;
    };

    return (
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="slide-in-left">
            <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <MdSchedule className="w-8 h-8 text-blue-600" />
              Gestión de Funciones
            </h2>
            <p className="text-gray-600 text-base mt-2">Programa las funciones de tus películas</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={loadFunciones}
              className="flex items-center gap-2 btn-secondary text-white px-5 py-2.5 rounded-lg font-medium text-sm hover-lift group"
            >
              <MdRefresh className={`w-5 h-5 transition-transform ${loading.funciones ? 'animate-spin' : 'group-hover:rotate-180'} duration-300`} />
              <span>Actualizar</span>
            </button>
          </div>
        </div>
        
        <div className="bg-white rounded-xl overflow-hidden professional-shadow-lg">
          {loading.funciones ? (
            <div className="p-8 text-center">
              <div className="flex items-center justify-center gap-3 text-blue-600">
                <MdRefresh className="w-6 h-6 animate-spin" />
                <span className="text-lg">Cargando funciones...</span>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-gray-700 font-semibold flex items-center gap-2">
                      <MdMovie className="w-5 h-5 text-blue-600" />
                      Película
                    </th>
                    <th className="px-6 py-4 text-left text-gray-700 font-semibold">
                      <div className="flex items-center gap-2">
                        <MdEventSeat className="w-5 h-5 text-blue-600" />
                        Sala
                      </div>
                    </th>
                    <th className="px-6 py-4 text-left text-gray-700 font-semibold">
                      <div className="flex items-center gap-2">
                        <FaCalendarAlt className="w-4 h-4 text-blue-600" />
                        Fecha
                      </div>
                    </th>
                    <th className="px-6 py-4 text-left text-gray-700 font-semibold">
                      <div className="flex items-center gap-2">
                        <MdAccessTime className="w-5 h-5 text-blue-600" />
                        Hora
                      </div>
                    </th>
                    <th className="px-6 py-4 text-left text-gray-700 font-semibold">
                      <div className="flex items-center gap-2">
                        <MdAttachMoney className="w-5 h-5 text-blue-600" />
                        Precio
                      </div>
                    </th>
                    <th className="px-6 py-4 text-left text-gray-700 font-semibold">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {funciones.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-6 py-8 text-center text-gray-400">
                        No hay funciones programadas
                      </td>
                    </tr>
                  ) : (
                    funciones.map(funcion => (
                      <tr key={funcion.id} className="border-b border-gray-200 hover:bg-gray-50 transition-all duration-200">
                        <td className="px-6 py-4">
                          <span className="text-gray-900 font-medium">{getPeliculaName(funcion.pelicula_id)}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-gray-700">{getSalaName(funcion.sala_id)}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-gray-700">{funcion.fecha}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-gray-700 font-mono">{funcion.hora}</span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-gray-900 font-semibold">${funcion.precio}</span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex gap-2">
                            <button className="btn-secondary text-white px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1 hover-lift">
                              <MdEdit className="w-4 h-4" />
                              <span>Editar</span>
                            </button>
                            <button className="btn-danger text-white px-3 py-1.5 rounded-lg text-sm font-medium flex items-center gap-1 hover-lift">
                              <MdDelete className="w-4 h-4" />
                              <span>Eliminar</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    );
  };

  const ReservasView = () => (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
        <Ticket className="w-8 h-8 text-blue-600" />
        Gestión de Reservas
      </h2>
      <div className="bg-white rounded-xl p-12 text-center professional-shadow-lg">
        <Ticket className="w-20 h-20 text-blue-600 mx-auto mb-6" />
        <p className="text-gray-700 text-lg font-medium">Sistema de reservas en desarrollo</p>
        <p className="text-gray-500 text-sm mt-2">Próximamente disponible</p>
      </div>
    </div>
  );

  const ClientesView = () => (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
        <Users className="w-8 h-8 text-blue-600" />
        Gestión de Clientes
      </h2>
      <div className="bg-white rounded-xl p-12 text-center professional-shadow-lg">
        <Users className="w-20 h-20 text-blue-600 mx-auto mb-6" />
        <p className="text-gray-700 text-lg font-medium">Sistema de clientes en desarrollo</p>
        <p className="text-gray-500 text-sm mt-2">Próximamente disponible</p>
      </div>
    </div>
  );

  const VentasView = () => {
    // Datos para gráfica de pastel - Ventas por género
    const pieData = [
      { name: 'Acción', value: 35, color: '#3b82f6' },
      { name: 'Drama', value: 25, color: '#8b5cf6' },
      { name: 'Comedia', value: 20, color: '#10b981' },
      { name: 'Terror', value: 12, color: '#ef4444' },
      { name: 'Ciencia Ficción', value: 8, color: '#f59e0b' }
    ];

    // Datos para gráfica de barras - Ventas semanales
    const barData = [
      { dia: 'Lun', ventas: 4200, boletos: 28 },
      { dia: 'Mar', ventas: 3800, boletos: 25 },
      { dia: 'Mié', ventas: 5100, boletos: 34 },
      { dia: 'Jue', ventas: 4600, boletos: 31 },
      { dia: 'Vie', ventas: 8900, boletos: 59 },
      { dia: 'Sáb', ventas: 12400, boletos: 82 },
      { dia: 'Dom', ventas: 11200, boletos: 74 }
    ];

    // Datos para gráfica de línea - Tendencia mensual
    const lineData = [
      { mes: 'Ene', ventas: 45000 },
      { mes: 'Feb', ventas: 52000 },
      { mes: 'Mar', ventas: 48000 },
      { mes: 'Abr', ventas: 61000 },
      { mes: 'May', ventas: 55000 },
      { mes: 'Jun', ventas: 67000 }
    ];

    return (
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <FaChartLine className="w-8 h-8 text-blue-600 animate-bounce-subtle" />
              Panel de Ventas y Estadísticas
            </h2>
            <p className="text-gray-600 text-base mt-2">Análisis detallado de rendimiento</p>
          </div>
          <button className="flex items-center gap-2 btn-secondary text-white px-5 py-2.5 rounded-lg font-medium text-sm hover-lift group">
            <MdRefresh className="w-5 h-5 group-hover:animate-rotate-slow transition-transform" />
            <span>Actualizar Datos</span>
          </button>
        </div>

        {/* Cards de estadísticas principales */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 professional-shadow-lg hover:professional-shadow-xl transition-all duration-200 hover-lift border-l-4 border-green-500 subtle-glow-green">
            <div className="flex items-center justify-between mb-4">
              <CreditCard className="w-10 h-10 text-green-600 animate-scale-pulse" />
              <div className="flex items-center gap-1 text-green-600 text-sm font-semibold">
                <TrendingUp className="w-4 h-4" />
                <span>+12%</span>
              </div>
            </div>
            <p className="text-gray-600 text-sm font-medium mb-1">Ventas Hoy</p>
            <p className="text-3xl font-bold text-gray-900">$12,450</p>
            <p className="text-xs text-gray-500 mt-2">vs. $11,100 ayer</p>
          </div>

          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 professional-shadow-lg hover:professional-shadow-xl transition-all duration-200 hover-lift border-l-4 border-blue-500 subtle-glow">
            <div className="flex items-center justify-between mb-4">
              <Ticket className="w-10 h-10 text-blue-600 animate-scale-pulse" />
              <div className="flex items-center gap-1 text-blue-600 text-sm font-semibold">
                <TrendingUp className="w-4 h-4" />
                <span>+8%</span>
              </div>
            </div>
            <p className="text-gray-600 text-sm font-medium mb-1">Boletos Vendidos</p>
            <p className="text-3xl font-bold text-gray-900">85</p>
            <p className="text-xs text-gray-500 mt-2">vs. 79 ayer</p>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-violet-50 rounded-xl p-6 professional-shadow-lg hover:professional-shadow-xl transition-all duration-200 hover-lift border-l-4 border-purple-500 subtle-glow-indigo">
            <div className="flex items-center justify-between mb-4">
              <Users className="w-10 h-10 text-purple-600 animate-scale-pulse" />
              <div className="flex items-center gap-1 text-purple-600 text-sm font-semibold">
                <TrendingUp className="w-4 h-4" />
                <span>+15%</span>
              </div>
            </div>
            <p className="text-gray-600 text-sm font-medium mb-1">Clientes Activos</p>
            <p className="text-3xl font-bold text-gray-900">234</p>
            <p className="text-xs text-gray-500 mt-2">vs. 203 mes anterior</p>
          </div>

          <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-xl p-6 professional-shadow-lg hover:professional-shadow-xl transition-all duration-200 hover-lift border-l-4 border-orange-500">
            <div className="flex items-center justify-between mb-4">
              <Star className="w-10 h-10 text-orange-600 animate-scale-pulse" />
              <div className="flex items-center gap-1 text-orange-600 text-sm font-semibold">
                <TrendingUp className="w-4 h-4" />
                <span>+5%</span>
              </div>
            </div>
            <p className="text-gray-600 text-sm font-medium mb-1">Satisfacción</p>
            <p className="text-3xl font-bold text-gray-900">4.8</p>
            <p className="text-xs text-gray-500 mt-2">de 5.0 estrellas</p>
          </div>
        </div>

        {/* Gráficas */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Gráfica de Pastel */}
          <div className="bg-white rounded-xl p-6 professional-shadow-lg hover:professional-shadow-xl transition-all duration-200">
            <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <MdCategory className="w-6 h-6 text-blue-600" />
              Ventas por Género
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-4 grid grid-cols-2 gap-2">
              {pieData.map((item, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                  <span className="text-sm text-gray-600">{item.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Gráfica de Barras */}
          <div className="bg-white rounded-xl p-6 professional-shadow-lg hover:professional-shadow-xl transition-all duration-200">
            <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <FaChartLine className="w-6 h-6 text-blue-600" />
              Ventas Semanales
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="dia" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                  formatter={(value) => `$${value}`}
                />
                <Legend />
                <Bar dataKey="ventas" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gráfica de Línea - Tendencia */}
        <div className="bg-white rounded-xl p-6 professional-shadow-lg hover:professional-shadow-xl transition-all duration-200">
          <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-blue-600" />
            Tendencia de Ventas Mensual
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={lineData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="mes" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#fff', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                formatter={(value) => `$${value.toLocaleString()}`}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="ventas" 
                stroke="#3b82f6" 
                strokeWidth={3}
                dot={{ fill: '#3b82f6', r: 6 }}
                activeDot={{ r: 8 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Estadísticas adicionales */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl p-6 professional-shadow-lg">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-semibold text-gray-600">Película Más Vendida</h4>
              <MdMovie className="w-5 h-5 text-blue-600" />
            </div>
            <p className="text-xl font-bold text-gray-900">Avatar 3</p>
            <p className="text-sm text-gray-500 mt-1">156 boletos vendidos</p>
          </div>

          <div className="bg-white rounded-xl p-6 professional-shadow-lg">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-semibold text-gray-600">Horario Pico</h4>
              <MdAccessTime className="w-5 h-5 text-blue-600" />
            </div>
            <p className="text-xl font-bold text-gray-900">18:00 - 21:00</p>
            <p className="text-sm text-gray-500 mt-1">65% de las ventas</p>
          </div>

          <div className="bg-white rounded-xl p-6 professional-shadow-lg">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-semibold text-gray-600">Ticket Promedio</h4>
              <MdAttachMoney className="w-5 h-5 text-blue-600" />
            </div>
            <p className="text-xl font-bold text-gray-900">$146.50</p>
            <p className="text-sm text-gray-500 mt-1">+$12 vs. mes anterior</p>
          </div>
        </div>
      </div>
    );
  };

  const SalasView = () => (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="slide-in-left">
          <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <MdEventSeat className="w-8 h-8 text-blue-600" />
            Gestión de Salas
          </h2>
          <p className="text-gray-600 text-base mt-2">Administra las salas de tus cines</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={loadSalas}
            className="flex items-center gap-2 btn-secondary text-white px-5 py-2.5 rounded-lg font-medium text-sm hover-lift group"
          >
            <MdRefresh className={`w-5 h-5 transition-transform ${loading.salas ? 'animate-spin' : 'group-hover:rotate-180'} duration-300`} />
            <span>Actualizar</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl professional-shadow-lg p-6 space-y-5">
          <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            {editingItems.sala ? (
              <><MdEdit className="w-6 h-6 text-blue-600" /> Editar Sala</>
            ) : (
              <><MdAdd className="w-6 h-6 text-blue-600" /> Registrar Nueva Sala</>
            )}
          </h3>
          <form className="space-y-4" onSubmit={(e) => {
            e.preventDefault();
            const formData = {
              nombre: salaForm.nombre,
              capacidad: parseInt(salaForm.capacidad),
              tipo: salaForm.tipo,
              cine_id: parseInt(salaForm.cine_id)
            };
            handleSalaSubmit(formData);
          }}>
            <div>
              <label className="block text-gray-700 mb-2 font-medium text-sm flex items-center gap-2">
                <MdEventSeat className="w-4 h-4 text-blue-600" />
                Nombre de la Sala
              </label>
              <input
                value={salaForm.nombre}
                onChange={(e) => setSalaForm(prev => ({ ...prev, nombre: e.target.value }))}
                className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                placeholder="Ej. Sala Premium 1"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-2 font-medium text-sm flex items-center gap-2">
                <MdPeople className="w-4 h-4 text-blue-600" />
                Capacidad
              </label>
              <input
                type="number"
                value={salaForm.capacidad}
                onChange={(e) => setSalaForm(prev => ({ ...prev, capacidad: e.target.value }))}
                className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                placeholder="Ej. 150"
                required
              />
            </div>
            <div>
              <label className="block text-gray-700 mb-2 font-medium text-sm flex items-center gap-2">
                <MdCategory className="w-4 h-4 text-blue-600" />
                Tipo de Sala
              </label>
              <select
                value={salaForm.tipo}
                onChange={(e) => setSalaForm(prev => ({ ...prev, tipo: e.target.value }))}
                className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                required
              >
                <option value="">Seleccionar tipo</option>
                <option value="Estándar">Estándar</option>
                <option value="VIP">VIP</option>
                <option value="IMAX">IMAX</option>
                <option value="4DX">4DX</option>
                <option value="Premium">Premium</option>
              </select>
            </div>
            <div>
              <label className="block text-gray-700 mb-2 font-medium text-sm flex items-center gap-2">
                <MdTheaters className="w-4 h-4 text-blue-600" />
                Cine
              </label>
              <select
                value={salaForm.cine_id}
                onChange={(e) => setSalaForm(prev => ({ ...prev, cine_id: e.target.value }))}
                className="w-full p-3 bg-gray-50 border border-gray-300 rounded-lg text-gray-900 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                required
              >
                <option value="">Seleccionar cine</option>
                {cinemas.map(cine => (
                  <option key={getCinemaId(cine)} value={getCinemaId(cine)}>
                    {cine.nombre_cine}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 btn-primary text-white py-3 rounded-lg font-semibold text-base hover-lift"
            >
              <MdSave className="w-5 h-5" />
              <span>{editingItems.sala ? 'Actualizar Sala' : 'Crear Sala'}</span>
            </button>
          </form>
          {errors.salas && (
            <p className="text-red-600 text-sm font-medium bg-red-50 p-3 rounded-lg">{errors.salas}</p>
          )}
        </div>

        <div className="bg-white rounded-xl professional-shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <MdEventSeat className="w-6 h-6 text-blue-600" />
              Listado de Salas
            </h3>
            {loading.salas && (
              <div className="flex items-center gap-2 text-blue-600">
                <MdRefresh className="w-4 h-4 animate-spin" />
                <span className="text-sm">Cargando...</span>
              </div>
            )}
          </div>
          <div className="space-y-3 max-h-[32rem] overflow-y-auto pr-2">
            {salas.length === 0 && !loading.salas ? (
              <div className="text-gray-500 text-sm text-center py-8 bg-gray-50 rounded-lg">No hay salas disponibles.</div>
            ) : (
              salas.map((sala) => (
                <div key={sala.id} className="bg-gray-50 border border-gray-200 rounded-lg p-5 flex flex-col gap-3 hover:border-blue-300 hover:bg-blue-50/50 transition-all duration-200 hover-lift">
                  <div>
                    <p className="text-lg font-bold text-gray-900 flex items-center gap-2">
                      <MdEventSeat className="w-5 h-5 text-blue-600" />
                      {sala.nombre}
                    </p>
                    <div className="mt-2 space-y-1">
                      <p className="text-gray-600 flex items-center gap-2 text-sm">
                        <MdPeople className="w-4 h-4 text-gray-500" />
                        Capacidad: {sala.capacidad} personas
                      </p>
                      <p className="text-gray-600 flex items-center gap-2 text-sm">
                        <MdCategory className="w-4 h-4 text-gray-500" />
                        Tipo: {sala.tipo}
                      </p>
                      <p className="text-gray-600 flex items-center gap-2 text-sm">
                        <MdTheaters className="w-4 h-4 text-gray-500" />
                        Cine ID: {sala.cine_id}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => {
                        setEditingItems(prev => ({ ...prev, sala }));
                        setSalaForm({
                          nombre: sala.nombre,
                          capacidad: sala.capacidad.toString(),
                          tipo: sala.tipo,
                          cine_id: sala.cine_id.toString()
                        });
                      }}
                      className="flex items-center gap-2 px-4 py-2 text-sm btn-secondary text-white rounded-lg font-medium hover-lift"
                    >
                      <MdEdit className="w-4 h-4" />
                      <span>Editar</span>
                    </button>
                    <button
                      onClick={() => handleDeleteSala(sala.id)}
                      className="flex items-center gap-2 px-4 py-2 text-sm btn-danger text-white rounded-lg font-medium hover-lift"
                    >
                      <MdDelete className="w-4 h-4" />
                      <span>Eliminar</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const renderView = () => {
    switch(activeView) {
      case 'cines': return <CinesView />;
      case 'salas': return <SalasView />;
      case 'peliculas': return <PeliculasView />;
      case 'funciones': return <FuncionesView />;
      case 'reservas': return <ReservasView />;
      case 'clientes': return <ClientesView />;
      case 'ventas': return <VentasView />;
      default: return <CinesView />;
    }
  };

  if (!isLoggedIn) {
    return <LoginForm />;
  }

  return (
    <div className="min-h-screen bg-gray-50 relative overflow-hidden">
      {/* Fondo decorativo con animaciones */}
      <div className="absolute inset-0 bg-pattern"></div>
      
      {/* Formas flotantes decorativas */}
      <div className="absolute top-20 left-10 w-72 h-72 bg-blue-400/5 rounded-full blur-3xl floating-shape"></div>
      <div className="absolute bottom-20 right-10 w-96 h-96 bg-indigo-400/5 rounded-full blur-3xl floating-shape" style={{animationDelay: '5s'}}></div>
      <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-purple-400/5 rounded-full blur-3xl floating-shape" style={{animationDelay: '10s'}}></div>
      
      {/* Gradiente superior */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500"></div>
      
      <Navbar />
      <main className="max-w-7xl mx-auto p-4 md:p-6 lg:p-8 relative z-10">
        {renderView()}
      </main>
    </div>
  );
}