// app.js

// Elementos del DOM
const modal = document.getElementById('modalTyC');
const aceptarBtn = document.getElementById('aceptarTyC');
const closeModalBtn = document.getElementById('closeModalBtn');
const mainContent = document.getElementById('mainContent');
const verTyCModal = document.getElementById('verTyCModal');
const cantidadInput = document.getElementById('cantidad');
const decrementBtn = document.getElementById('decrementBtn');
const incrementBtn = document.getElementById('incrementBtn');
const totalPagarSpan = document.getElementById('totalPagar');
const montoTransferencia = document.getElementById('montoTransferencia');
const codigoReferencia = document.getElementById('codigoReferencia');
const refConcepto = document.getElementById('refConcepto');
const hiddenReferencia = document.getElementById('hiddenReferencia');
const refParticipante = document.getElementById('refParticipante');
const aceptoCheckbox = document.getElementById('aceptoCheckbox');
const form = document.getElementById('formRifa');
const fileInput = document.querySelector('input[name="comprobante"]');
const fileError = document.getElementById('fileError');
const confirmacionDiv = document.getElementById('mensajeConfirmacion');
const confirmacionTexto = document.getElementById('confirmacionTexto');
const telefonoInput = document.getElementById('telefono');

// Constantes - ¡CAMBIA ESTOS VALORES!
const PRECIO_BOLETO = 10; // Precio en euros
const MAX_BOLETOS = 10;   // Máximo por persona
const MIN_BOLETOS = 1;

// Generar código de referencia
function generarReferencia() {
  const hoy = new Date();
  const yyyy = hoy.getFullYear();
  const mm = String(hoy.getMonth() + 1).padStart(2, '0');
  const dd = String(hoy.getDate()).padStart(2, '0');
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `RIFA-${yyyy}${mm}${dd}-${random}`;
}

let referenciaActual = generarReferencia();

// Actualizar referencia
function actualizarReferencia() {
  codigoReferencia.textContent = referenciaActual;
  refConcepto.textContent = referenciaActual;
  hiddenReferencia.value = referenciaActual;
  refParticipante.value = referenciaActual;
}

// Calcular total
function actualizarTotal() {
  let cantidad = parseInt(cantidadInput.value, 10);
  if (isNaN(cantidad) || cantidad < MIN_BOLETOS) cantidad = MIN_BOLETOS;
  if (cantidad > MAX_BOLETOS) cantidad = MAX_BOLETOS;
  cantidadInput.value = cantidad;

  const total = cantidad * PRECIO_BOLETO;
  totalPagarSpan.textContent = `${total} €`;
  montoTransferencia.textContent = `${total} €`;

  localStorage.setItem('cantidadSeleccionada', cantidad);
}

// Inicializar cantidad
function initCantidad() {
  const guardada = localStorage.getItem('cantidadSeleccionada');
  if (guardada) {
    cantidadInput.value = Math.min(MAX_BOLETOS, Math.max(MIN_BOLETOS, parseInt(guardada, 10)));
  } else {
    cantidadInput.value = MIN_BOLETOS;
  }
  actualizarTotal();
}

// Eventos selector
decrementBtn.addEventListener('click', () => {
  cantidadInput.value = Math.max(MIN_BOLETOS, parseInt(cantidadInput.value, 10) - 1);
  actualizarTotal();
});

incrementBtn.addEventListener('click', () => {
  cantidadInput.value = Math.min(MAX_BOLETOS, parseInt(cantidadInput.value, 10) + 1);
  actualizarTotal();
});

cantidadInput.addEventListener('change', actualizarTotal);

// Modal T&C
function abrirModal() {
  modal.classList.remove('hidden');
  document.getElementById('aceptarTyC').focus();
}

function cerrarModal() {
  modal.classList.add('hidden');
}

// Verificar si ya aceptó
const tycAceptado = localStorage.getItem('tycAceptado');
if (!tycAceptado) {
  abrirModal();
  mainContent.classList.add('hidden');
} else {
  mainContent.classList.remove('hidden');
}

aceptarBtn.addEventListener('click', () => {
  localStorage.setItem('tycAceptado', 'true');
  aceptoCheckbox.checked = true;
  cerrarModal();
  mainContent.classList.remove('hidden');
});

closeModalBtn.addEventListener('click', () => {
  if (!aceptoCheckbox.checked) {
    abrirModal();
  } else {
    cerrarModal();
  }
});

verTyCModal.addEventListener('click', (e) => {
  e.preventDefault();
  abrirModal();
});

// Máscara de teléfono
telefonoInput.addEventListener('input', (e) => {
  let x = e.target.value.replace(/\D/g, '').match(/(\d{0,3})(\d{0,3})(\d{0,3})/);
  e.target.value = !x[2] ? x[1] : '(' + x[1] + ') ' + x[2] + (x[3] ? '-' + x[3] : '');
});

// Validación de archivo
fileInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const maxSize = 10 * 1024 * 1024;
  const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];
  if (!allowedTypes.includes(file.type)) {
    fileError.textContent = 'Tipo no permitido. Solo JPG, PNG o PDF.';
    fileInput.value = '';
  } else if (file.size > maxSize) {
    fileError.textContent = 'El archivo supera los 10 MB.';
    fileInput.value = '';
  } else {
    fileError.textContent = '';
  }
});

// Envío del formulario
form.addEventListener('submit', async (e) => {
  e.preventDefault();

  if (!aceptoCheckbox.checked) {
    alert('Debes aceptar los Términos y Condiciones.');
    return;
  }

  const file = fileInput.files[0];
  if (file && file.size > 10 * 1024 * 1024) {
    alert('El archivo no puede superar los 10 MB.');
    return;
  }

  const btn = document.getElementById('btnEnviar');
  btn.disabled = true;
  btn.textContent = 'Enviando...';

  const formData = new FormData(form);

  try {
    const response = await fetch('/', {
      method: 'POST',
      body: formData
    });

    if (response.ok) {
      form.reset();
      document.querySelector('section.bg-white.rounded-2xl.shadow-md.p-6.mb-8:has(form)').classList.add('hidden');
      confirmacionDiv.classList.remove('hidden');

      const nombre = formData.get('nombre');
      const email = formData.get('email');
      confirmacionTexto.innerHTML = `¡Gracias, ${nombre || 'participante'}! Recibimos tu solicitud. Verificaremos tu pago en 24–48 h hábiles y enviaremos tus boletos a ${email || 'tu correo'}.`;

      localStorage.removeItem('cantidadSeleccionada');
      referenciaActual = generarReferencia();
      actualizarReferencia();
    } else {
      alert('Error al enviar. Intenta de nuevo.');
    }
  } catch (error) {
    alert('Error de conexión. Verifica tu internet.');
  } finally {
    btn.disabled = false;
    btn.textContent = '💸 Enviar y marcar como pagado';
  }
});

// Inicialización
initCantidad();
actualizarReferencia();

form.addEventListener('keypress', (e) => {
  if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') e.preventDefault();
});