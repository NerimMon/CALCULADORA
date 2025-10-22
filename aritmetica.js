// arimetica.js

let numero1 = null;
let numero2 = null;
let operation = null;
let state;
let waitingForNextNumber = false;

// 🔄 Nuevas Operaciones Científicas Agregadas (ID 6 y superior)
const OPERACION_SUMA = 1;
const OPERACION_RESTA = 2;
const OPERACION_MULTIPLICACIONA = 3;
const OPERACION_DIVISION = 4;
const OPERACION_PORCENTAJE = 5;
const OPERACION_SENO = 6;
const OPERACION_COSENO = 7;
const OPERACION_TANGENTE = 8;
const OPERACION_RAIZ = 9;
const OPERACION_POTENCIA_2 = 10;
const OPERACION_LOGARITMO = 11;
const OPERACION_INVERSO = 12; // 1/x

// Estados
const ESTADO_INICIAL = 1;
const ESTADO_CAPTURA_A = 2;
const ESTADO_CALCULO = 3;
const ESTADO_CAPTURA_B = 4;
const ESTADO_RESULTADO = 5;

// Acciones
const ACTION_NUMBER = 1;
const ACTION_OPERATION = 2;
const ACTION_RESULT = 3;
const ACTION_CLEAR = 4;
const ACTION_SIGN = 5;
const ACTION_UNARY_OPERATION = 6; // Nuevo: Para operaciones de un solo operando

function load() {
    console.log("Inicializando calculadora científica");
    
    // Configuración de botones numéricos (0-9)
    for(let i = 0; i < 10; i++) {
        let button = document.getElementById("button" + i);
        button.addEventListener("click", function () {
            pressNumber(i);
        });
    }
    
    // Configuración de punto decimal
    let buttonPunto = document.getElementById("buttonPunto");
    buttonPunto.addEventListener("click", function () {
        pressDecimal();
    });

    // Configuración de operadores ARITMÉTICOS
    document.getElementById("buttonSuma").addEventListener("click", () => operate(OPERACION_SUMA));
    document.getElementById("buttonResta").addEventListener("click", () => operate(OPERACION_RESTA));
    document.getElementById("buttonMultiplica").addEventListener("click", () => operate(OPERACION_MULTIPLICACIONA));
    document.getElementById("buttonDivision").addEventListener("click", () => operate(OPERACION_DIVISION));
    document.getElementById("buttonPorcentaje").addEventListener("click", () => handleSpecialOperation(OPERACION_PORCENTAJE));
    
    // Configuración de '='
    document.getElementById("buttonCalcular").addEventListener("click", () => stateMachine(ACTION_RESULT));
    
    // Configuración de 'AC'
    document.getElementById("buttonLimpiar").addEventListener("click", () => stateMachine(ACTION_CLEAR));
    
    // Configuración de '+/-'
    document.getElementById("buttonSigno").addEventListener("click", () => stateMachine(ACTION_SIGN));
    
    // 🧪 Configuración de botones CIENTÍFICOS NUEVOS
    document.getElementById("buttonSeno").addEventListener("click", () => stateMachine(ACTION_UNARY_OPERATION, OPERACION_SENO));
    document.getElementById("buttonCoseno").addEventListener("click", () => stateMachine(ACTION_UNARY_OPERATION, OPERACION_COSENO));
    document.getElementById("buttonTangente").addEventListener("click", () => stateMachine(ACTION_UNARY_OPERATION, OPERACION_TANGENTE));
    document.getElementById("buttonRaiz").addEventListener("click", () => stateMachine(ACTION_UNARY_OPERATION, OPERACION_RAIZ));
    document.getElementById("buttonPotencia2").addEventListener("click", () => stateMachine(ACTION_UNARY_OPERATION, OPERACION_POTENCIA_2));
    document.getElementById("buttonLogaritmo").addEventListener("click", () => stateMachine(ACTION_UNARY_OPERATION, OPERACION_LOGARITMO));
    document.getElementById("buttonInverso").addEventListener("click", () => stateMachine(ACTION_UNARY_OPERATION, OPERACION_INVERSO));

    // Inicializar el estado y el display
    state = ESTADO_INICIAL;
    document.getElementById("display").value = "0";
}


// --- Lógica de Operaciones (Aritméticas existentes) ---

function suma(a, b) { return a + b; }
function resta(a, b) { return a - b; }
function multiplica (a, b) { return a * b; }
function divide (a, b) { return b === 0 ? "Error" : a / b; }
function porcentaje (a, b) { 
    if (b === null || b === undefined) return a / 100;
    return a * (b / 100); 
}

// 🧪 Nuevas Funciones Científicas Unarias
function seno(a) { return Math.sin(a * Math.PI / 180); } // Asume grados
function coseno(a) { return Math.cos(a * Math.PI / 180); } // Asume grados
function tangente(a) { return Math.tan(a * Math.PI / 180); } // Asume grados
function raiz(a) { return a < 0 ? "Error" : Math.sqrt(a); }
function potencia2(a) { return a * a; }
function logaritmo(a) { return a <= 0 ? "Error" : Math.log10(a); }
function inverso(a) { return a === 0 ? "Error" : 1 / a; }


// --- Lógica de Interfaz y Display (Sin cambios en las funciones originales) ---

function getDisplayValue() {
    return document.getElementById("display").value;
}

function setDisplayValue(value) {
    document.getElementById("display").value = value.toString();
}

function pressNumber(i) {
    stateMachine(ACTION_NUMBER);
    let display = getDisplayValue();
    
    if (display === "0" || waitingForNextNumber || display === "Error") {
        setDisplayValue(i.toString());
        waitingForNextNumber = false;
    } else {
        setDisplayValue(display + i.toString());
    }
}

