import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { Film, Users, Calendar, Ticket, CreditCard, Star, User, LogOut, Menu, X, Building2, RefreshCw, Edit3, Trash2, Save } from 'lucide-react';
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
    <div className="min-h-screen flex items-center justify-center animated-gradient p-4 relative overflow-hidden">
      {/* Efectos de fondo neón mejorados */}
      <div className="absolute inset-0 bg-gradient-to-r from-purple-500 via-pink-500 to-cyan-500 opacity-10 animate-pulse"></div>
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-500 opacity-20 rounded-full blur-3xl float-animation"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-pink-500 opacity-20 rounded-full blur-3xl float-animation" style={{animationDelay: '1s'}}></div>
      <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-cyan-500 opacity-15 rounded-full blur-2xl animate-spin" style={{animationDuration: '20s'}}></div>
      
      <div className="bg-gray-900 bg-opacity-90 backdrop-blur-2xl p-10 rounded-3xl shadow-2xl w-full max-w-md border border-purple-500 border-opacity-40 relative z-10 neon-glow glow-pulse-animation fade-in-up hover-lift">
        <div className="flex justify-center mb-8">
          <div className="relative">
            <div className="absolute inset-0 w-24 h-24 bg-gradient-to-r from-fuchsia-400 to-purple-400 rounded-full blur-xl animate-pulse opacity-60"></div>
            <MdTheaters className="w-24 h-24 text-fuchsia-400 relative z-10 float-animation" style={{filter: 'drop-shadow(0 0 20px rgba(217,70,239,0.8))'}} />
            <HiSparkles className="absolute -top-2 -right-2 w-8 h-8 text-yellow-300 animate-bounce" />
          </div>
        </div>
        <h2 className="text-5xl font-bold bg-gradient-to-r from-fuchsia-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent mb-3 text-center shimmer-effect">Cinema App</h2>
        <p className="text-purple-200 mb-10 text-center text-xl font-medium">Bienvenido al futuro del cine</p>
        <form onSubmit={(e) => {
          e.preventDefault();
          setIsLoggedIn(true);
          setUser({ nombre: 'Usuario Demo', tipo: 'admin' });
        }}>
          <div className="mb-6">
            <label className="block text-purple-200 mb-3 font-semibold">Email</label>
            <input 
              type="email" 
              className="w-full p-4 bg-gray-800 border-2 border-purple-500 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:border-pink-400 transition-all duration-300"
              placeholder="tu@email.com"
              required
            />
          </div>
          <div className="mb-8">
            <label className="block text-purple-200 mb-3 font-semibold">Contraseña</label>
            <input 
              type="password" 
              className="w-full p-4 bg-gray-800 border-2 border-purple-500 rounded-xl text-white placeholder-purple-300 focus:outline-none focus:border-pink-400 transition-all duration-300"
              placeholder="••••••••"
              required
            />
          </div>
          <button 
            type="submit"
            className="w-full bg-gradient-to-r from-purple-600 via-fuchsia-600 to-pink-600 text-white py-5 rounded-2xl font-bold text-xl hover:from-purple-500 hover:via-fuchsia-500 hover:to-pink-500 transition-all duration-500 transform hover:scale-105 neon-glow-pink hover-lift group relative overflow-hidden"
          >
            <div className="absolute inset-0 shimmer-effect opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <div className="flex items-center justify-center gap-3 relative z-10">
              <FaRocket className="w-6 h-6 group-hover:animate-bounce" />
              <span>Iniciar Sesión</span>
              <HiLightningBolt className="w-5 h-5 group-hover:animate-pulse" />
            </div>
          </button>
        </form>
      </div>
    </div>
  );

  const Navbar = () => (
    <nav className="bg-gray-900/90 backdrop-blur-xl border-b border-purple-500/30 sticky top-0 z-50 shadow-[0_0_30px_rgba(147,51,234,0.2)]">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Film className="w-8 h-8 text-fuchsia-400 drop-shadow-[0_0_10px_rgba(217,70,239,0.5)]" />
              <div className="absolute inset-0 w-8 h-8 bg-fuchsia-400/20 rounded-full blur-lg animate-pulse"></div>
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">Cinema App</span>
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
            <div className="hidden md:flex items-center gap-2 text-gray-300">
              <User className="w-5 h-5" />
              <span>{user?.nombre}</span>
            </div>
            <button 
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden text-white"
            >
              {menuOpen ? <X /> : <Menu />}
            </button>
            <button 
              onClick={() => setIsLoggedIn(false)}
              className="hidden md:flex items-center gap-2 text-red-400 hover:text-red-300 transition-all duration-300 hover:shadow-[0_0_15px_rgba(239,68,68,0.3)] px-3 py-2 rounded-lg"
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
              className="w-full flex items-center gap-2 px-4 py-2 text-red-400 hover:bg-gray-800 rounded-lg transition"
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
      className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-300 ${
        activeView === view 
          ? 'bg-gradient-to-r from-fuchsia-600 to-purple-600 text-white shadow-[0_0_20px_rgba(217,70,239,0.4)] border border-fuchsia-400/30' 
          : 'text-purple-200 hover:bg-purple-800/30 hover:text-fuchsia-300 hover:shadow-[0_0_15px_rgba(147,51,234,0.2)]'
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
          <h2 className="text-3xl font-bold bg-gradient-to-r from-fuchsia-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent flex items-center gap-3">
            <MdTheaters className="w-8 h-8 text-fuchsia-400 float-animation" style={{filter: 'drop-shadow(0 0 10px rgba(217,70,239,0.5))'}} />
            Gestión de Cines
          </h2>
          <p className="text-purple-200 text-lg mt-2">Administra tu red de cines con tecnología de vanguardia</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={loadCinemas}
            className="flex items-center gap-3 bg-gradient-to-r from-purple-600 via-fuchsia-600 to-cyan-600 text-white px-6 py-3 rounded-2xl border border-purple-400/30 hover:from-purple-500 hover:via-fuchsia-500 hover:to-cyan-500 transition-all duration-300 neon-glow hover-lift group relative overflow-hidden"
          >
            <div className="absolute inset-0 shimmer-effect opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <MdRefresh className={`w-5 h-5 relative z-10 ${cinemaLoading ? 'animate-spin' : 'group-hover:rotate-180'} transition-transform duration-300`} />
            <span className="relative z-10 font-semibold">Actualizar</span>
          </button>
          {editingCinema && (
            <button
              onClick={cancelCinemaEdition}
              className="flex items-center gap-3 bg-gradient-to-r from-red-600 to-pink-600 text-white px-6 py-3 rounded-2xl border border-red-400/30 hover:from-red-500 hover:to-pink-500 transition-all duration-300 neon-glow hover-lift group relative overflow-hidden"
            >
              <div className="absolute inset-0 shimmer-effect opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <X className="w-5 h-5 relative z-10 group-hover:rotate-90 transition-transform duration-300" />
              <span className="relative z-10 font-semibold">Cancelar</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gray-800/50 backdrop-blur-xl rounded-2xl border border-purple-500/30 p-8 space-y-6 neon-glow hover-lift slide-in-left">
          <h3 className="text-2xl font-bold bg-gradient-to-r from-fuchsia-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent flex items-center gap-3">
            {editingCinema ? (
              <><MdEdit className="w-7 h-7 text-cyan-400 float-animation" /> Editar Cine</>
            ) : (
              <><MdAdd className="w-7 h-7 text-fuchsia-400 float-animation" /> Registrar Nuevo Cine</>
            )}
          </h3>
          <form className="space-y-4" onSubmit={handleCinemaSubmit}>
            <div>
              <label className="block text-purple-200 mb-3 font-semibold flex items-center gap-2">
                <MdTheaters className="w-5 h-5 text-fuchsia-400" />
                Nombre del Cine
              </label>
              <input
                value={cinemaForm.nombre_cine}
                onChange={(event) => setCinemaForm((prev) => ({ ...prev, nombre_cine: event.target.value }))}
                className="w-full p-4 bg-gray-900/50 border-2 border-purple-500/30 rounded-xl text-white placeholder-purple-300/50 focus:outline-none focus:border-fuchsia-400 focus:shadow-[0_0_20px_rgba(217,70,239,0.3)] transition-all duration-300 backdrop-blur-sm"
                placeholder="Ej. CINEPOLIS"
                required
              />
            </div>
            <div>
              <label className="block text-purple-200 mb-3 font-semibold flex items-center gap-2">
                <MdLocationOn className="w-5 h-5 text-cyan-400" />
                Código Postal
              </label>
              <input
                value={cinemaForm.codigo_postal}
                onChange={(event) => setCinemaForm((prev) => ({ ...prev, codigo_postal: event.target.value }))}
                className="w-full p-4 bg-gray-900/50 border-2 border-purple-500/30 rounded-xl text-white placeholder-purple-300/50 focus:outline-none focus:border-fuchsia-400 focus:shadow-[0_0_20px_rgba(217,70,239,0.3)] transition-all duration-300 backdrop-blur-sm"
                placeholder="Ej. 28078"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-fuchsia-600 via-purple-600 to-cyan-600 text-white py-5 rounded-2xl font-bold text-xl hover:from-fuchsia-500 hover:via-purple-500 hover:to-cyan-500 transition-all duration-500 neon-glow-pink hover-lift group relative overflow-hidden"
            >
              <div className="absolute inset-0 shimmer-effect opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <MdSave className="w-6 h-6 relative z-10 group-hover:scale-110 transition-transform duration-300" />
              <span className="relative z-10">
                {editingCinema ? 'Actualizar Cine' : 'Crear Cine'}
              </span>
              <HiSparkles className="w-5 h-5 relative z-10 group-hover:animate-spin" />
            </button>
          </form>
          {cinemaStatus.message && (
            <p className={`${statusColorMap[cinemaStatus.type]} text-sm`}>{cinemaStatus.message}</p>
          )}
        </div>

        <div className="bg-gray-800/50 backdrop-blur-xl rounded-2xl border border-purple-500/30 p-6 shadow-[0_0_30px_rgba(147,51,234,0.1)]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-2xl font-bold bg-gradient-to-r from-fuchsia-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent flex items-center gap-3">
              <MdTheaters className="w-6 h-6 text-fuchsia-400 float-animation" />
              Listado de Cines
            </h3>
            {cinemaLoading && (
              <div className="flex items-center gap-2 text-fuchsia-300">
                <MdRefresh className="w-4 h-4 animate-spin" />
                <span className="text-sm animate-pulse">Cargando...</span>
              </div>
            )}
          </div>
          {cinemaError && (
            <div className="mb-4 text-red-400 text-sm">{cinemaError}</div>
          )}
          <div className="space-y-3 max-h-[32rem] overflow-y-auto pr-2">
            {cinemas.length === 0 && !cinemaLoading ? (
              <div className="text-gray-400 text-sm text-center py-6">No hay cines disponibles.</div>
            ) : (
              cinemas.map((cine) => (
                <div key={getCinemaId(cine) ?? cine?.nombre_cine} className="bg-gray-900/70 backdrop-blur-sm border border-purple-500/20 rounded-xl p-6 flex flex-col gap-4 hover:border-fuchsia-400/60 hover:shadow-[0_0_30px_rgba(217,70,239,0.4)] transition-all duration-300 hover-lift fade-in-up group">
                  <div>
                    <p className="text-xl font-bold bg-gradient-to-r from-white via-fuchsia-200 to-purple-200 bg-clip-text text-transparent flex items-center gap-2">
                      <MdTheaters className="w-5 h-5 text-fuchsia-400 group-hover:animate-bounce" />
                      {cine?.nombre_cine ?? 'Sin nombre'}
                    </p>
                    <p className="text-purple-300 flex items-center gap-2 mt-2">
                      <MdLocationOn className="w-4 h-4 text-cyan-400" />
                      Código Postal: {cine?.codigo_postal ?? 'N/D'}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => handleEditCinema(cine)}
                      className="flex items-center gap-3 px-5 py-3 text-sm bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-xl transition-all duration-300 neon-glow-cyan hover-lift group relative overflow-hidden font-semibold"
                    >
                      <div className="absolute inset-0 shimmer-effect opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      <MdEdit className="w-5 h-5 relative z-10 group-hover:rotate-12 transition-transform duration-300" />
                      <span className="relative z-10">Editar</span>
                    </button>
                    <button
                      onClick={() => handleDeleteCinema(cine)}
                      className="flex items-center gap-3 px-5 py-3 text-sm bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-500 hover:to-pink-500 text-white rounded-xl transition-all duration-300 neon-glow hover-lift group relative overflow-hidden font-semibold"
                    >
                      <div className="absolute inset-0 shimmer-effect opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      <MdDelete className="w-5 h-5 relative z-10 group-hover:scale-110 transition-transform duration-300" />
                      <span className="relative z-10">Eliminar</span>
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
          <h2 className="text-3xl font-bold bg-gradient-to-r from-fuchsia-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent flex items-center gap-3">
            <MdMovie className="w-8 h-8 text-fuchsia-400 float-animation" style={{filter: 'drop-shadow(0 0 10px rgba(217,70,239,0.5))'}} />
            Gestión de Películas
          </h2>
          <p className="text-purple-200 text-lg mt-2">Administra el catálogo de películas</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={loadPeliculas}
            className="flex items-center gap-3 bg-gradient-to-r from-purple-600 via-fuchsia-600 to-cyan-600 text-white px-6 py-3 rounded-2xl border border-purple-400/30 hover:from-purple-500 hover:via-fuchsia-500 hover:to-cyan-500 transition-all duration-300 neon-glow hover-lift group relative overflow-hidden"
          >
            <div className="absolute inset-0 shimmer-effect opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <MdRefresh className={`w-5 h-5 relative z-10 ${loading.peliculas ? 'animate-spin' : 'group-hover:rotate-180'} transition-transform duration-300`} />
            <span className="relative z-10 font-semibold">Actualizar</span>
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading.peliculas ? (
          // Skeleton loading
          Array.from({length: 6}).map((_, i) => (
            <div key={i} className="bg-gray-800/50 backdrop-blur-xl rounded-2xl overflow-hidden border border-purple-500/30 animate-pulse">
              <div className="h-48 bg-gradient-to-br from-gray-700 to-gray-600"></div>
              <div className="p-6 space-y-3">
                <div className="h-6 bg-gray-600 rounded"></div>
                <div className="h-4 bg-gray-700 rounded w-3/4"></div>
                <div className="h-4 bg-gray-700 rounded w-1/2"></div>
              </div>
            </div>
          ))
        ) : (
          peliculas.map(pelicula => (
            <div key={pelicula.id} className="bg-gray-800/50 backdrop-blur-xl rounded-2xl overflow-hidden border border-purple-500/30 hover:border-fuchsia-400/60 transition-all duration-300 shadow-[0_0_20px_rgba(147,51,234,0.1)] hover:shadow-[0_0_30px_rgba(217,70,239,0.3)] hover-lift fade-in-up group">
              <div className="h-48 bg-gradient-to-br from-fuchsia-600 via-purple-600 to-cyan-600 flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 animated-gradient opacity-30"></div>
                <MdMovie className="w-20 h-20 text-white opacity-90 relative z-10 float-animation" style={{filter: 'drop-shadow(0 0 20px rgba(255,255,255,0.5))'}} />
                <HiSparkles className="absolute top-4 right-4 w-8 h-8 text-yellow-300 animate-bounce" />
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold bg-gradient-to-r from-white via-fuchsia-200 to-purple-200 bg-clip-text text-transparent mb-3 flex items-center gap-2">
                  <MdPlayArrow className="w-5 h-5 text-fuchsia-400 group-hover:animate-pulse" />
                  {pelicula.titulo}
                </h3>
                <div className="space-y-2 text-purple-300 text-sm mb-4">
                  <p className="flex items-center gap-2">
                    <MdCategory className="w-4 h-4 text-cyan-400" />
                    Género: {pelicula.genero}
                  </p>
                  <p className="flex items-center gap-2">
                    <MdAccessTime className="w-4 h-4 text-yellow-400" />
                    Duración: {pelicula.duracion} min
                  </p>
                  <p className="flex items-center gap-2">
                    <MdStarRate className="w-4 h-4 text-green-400" />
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
                    className="flex-1 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white py-2 px-4 rounded-xl transition-all duration-300 neon-glow-cyan hover-lift font-semibold text-sm flex items-center justify-center gap-2"
                  >
                    <MdEdit className="w-4 h-4" />
                    Editar
                  </button>
                  <button 
                    onClick={() => handleDeletePelicula(pelicula.id)}
                    className="flex-1 bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-500 hover:to-pink-500 text-white py-2 px-4 rounded-xl transition-all duration-300 neon-glow hover-lift font-semibold text-sm flex items-center justify-center gap-2"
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
            <h2 className="text-3xl font-bold bg-gradient-to-r from-fuchsia-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent flex items-center gap-3">
              <MdSchedule className="w-8 h-8 text-fuchsia-400 float-animation" style={{filter: 'drop-shadow(0 0 10px rgba(217,70,239,0.5))'}} />
              Gestión de Funciones
            </h2>
            <p className="text-purple-200 text-lg mt-2">Programa las funciones de tus películas</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={loadFunciones}
              className="flex items-center gap-3 bg-gradient-to-r from-purple-600 via-fuchsia-600 to-cyan-600 text-white px-6 py-3 rounded-2xl border border-purple-400/30 hover:from-purple-500 hover:via-fuchsia-500 hover:to-cyan-500 transition-all duration-300 neon-glow hover-lift group relative overflow-hidden"
            >
              <div className="absolute inset-0 shimmer-effect opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <MdRefresh className={`w-5 h-5 relative z-10 ${loading.funciones ? 'animate-spin' : 'group-hover:rotate-180'} transition-transform duration-300`} />
              <span className="relative z-10 font-semibold">Actualizar</span>
            </button>
          </div>
        </div>
        
        <div className="bg-gray-800/50 backdrop-blur-xl rounded-2xl border border-purple-500/30 overflow-hidden shadow-[0_0_30px_rgba(147,51,234,0.1)] neon-glow">
          {loading.funciones ? (
            <div className="p-8 text-center">
              <div className="flex items-center justify-center gap-3 text-fuchsia-300">
                <MdRefresh className="w-6 h-6 animate-spin" />
                <span className="text-lg animate-pulse">Cargando funciones...</span>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-fuchsia-600/20 via-purple-600/20 to-cyan-600/20 border-b border-purple-500/30">
                  <tr>
                    <th className="px-6 py-4 text-left text-fuchsia-300 font-semibold flex items-center gap-2">
                      <MdMovie className="w-5 h-5" />
                      Película
                    </th>
                    <th className="px-6 py-4 text-left text-purple-300 font-semibold">
                      <div className="flex items-center gap-2">
                        <MdEventSeat className="w-5 h-5" />
                        Sala
                      </div>
                    </th>
                    <th className="px-6 py-4 text-left text-cyan-300 font-semibold">
                      <div className="flex items-center gap-2">
                        <FaCalendarAlt className="w-4 h-4" />
                        Fecha
                      </div>
                    </th>
                    <th className="px-6 py-4 text-left text-yellow-300 font-semibold">
                      <div className="flex items-center gap-2">
                        <MdAccessTime className="w-5 h-5" />
                        Hora
                      </div>
                    </th>
                    <th className="px-6 py-4 text-left text-green-300 font-semibold">
                      <div className="flex items-center gap-2">
                        <MdAttachMoney className="w-5 h-5" />
                        Precio
                      </div>
                    </th>
                    <th className="px-6 py-4 text-left text-pink-300 font-semibold">Acciones</th>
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
                      <tr key={funcion.id} className="border-b border-purple-500/10 hover:bg-purple-500/5 transition-all duration-300 group">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <MdPlayArrow className="w-4 h-4 text-fuchsia-400 group-hover:animate-pulse" />
                            <span className="text-white font-medium">{getPeliculaName(funcion.pelicula_id)}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <MdEventSeat className="w-4 h-4 text-purple-400" />
                            <span className="text-purple-200">{getSalaName(funcion.sala_id)}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <FaCalendarAlt className="w-4 h-4 text-cyan-400" />
                            <span className="text-cyan-200">{funcion.fecha}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <MdAccessTime className="w-4 h-4 text-yellow-400" />
                            <span className="text-yellow-200 font-mono">{funcion.hora}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <MdAttachMoney className="w-4 h-4 text-green-400" />
                            <span className="text-green-200 font-semibold">${funcion.precio}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex gap-2">
                            <button className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white px-4 py-2 rounded-xl text-sm transition-all duration-300 neon-glow-cyan hover-lift font-semibold flex items-center gap-2 group relative overflow-hidden">
                              <div className="absolute inset-0 shimmer-effect opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                              <MdEdit className="w-4 h-4 relative z-10" />
                              <span className="relative z-10">Editar</span>
                            </button>
                            <button className="bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-500 hover:to-pink-500 text-white px-4 py-2 rounded-xl text-sm transition-all duration-300 neon-glow hover-lift font-semibold flex items-center gap-2 group relative overflow-hidden">
                              <div className="absolute inset-0 shimmer-effect opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                              <MdDelete className="w-4 h-4 relative z-10" />
                              <span className="relative z-10">Eliminar</span>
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
      <h2 className="text-3xl font-bold bg-gradient-to-r from-fuchsia-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent flex items-center gap-3">
        🎫 Gestión de Reservas
      </h2>
      <div className="bg-gray-800/50 backdrop-blur-xl rounded-2xl border border-purple-500/30 p-12 text-center shadow-[0_0_30px_rgba(147,51,234,0.1)]">
        <div className="relative">
          <Ticket className="w-20 h-20 text-fuchsia-400 mx-auto mb-6 drop-shadow-[0_0_15px_rgba(217,70,239,0.5)]" />
          <div className="absolute inset-0 w-20 h-20 bg-fuchsia-400/20 rounded-full blur-xl animate-pulse mx-auto"></div>
        </div>
        <p className="text-purple-200 text-lg">🚀 Sistema de reservas en desarrollo</p>
        <p className="text-purple-300 text-sm mt-2">✨ Próximamente disponible</p>
      </div>
    </div>
  );

  const ClientesView = () => (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold bg-gradient-to-r from-fuchsia-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent flex items-center gap-3">
        👥 Gestión de Clientes
      </h2>
      <div className="bg-gray-800/50 backdrop-blur-xl rounded-2xl border border-purple-500/30 p-12 text-center shadow-[0_0_30px_rgba(147,51,234,0.1)]">
        <div className="relative">
          <Users className="w-20 h-20 text-fuchsia-400 mx-auto mb-6 drop-shadow-[0_0_15px_rgba(217,70,239,0.5)]" />
          <div className="absolute inset-0 w-20 h-20 bg-fuchsia-400/20 rounded-full blur-xl animate-pulse mx-auto"></div>
        </div>
        <p className="text-purple-200 text-lg">🚀 Sistema de clientes en desarrollo</p>
        <p className="text-purple-300 text-sm mt-2">✨ Próximamente disponible</p>
      </div>
    </div>
  );

  const VentasView = () => (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold bg-gradient-to-r from-fuchsia-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent flex items-center gap-3">
        📊 Panel de Ventas
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-green-600 via-emerald-600 to-teal-600 rounded-2xl p-8 border border-green-400/30 shadow-[0_0_30px_rgba(34,197,94,0.2)] hover:shadow-[0_0_40px_rgba(34,197,94,0.3)] transition-all duration-300 transform hover:scale-105">
          <div className="relative">
            <CreditCard className="w-16 h-16 text-white mb-4 drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]" />
            <div className="absolute inset-0 w-16 h-16 bg-white/10 rounded-full blur-xl animate-pulse"></div>
          </div>
          <p className="text-green-100 text-lg font-semibold">💰 Ventas Hoy</p>
          <p className="text-4xl font-bold text-white drop-shadow-lg">$12,450</p>
        </div>
        <div className="bg-gradient-to-br from-cyan-600 via-blue-600 to-indigo-600 rounded-2xl p-8 border border-cyan-400/30 shadow-[0_0_30px_rgba(6,182,212,0.2)] hover:shadow-[0_0_40px_rgba(6,182,212,0.3)] transition-all duration-300 transform hover:scale-105">
          <div className="relative">
            <Ticket className="w-16 h-16 text-white mb-4 drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]" />
            <div className="absolute inset-0 w-16 h-16 bg-white/10 rounded-full blur-xl animate-pulse"></div>
          </div>
          <p className="text-cyan-100 text-lg font-semibold">🎫 Boletos Vendidos</p>
          <p className="text-4xl font-bold text-white drop-shadow-lg">85</p>
        </div>
        <div className="bg-gradient-to-br from-fuchsia-600 via-purple-600 to-violet-600 rounded-2xl p-8 border border-fuchsia-400/30 shadow-[0_0_30px_rgba(217,70,239,0.2)] hover:shadow-[0_0_40px_rgba(217,70,239,0.3)] transition-all duration-300 transform hover:scale-105">
          <div className="relative">
            <Users className="w-16 h-16 text-white mb-4 drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]" />
            <div className="absolute inset-0 w-16 h-16 bg-white/10 rounded-full blur-xl animate-pulse"></div>
          </div>
          <p className="text-fuchsia-100 text-lg font-semibold">👥 Clientes Activos</p>
          <p className="text-4xl font-bold text-white drop-shadow-lg">234</p>
        </div>
      </div>
    </div>
  );

  const SalasView = () => (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="slide-in-left">
          <h2 className="text-3xl font-bold bg-gradient-to-r from-fuchsia-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent flex items-center gap-3">
            <MdEventSeat className="w-8 h-8 text-fuchsia-400 float-animation" style={{filter: 'drop-shadow(0 0 10px rgba(217,70,239,0.5))'}} />
            Gestión de Salas
          </h2>
          <p className="text-purple-200 text-lg mt-2">Administra las salas de tus cines</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={loadSalas}
            className="flex items-center gap-3 bg-gradient-to-r from-purple-600 via-fuchsia-600 to-cyan-600 text-white px-6 py-3 rounded-2xl border border-purple-400/30 hover:from-purple-500 hover:via-fuchsia-500 hover:to-cyan-500 transition-all duration-300 neon-glow hover-lift group relative overflow-hidden"
          >
            <div className="absolute inset-0 shimmer-effect opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            <MdRefresh className={`w-5 h-5 relative z-10 ${loading.salas ? 'animate-spin' : 'group-hover:rotate-180'} transition-transform duration-300`} />
            <span className="relative z-10 font-semibold">Actualizar</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-gray-800/50 backdrop-blur-xl rounded-2xl border border-purple-500/30 p-8 space-y-6 neon-glow hover-lift slide-in-left">
          <h3 className="text-2xl font-bold bg-gradient-to-r from-fuchsia-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent flex items-center gap-3">
            {editingItems.sala ? (
              <><MdEdit className="w-7 h-7 text-cyan-400 float-animation" /> Editar Sala</>
            ) : (
              <><MdAdd className="w-7 h-7 text-fuchsia-400 float-animation" /> Registrar Nueva Sala</>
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
              <label className="block text-purple-200 mb-3 font-semibold flex items-center gap-2">
                <MdEventSeat className="w-5 h-5 text-fuchsia-400" />
                Nombre de la Sala
              </label>
              <input
                value={salaForm.nombre}
                onChange={(e) => setSalaForm(prev => ({ ...prev, nombre: e.target.value }))}
                className="w-full p-4 bg-gray-900/50 border-2 border-purple-500/30 rounded-xl text-white placeholder-purple-300/50 focus:outline-none focus:border-fuchsia-400 focus:shadow-[0_0_20px_rgba(217,70,239,0.3)] transition-all duration-300 backdrop-blur-sm"
                placeholder="Ej. Sala Premium 1"
                required
              />
            </div>
            <div>
              <label className="block text-purple-200 mb-3 font-semibold flex items-center gap-2">
                <MdPeople className="w-5 h-5 text-cyan-400" />
                Capacidad
              </label>
              <input
                type="number"
                value={salaForm.capacidad}
                onChange={(e) => setSalaForm(prev => ({ ...prev, capacidad: e.target.value }))}
                className="w-full p-4 bg-gray-900/50 border-2 border-purple-500/30 rounded-xl text-white placeholder-purple-300/50 focus:outline-none focus:border-fuchsia-400 focus:shadow-[0_0_20px_rgba(217,70,239,0.3)] transition-all duration-300 backdrop-blur-sm"
                placeholder="Ej. 150"
                required
              />
            </div>
            <div>
              <label className="block text-purple-200 mb-3 font-semibold flex items-center gap-2">
                <MdCategory className="w-5 h-5 text-yellow-400" />
                Tipo de Sala
              </label>
              <select
                value={salaForm.tipo}
                onChange={(e) => setSalaForm(prev => ({ ...prev, tipo: e.target.value }))}
                className="w-full p-4 bg-gray-900/50 border-2 border-purple-500/30 rounded-xl text-white focus:outline-none focus:border-fuchsia-400 focus:shadow-[0_0_20px_rgba(217,70,239,0.3)] transition-all duration-300 backdrop-blur-sm"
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
              <label className="block text-purple-200 mb-3 font-semibold flex items-center gap-2">
                <MdTheaters className="w-5 h-5 text-green-400" />
                Cine
              </label>
              <select
                value={salaForm.cine_id}
                onChange={(e) => setSalaForm(prev => ({ ...prev, cine_id: e.target.value }))}
                className="w-full p-4 bg-gray-900/50 border-2 border-purple-500/30 rounded-xl text-white focus:outline-none focus:border-fuchsia-400 focus:shadow-[0_0_20px_rgba(217,70,239,0.3)] transition-all duration-300 backdrop-blur-sm"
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
              className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-fuchsia-600 via-purple-600 to-cyan-600 text-white py-5 rounded-2xl font-bold text-xl hover:from-fuchsia-500 hover:via-purple-500 hover:to-cyan-500 transition-all duration-500 neon-glow-pink hover-lift group relative overflow-hidden"
            >
              <div className="absolute inset-0 shimmer-effect opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <MdSave className="w-6 h-6 relative z-10 group-hover:scale-110 transition-transform duration-300" />
              <span className="relative z-10">
                {editingItems.sala ? 'Actualizar Sala' : 'Crear Sala'}
              </span>
              <HiSparkles className="w-5 h-5 relative z-10 group-hover:animate-spin" />
            </button>
          </form>
          {errors.salas && (
            <p className="text-red-400 text-sm">{errors.salas}</p>
          )}
        </div>

        <div className="bg-gray-800/50 backdrop-blur-xl rounded-2xl border border-purple-500/30 p-6 shadow-[0_0_30px_rgba(147,51,234,0.1)]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-2xl font-bold bg-gradient-to-r from-fuchsia-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent flex items-center gap-3">
              <MdEventSeat className="w-6 h-6 text-fuchsia-400 float-animation" />
              Listado de Salas
            </h3>
            {loading.salas && (
              <div className="flex items-center gap-2 text-fuchsia-300">
                <MdRefresh className="w-4 h-4 animate-spin" />
                <span className="text-sm animate-pulse">Cargando...</span>
              </div>
            )}
          </div>
          <div className="space-y-3 max-h-[32rem] overflow-y-auto pr-2">
            {salas.length === 0 && !loading.salas ? (
              <div className="text-gray-400 text-sm text-center py-6">No hay salas disponibles.</div>
            ) : (
              salas.map((sala) => (
                <div key={sala.id} className="bg-gray-900/70 backdrop-blur-sm border border-purple-500/20 rounded-xl p-6 flex flex-col gap-4 hover:border-fuchsia-400/60 hover:shadow-[0_0_30px_rgba(217,70,239,0.4)] transition-all duration-300 hover-lift fade-in-up group">
                  <div>
                    <p className="text-xl font-bold bg-gradient-to-r from-white via-fuchsia-200 to-purple-200 bg-clip-text text-transparent flex items-center gap-2">
                      <MdEventSeat className="w-5 h-5 text-fuchsia-400 group-hover:animate-bounce" />
                      {sala.nombre}
                    </p>
                    <div className="mt-2 space-y-1">
                      <p className="text-purple-300 flex items-center gap-2">
                        <MdPeople className="w-4 h-4 text-cyan-400" />
                        Capacidad: {sala.capacidad} personas
                      </p>
                      <p className="text-purple-300 flex items-center gap-2">
                        <MdCategory className="w-4 h-4 text-yellow-400" />
                        Tipo: {sala.tipo}
                      </p>
                      <p className="text-purple-300 flex items-center gap-2">
                        <MdTheaters className="w-4 h-4 text-green-400" />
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
                      className="flex items-center gap-3 px-5 py-3 text-sm bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white rounded-xl transition-all duration-300 neon-glow-cyan hover-lift group relative overflow-hidden font-semibold"
                    >
                      <div className="absolute inset-0 shimmer-effect opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      <MdEdit className="w-5 h-5 relative z-10 group-hover:rotate-12 transition-transform duration-300" />
                      <span className="relative z-10">Editar</span>
                    </button>
                    <button
                      onClick={() => handleDeleteSala(sala.id)}
                      className="flex items-center gap-3 px-5 py-3 text-sm bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-500 hover:to-pink-500 text-white rounded-xl transition-all duration-300 neon-glow hover-lift group relative overflow-hidden font-semibold"
                    >
                      <div className="absolute inset-0 shimmer-effect opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      <MdDelete className="w-5 h-5 relative z-10 group-hover:scale-110 transition-transform duration-300" />
                      <span className="relative z-10">Eliminar</span>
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
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-fuchsia-900 relative overflow-hidden">
      {/* Efectos de fondo animados */}
      <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 via-fuchsia-500/5 to-cyan-500/5 animate-pulse"></div>
      <div className="absolute top-0 left-1/3 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-0 right-1/3 w-96 h-96 bg-fuchsia-500/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
      
      <Navbar />
      <main className="max-w-7xl mx-auto p-4 md:p-6 lg:p-8 relative z-10">
        {renderView()}
      </main>
    </div>
  );
}