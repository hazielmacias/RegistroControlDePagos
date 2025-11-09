// ========================================
// SISTEMA DE MENSUALIDADES CON FIREBASE
// ========================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-app.js";
import { 
    getFirestore,
    collection, 
    addDoc, 
    Timestamp
} from 'https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js';

// ========================================
// CONFIGURACIÓN DE FIREBASE
// ========================================
const firebaseConfig = {
    apiKey: "AIzaSyBeY6ricPR3I3aHXgsR13src-q3eULS4A0",
    authDomain: "formulariomensualidad.firebaseapp.com",
    projectId: "formulariomensualidad",
    storageBucket: "formulariomensualidad.firebasestorage.app",
    messagingSenderId: "145595734950",
    appId: "1:145595734950:web:24152db2aa45fb32bf0d67"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const COLLECTION_NAME = 'mensualidadesRegistros';

// Elementos del DOM
const form = document.getElementById('registrationForm');
const fileInput = document.getElementById('comprobante');
const fileLabel = document.getElementById('fileLabel');
const filePreview = document.getElementById('filePreview');
const previewImage = document.getElementById('previewImage');
const fileNameText = document.getElementById('fileNameText');
const changeImageBtn = document.getElementById('changeImageBtn');
const deleteImageBtn = document.getElementById('deleteImageBtn');

// Elementos de concepto de pago
const conceptoPagoSelect = document.getElementById('conceptoPago');
const otroConceptoContainer = document.getElementById('otroConceptoContainer');
const otroConceptoInput = document.getElementById('otroConcepto');
const mesContainer = document.getElementById('mesContainer');
const mesInput = document.getElementById('mes');
const fechaAsignadaContainer = document.getElementById('fechaAsignadaContainer');
const fechaAsignadaInput = document.getElementById('fechaAsignada');

// Elementos de tipo de pago
const tipoPagoSelect = document.getElementById('tipoPago');
const cantidadEfectivoContainer = document.getElementById('cantidadEfectivoContainer');
const recibioContainer = document.getElementById('recibioContainer');
const cantidadEfectivoInput = document.getElementById('cantidadEfectivo');
const recibioInput = document.getElementById('recibio');

// ========================================
// FUNCIONES DE FIRESTORE
// ========================================

/**
 * Guarda un nuevo registro en Firestore
 */
async function guardarRegistro(registro) {
    try {
        const docRef = await addDoc(collection(db, COLLECTION_NAME), {
            ...registro,
            timestamp: Timestamp.now()
        });
        console.log('✅ Registro guardado con ID:', docRef.id);
        return docRef.id;
    } catch (error) {
        console.error('❌ Error al guardar registro:', error);
        throw error;
    }
}

// ========================================
// UTILIDADES
// ========================================

/**
 * Muestra/oculta la pantalla de carga
 */
function toggleLoadingScreen(mostrar) {
    const loadingScreen = document.getElementById('loadingScreen');
    if (loadingScreen) {
        if (mostrar) {
            loadingScreen.style.display = 'flex';
            loadingScreen.offsetHeight; // Force reflow
            loadingScreen.classList.add('active');
        } else {
            loadingScreen.classList.remove('active');
            setTimeout(() => {
                loadingScreen.style.display = 'none';
            }, 300);
        }
    }
}

/**
 * Muestra una notificación temporal
 */
function mostrarNotificacion(mensaje, tipo = 'success') {
    const notif = document.createElement('div');
    notif.className = `notification ${tipo}`;
    notif.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            ${tipo === 'success' 
                ? '<polyline points="20 6 9 17 4 12"></polyline>' 
                : '<line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>'
            }
        </svg>
        <span>${mensaje}</span>
    `;
    document.body.appendChild(notif);
    
    setTimeout(() => {
        notif.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notif.remove(), 300);
    }, 3500);
}

// ========================================
// VALIDACIÓN
// ========================================

function showError(fieldId, message) {
    const errorElement = document.getElementById(`error${fieldId}`);
    const inputElement = document.getElementById(fieldId.toLowerCase()) || 
                         document.getElementById(fieldId.charAt(0).toLowerCase() + fieldId.slice(1));
    
    if (errorElement) {
        errorElement.textContent = message;
        errorElement.classList.add('active');
    }
    
    if (inputElement) {
        inputElement.classList.add('error');
    }
}

function clearError(fieldId) {
    const errorElement = document.getElementById(`error${fieldId}`);
    const inputElement = document.getElementById(fieldId.toLowerCase()) || 
                         document.getElementById(fieldId.charAt(0).toLowerCase() + fieldId.slice(1));
    
    if (errorElement) {
        errorElement.textContent = '';
        errorElement.classList.remove('active');
    }
    
    if (inputElement) {
        inputElement.classList.remove('error');
    }
}

function clearAllErrors() {
    const errorIds = ['Nombre', 'Categoria', 'Ciudad', 'Contacto', 'TipoPago', 'Concepto', 'OtroConcepto', 
                      'Mes', 'Monto', 'FechaAsignada', 'Fecha', 'Folio', 'Comprobante', 'CantidadEfectivo', 'Recibio'];
    errorIds.forEach(id => clearError(id));
}

function validateForm() {
    clearAllErrors();
    let isValid = true;
    
    // Validar nombre
    const nombreCompleto = document.getElementById('nombreCompleto').value.trim();
    if (!nombreCompleto) {
        showError('Nombre', 'El nombre es obligatorio');
        isValid = false;
    } else if (nombreCompleto.length < 3) {
        showError('Nombre', 'El nombre debe tener al menos 3 caracteres');
        isValid = false;
    }
    
    // Validar categoría
    const categoria = document.getElementById('categoria').value;
    if (!categoria) {
        showError('Categoria', 'Debes seleccionar una categoría');
        isValid = false;
    }
    
    // Validar ciudad
    const ciudad = document.getElementById('ciudad').value.trim();
    if (!ciudad) {
        showError('Ciudad', 'La ciudad es obligatoria');
        isValid = false;
    } else if (ciudad.length < 2) {
        showError('Ciudad', 'La ciudad debe tener al menos 2 caracteres');
        isValid = false;
    }
    
    // Validar contacto
    const contacto = document.getElementById('contacto').value.trim();
    if (!contacto) {
        showError('Contacto', 'El teléfono es obligatorio');
        isValid = false;
    } else if (contacto.length !== 10) {
        showError('Contacto', 'El teléfono debe tener exactamente 10 dígitos');
        isValid = false;
    } else if (!/^\d+$/.test(contacto)) {
        showError('Contacto', 'El teléfono solo debe contener números');
        isValid = false;
    }
    
    // Validar tipo de pago
    const tipoPago = document.getElementById('tipoPago').value;
    if (!tipoPago) {
        showError('TipoPago', 'Debes seleccionar el tipo de pago');
        isValid = false;
    }
    
    // Validar concepto de pago
    const conceptoPago = document.getElementById('conceptoPago').value;
    if (!conceptoPago) {
        showError('Concepto', 'Debes seleccionar el concepto de pago');
        isValid = false;
    }
    
    // Validar "Otro concepto" si está seleccionado
    if (conceptoPago === 'Otro') {
        const otroConcepto = document.getElementById('otroConcepto').value.trim();
        if (!otroConcepto) {
            showError('OtroConcepto', 'Debes especificar el concepto');
            isValid = false;
        } else if (otroConcepto.length < 3) {
            showError('OtroConcepto', 'El concepto debe tener al menos 3 caracteres');
            isValid = false;
        }
    }
    
    // Validar mes solo si es "Mensualidad"
    if (conceptoPago === 'Mensualidad') {
        const mes = document.getElementById('mes').value;
        if (!mes) {
            showError('Mes', 'Debes seleccionar el mes');
            isValid = false;
        }
        
        // Validar fecha asignada solo si es "Mensualidad"
        const fechaAsignada = document.getElementById('fechaAsignada').value;
        if (!fechaAsignada) {
            showError('FechaAsignada', 'Debes seleccionar la fecha asignada');
            isValid = false;
        }
    }
    
    // Validar monto
    const monto = document.getElementById('monto').value;
    if (!monto || parseFloat(monto) <= 0) {
        showError('Monto', 'El monto debe ser mayor a 0');
        isValid = false;
    }
    
    // Validar fecha de pago
    const fechaPago = document.getElementById('fechaPago').value;
    if (!fechaPago) {
        showError('Fecha', 'La fecha de pago es obligatoria');
        isValid = false;
    }
    
    // Validar folio (solo si NO es efectivo)
    const folioComprobante = document.getElementById('folioComprobante').value.trim();
    if (tipoPago !== 'Efectivo') {
        if (!folioComprobante) {
            showError('Folio', 'El folio del comprobante es obligatorio');
            isValid = false;
        } else if (folioComprobante.length < 3) {
            showError('Folio', 'El folio debe tener al menos 3 caracteres');
            isValid = false;
        }
    }
    
    // Validar comprobante (solo si NO es efectivo)
    const comprobanteFile = fileInput.files[0];
    if (tipoPago !== 'Efectivo') {
        if (!comprobanteFile) {
            showError('Comprobante', 'Debes seleccionar un comprobante de pago');
            isValid = false;
        } else if (!comprobanteFile.type.startsWith('image/')) {
            showError('Comprobante', 'El comprobante debe ser una imagen');
            isValid = false;
        }
    }
    
    // Validar campos de efectivo solo si el tipo de pago es "Efectivo"
    if (tipoPago === 'Efectivo') {
        const cantidadEfectivo = document.getElementById('cantidadEfectivo').value;
        if (cantidadEfectivo === '' || cantidadEfectivo === null) {
            showError('CantidadEfectivo', 'Debes ingresar la cantidad en efectivo');
            isValid = false;
        } else if (parseFloat(cantidadEfectivo) < 0) {
            showError('CantidadEfectivo', 'La cantidad no puede ser negativa');
            isValid = false;
        }
        
        const recibio = document.getElementById('recibio').value;
        if (!recibio) {
            showError('Recibio', 'Debes seleccionar quién recibió el pago');
            isValid = false;
        }
    }
    
    return isValid;
}

// ========================================
// PREPARAR INFO DE IMAGEN
// ========================================
function prepareImageInfo(file) {
    return {
        nombreArchivo: file.name,
        tipo: file.type,
        tamano: file.size,
        ultimaModificacion: new Date(file.lastModified).toISOString()
    };
}

// ========================================
// EVENTOS DEL FORMULARIO
// ========================================

// MOSTRAR/OCULTAR CAMPO "TIPO DE PAGO"
if (tipoPagoSelect) {
    tipoPagoSelect.addEventListener('change', (e) => {
        const folioContainer = document.getElementById('folioComprobante').closest('.form-field');
        const comprobanteContainer = document.getElementById('comprobante').closest('.form-field');
        const folioInput = document.getElementById('folioComprobante');
        
        if (e.target.value === 'Efectivo') {
            // Mostrar campos de efectivo
            cantidadEfectivoContainer.classList.remove('hidden');
            recibioContainer.classList.remove('hidden');
            cantidadEfectivoInput.setAttribute('required', 'required');
            recibioInput.setAttribute('required', 'required');
            
            // Ocultar folio y comprobante
            if (folioContainer) folioContainer.classList.add('hidden');
            if (comprobanteContainer) comprobanteContainer.classList.add('hidden');
            folioInput.removeAttribute('required');
            fileInput.removeAttribute('required');
            folioInput.value = '';
            fileInput.value = '';
            
            // Limpiar preview de imagen
            previewImage.src = '';
            fileNameText.textContent = '';
            if (filePreview) filePreview.classList.add('hidden');
            if (fileLabel) fileLabel.style.display = 'flex';
            
            clearError('Folio');
            clearError('Comprobante');
        } else {
            // Mostrar folio y comprobante
            if (folioContainer) folioContainer.classList.remove('hidden');
            if (comprobanteContainer) comprobanteContainer.classList.remove('hidden');
            folioInput.setAttribute('required', 'required');
            fileInput.setAttribute('required', 'required');
            
            // Ocultar campos de efectivo
            cantidadEfectivoContainer.classList.add('hidden');
            recibioContainer.classList.add('hidden');
            cantidadEfectivoInput.removeAttribute('required');
            recibioInput.removeAttribute('required');
            cantidadEfectivoInput.value = '';
            recibioInput.value = '';
            clearError('CantidadEfectivo');
            clearError('Recibio');
        }
    });
}

// MOSTRAR/OCULTAR CAMPOS SEGÚN CONCEPTO DE PAGO
if (conceptoPagoSelect) {
    conceptoPagoSelect.addEventListener('change', (e) => {
        const valorConcepto = e.target.value;
        
        // Mostrar "Otro Concepto" si selecciona "Otro"
        if (valorConcepto === 'Otro') {
            otroConceptoContainer.classList.remove('hidden');
            otroConceptoInput.setAttribute('required', 'required');
        } else {
            otroConceptoContainer.classList.add('hidden');
            otroConceptoInput.removeAttribute('required');
            otroConceptoInput.value = '';
            clearError('OtroConcepto');
        }
        
        // Mostrar "Mes" y "Fecha Asignada" SOLO si es "Mensualidad"
        if (valorConcepto === 'Mensualidad') {
            mesContainer.classList.remove('hidden');
            mesInput.setAttribute('required', 'required');
            fechaAsignadaContainer.classList.remove('hidden');
            fechaAsignadaInput.setAttribute('required', 'required');
        } else {
            mesContainer.classList.add('hidden');
            mesInput.removeAttribute('required');
            mesInput.value = '';
            clearError('Mes');
            fechaAsignadaContainer.classList.add('hidden');
            fechaAsignadaInput.removeAttribute('required');
            fechaAsignadaInput.value = '';
            clearError('FechaAsignada');
        }
    });
}

// MOSTRAR PREVIEW DE IMAGEN
if (fileInput) {
    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            // Verificar que es una imagen
            if (!file.type.startsWith('image/')) {
                mostrarNotificacion('Por favor selecciona solo imágenes', 'error');
                fileInput.value = '';
                return;
            }

            // Crear preview
            const reader = new FileReader();
            reader.onload = (event) => {
                previewImage.src = event.target.result;
                fileNameText.textContent = file.name;
                fileLabel.style.display = 'none';
                filePreview.classList.remove('hidden');
            };
            reader.readAsDataURL(file);
        }
    });
}

// CAMBIAR IMAGEN
if (changeImageBtn) {
    changeImageBtn.addEventListener('click', () => {
        fileInput.click();
    });
}

// ELIMINAR IMAGEN
if (deleteImageBtn) {
    deleteImageBtn.addEventListener('click', () => {
        fileInput.value = '';
        previewImage.src = '';
        fileNameText.textContent = '';
        filePreview.classList.add('hidden');
        fileLabel.style.display = 'flex';
    });
}

// VALIDACIÓN DE TELÉFONO
const contactoInput = document.getElementById('contacto');
if (contactoInput) {
    contactoInput.addEventListener('input', (e) => {
        // Solo permite números
        e.target.value = e.target.value.replace(/[^0-9]/g, '');
        
        // Limita a 10 dígitos
        if (e.target.value.length > 10) {
            e.target.value = e.target.value.slice(0, 10);
        }
    });
}

// LIMPIAR ERRORES AL ESCRIBIR
const fieldsToWatch = [
    { id: 'nombreCompleto', error: 'Nombre' },
    { id: 'categoria', error: 'Categoria' },
    { id: 'ciudad', error: 'Ciudad' },
    { id: 'contacto', error: 'Contacto' },
    { id: 'tipoPago', error: 'TipoPago' },
    { id: 'conceptoPago', error: 'Concepto' },
    { id: 'otroConcepto', error: 'OtroConcepto' },
    { id: 'mes', error: 'Mes' },
    { id: 'monto', error: 'Monto' },
    { id: 'fechaAsignada', error: 'FechaAsignada' },
    { id: 'fechaPago', error: 'Fecha' },
    { id: 'folioComprobante', error: 'Folio' },
    { id: 'comprobante', error: 'Comprobante' },
    { id: 'cantidadEfectivo', error: 'CantidadEfectivo' },
    { id: 'recibio', error: 'Recibio' }
];

fieldsToWatch.forEach(field => {
    const element = document.getElementById(field.id);
    if (element) {
        const eventType = element.tagName === 'SELECT' ? 'change' : 'input';
        element.addEventListener(eventType, () => clearError(field.error));
    }
});

// ========================================
// ENVÍO DEL FORMULARIO
// ========================================

if (form) {
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        console.log('📋 Formulario enviado, iniciando proceso...');
        
        // Validar formulario
        if (!validateForm()) {
            console.log('❌ Validación fallida');
            const firstError = document.querySelector('.error-message.active');
            if (firstError) {
                firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
            return;
        }
        
        console.log('✅ Validación exitosa');
        
        // Mostrar pantalla de carga
        toggleLoadingScreen(true);
        const tiempoInicio = Date.now();
        
        try {
            // Obtener datos del formulario
            const nombreCompleto = document.getElementById('nombreCompleto').value.trim();
            const categoria = document.getElementById('categoria').value;
            const ciudad = document.getElementById('ciudad').value.trim();
            const contacto = document.getElementById('contacto').value.trim();
            const tipoPago = document.getElementById('tipoPago').value;
            const conceptoPago = document.getElementById('conceptoPago').value;
            const otroConcepto = conceptoPago === 'Otro' ? document.getElementById('otroConcepto').value.trim() : '';
            const mes = conceptoPago === 'Mensualidad' ? document.getElementById('mes').value : null;
            const monto = parseFloat(document.getElementById('monto').value);
            const fechaAsignada = conceptoPago === 'Mensualidad' ? document.getElementById('fechaAsignada').value : null;
            const fechaPago = document.getElementById('fechaPago').value;
            const folioComprobante = tipoPago !== 'Efectivo' ? document.getElementById('folioComprobante').value.trim() : 'N/A';
            const cantidadEfectivo = tipoPago === 'Efectivo' ? parseFloat(document.getElementById('cantidadEfectivo').value) : 0;
            const recibio = tipoPago === 'Efectivo' ? document.getElementById('recibio').value : 'N/A';
            const comprobanteFile = tipoPago !== 'Efectivo' ? fileInput.files[0] : null;
            
            // Preparar información del comprobante
            let comprobanteInfo = null;
            if (comprobanteFile) {
                comprobanteInfo = prepareImageInfo(comprobanteFile);
            }
            
            // Preparar datos para Firestore
            const registroData = {
                nombreCompleto,
                categoria,
                ciudad,
                contacto,
                tipoPago,
                conceptoPago: conceptoPago === 'Otro' ? otroConcepto : conceptoPago,
                conceptoPagoOriginal: conceptoPago,
                mes,
                monto,
                fechaAsignada: fechaAsignada ? `Día ${fechaAsignada} de cada mes` : null,
                fechaPago,
                folioComprobante,
                cantidadEfectivo,
                recibio,
                comprobante: comprobanteInfo,
                fechaCreacion: new Date().toISOString()
            };
            
            console.log('💾 Guardando registro en Firestore...');
            await guardarRegistro(registroData);
            
            // Esperar mínimo 2 segundos para mostrar la pantalla de carga
            const tiempoTranscurrido = Date.now() - tiempoInicio;
            const tiempoRestante = Math.max(0, 2000 - tiempoTranscurrido);
            await new Promise(resolve => setTimeout(resolve, tiempoRestante));
            
            // Ocultar pantalla de carga
            toggleLoadingScreen(false);
            
            // Pequeño delay para suavizar la transición
            setTimeout(() => {
                // Mostrar notificación de éxito
                mostrarNotificacion('Registro guardado correctamente');
                
                // Limpiar formulario
                form.reset();
                fileInput.value = '';
                previewImage.src = '';
                fileNameText.textContent = '';
                if (filePreview) {
                    filePreview.classList.add('hidden');
                }
                if (fileLabel) {
                    fileLabel.style.display = 'flex';
                }
                if (otroConceptoContainer) {
                    otroConceptoContainer.classList.add('hidden');
                }
                if (mesContainer) {
                    mesContainer.classList.add('hidden');
                }
                if (cantidadEfectivoContainer) {
                    cantidadEfectivoContainer.classList.add('hidden');
                }
                if (recibioContainer) {
                    recibioContainer.classList.add('hidden');
                }
                if (fechaAsignadaContainer) {
                    fechaAsignadaContainer.classList.add('hidden');
                }
                
                // Mostrar campos de folio y comprobante nuevamente
                const folioContainer = document.getElementById('folioComprobante').closest('.form-field');
                const comprobanteContainer = document.getElementById('comprobante').closest('.form-field');
                if (folioContainer) folioContainer.classList.remove('hidden');
                if (comprobanteContainer) comprobanteContainer.classList.remove('hidden');
                
                clearAllErrors();
            }, 200);
            
            console.log('✅ Proceso completado exitosamente');
            
        } catch (error) {
            console.error('❌ Error:', error);
            
            // Esperar mínimo 2 segundos incluso en caso de error
            const tiempoTranscurrido = Date.now() - tiempoInicio;
            const tiempoRestante = Math.max(0, 2000 - tiempoTranscurrido);
            await new Promise(resolve => setTimeout(resolve, tiempoRestante));
            
            toggleLoadingScreen(false);
            mostrarNotificacion('Error al guardar. Intenta de nuevo.', 'error');
        }
    });
}

// ========================================
// ESTABLECER FECHA MÁXIMA COMO HOY
// ========================================
const fechaPagoInput = document.getElementById('fechaPago');
if (fechaPagoInput) {
    const today = new Date().toISOString().split('T')[0];
    fechaPagoInput.setAttribute('max', today);
}

// ========================================
// INICIALIZACIÓN
// ========================================
console.log('🏈 Sistema de Mensualidades - Teotihuacán');
console.log('✅ Firebase inicializado correctamente');
console.log('📝 Formulario listo para recibir registros');