function pressDecimal() {
    stateMachine(ACTION_NUMBER);
    let display = getDisplayValue();
    
    if (waitingForNextNumber) {
        setDisplayValue("0.");
        waitingForNextNumber = false;
    } else if (!display.includes('.')) {
        setDisplayValue(display + ".");
    }
}

function operate(operator) {
    stateMachine(ACTION_OPERATION, operator);
}

function handleSpecialOperation(operator) {
    if (operator === OPERACION_PORCENTAJE) {
        let currentValue = parseFloat(getDisplayValue());
        if (!isNaN(currentValue)) {
            let result;
            if (numero1 !== null && operation !== null && state !== ESTADO_RESULTADO) {
                 // Ejemplo: 50 + 10% -> calcula 10% de 50
                result = numero1 * (currentValue / 100);
            } else {
                 // Ejemplo: 10% -> calcula 10/100
                result = currentValue / 100;
            }
            setDisplayValue(result.toFixed(10).replace(/\.?0+$/, '')); // Limpia decimales
            state = ESTADO_CAPTURA_A; // El resultado es el nuevo número de captura
        }
    }
}

function calcular() {
    if (numero1 === null || getDisplayValue() === "Error") return getDisplayValue();
    
    let n1 = parseFloat(numero1);
    let n2 = parseFloat(numero2 === null ? n1 : numero2); 
    
    let result;
    
    switch(operation) {
        case OPERACION_SUMA: result = suma(n1, n2); break;
        case OPERACION_RESTA: result = resta(n1, n2); break;
        case OPERACION_MULTIPLICACIONA: result = multiplica(n1, n2); break;
        case OPERACION_DIVISION: result = divide(n1, n2); break;
        case OPERACION_PORCENTAJE: result = porcentaje(n1, n2); break;
        default: return n1;
    }
    
    if (typeof result === 'number') {
        return result.toFixed(10).replace(/\.?0+$/, ''); 
    }
    return result;
}

// --- Máquina de Estados (Incrementada) ---

function stateMachine(action, parameter = null) {
    const display = getDisplayValue();
    
    if (action === ACTION_CLEAR) {
        numero1 = null;
        numero2 = null;
        operation = null;
        state = ESTADO_INICIAL;
        waitingForNextNumber = false;
        setDisplayValue("0");
        return;
    }

    if (action === ACTION_SIGN) {
        if (display !== "Error") {
            let currentValue = parseFloat(display);
            if (!isNaN(currentValue)) {
                setDisplayValue((-1 * currentValue).toString());
            }
        }
        return;
    }
    
    // 🧪 LÓGICA AGREGADA PARA OPERACIONES UNARIAS (CIENTÍFICAS)
    if (action === ACTION_UNARY_OPERATION) {
        let currentValue = parseFloat(display);
        let result;
        
        if (isNaN(currentValue) || display === "Error") return;

        switch(parameter) {
            case OPERACION_SENO: result = seno(currentValue); break;
            case OPERACION_COSENO: result = coseno(currentValue); break;
            case OPERACION_TANGENTE: result = tangente(currentValue); break;
            case OPERACION_RAIZ: result = raiz(currentValue); break;
            case OPERACION_POTENCIA_2: result = potencia2(currentValue); break;
            case OPERACION_LOGARITMO: result = logaritmo(currentValue); break;
            case OPERACION_INVERSO: result = inverso(currentValue); break;
            default: return;
        }

        // Actualiza el display, convierte el resultado en el nuevo numero1, y pasa a ESTADO_RESULTADO
        if (typeof result === 'number') {
             result = result.toFixed(10).replace(/\.?0+$/, '');
        }
        setDisplayValue(result);
        numero1 = parseFloat(result);
        state = ESTADO_RESULTADO;
        waitingForNextNumber = true;
        return;
    }
    // ----------------------------------------------------

    if (action === ACTION_NUMBER) {
        if (state === ESTADO_INICIAL || state === ESTADO_RESULTADO) {
            state = ESTADO_CAPTURA_A;
            if (state === ESTADO_RESULTADO) waitingForNextNumber = true;
        } else if (state === ESTADO_CALCULO) {
            state = ESTADO_CAPTURA_B;
            waitingForNextNumber = true;
        }
        return;
    }

    if (action === ACTION_OPERATION) {
        if (state === ESTADO_CAPTURA_A || state === ESTADO_RESULTADO) {
            numero1 = parseFloat(display);
            operation = parameter;
            waitingForNextNumber = true;
            state = ESTADO_CALCULO;
        } else if (state === ESTADO_CALCULO) {
            operation = parameter;
        } else if (state === ESTADO_CAPTURA_B) {
            numero2 = parseFloat(display);
            let result = calcular();
            
            numero1 = result;
            numero2 = null;
            operation = parameter;
            waitingForNextNumber = true;
            state = ESTADO_CALCULO;
            setDisplayValue(result);
        }
        return;
    }

    if (action === ACTION_RESULT) {
        if (numero1 === null) return;
        
        if (state === ESTADO_CALCULO || state === ESTADO_CAPTURA_A) {
            numero2 = parseFloat(display);
        }
        
        let result = calcular();
        
        setDisplayValue(result);
        if (result !== "Error") {
            numero1 = parseFloat(result);
            state = ESTADO_RESULTADO;
            waitingForNextNumber = true;
        } else {
            state = ESTADO_INICIAL;
            numero1 = null;
            numero2 = null;
            operation = null;
        }
        
        return;
    }
}