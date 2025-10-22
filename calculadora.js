console.log("Hola mundo de la calculadora");

let numero1;
let numero2;
let operation;
let state;

// Operaciones
const OPERACION_SUMA = 1;
const OPERACION_RESTA = 2;
const OPERACION_MULTIPLICACIONA = 3;
const OPERACION_DIVISION = 4;
const OPERACION_PORCENTAJE = 5;

// Estados
const ESTADO_INICIAL = 1;
const ESTADO_CAPTURA_A = 2;
const ESTADO_CALCULO = 3; // Operador seleccionado, esperando el primer dígito de N2
const ESTADO_CAPTURA_B = 4;
const ESTADO_RESULTADO = 5;

// Acciones
const ACTION_NUMBER = 1;
const ACTION_OPERATION = 2;
const ACTION_RESULT = 3;
const ACTION_CLEAR = 4;

function load() {
    console.log("Inicializando calculadora");
    
    // CORRECCIÓN: Inicializar variables al cargar
    numero1 = 0;
    numero2 = null;
    document.getElementById("display").value = "0";

    for(let i=0; i<10; i++) {
        let button = document.getElementById("button"+i);
        button.addEventListener("click", function () {
            pressNumber(i);
        });
    }
    let buttonPunto = document.getElementById("buttonPunto");
    buttonPunto.addEventListener("click", function () {
        addDisplay(".")
    });

    let buttonSuma = document.getElementById("buttonSuma");
    buttonSuma.addEventListener("click", function() {
        operate(OPERACION_SUMA);
    });
    let buttonResta = document.getElementById("buttonResta");
    buttonResta.addEventListener("click", function () {
        operate(OPERACION_RESTA);
    });
    let buttonMultiplica = document.getElementById("buttonMultiplica");
    buttonMultiplica.addEventListener("click",function () {
        operate(OPERACION_MULTIPLICACIONA);
    });
    let buttonDivide = document.getElementById("buttonDivision");
    buttonDivide.addEventListener("click", function () {
        operate(OPERACION_DIVISION);
    });
    let buttonPorcentaje = document.getElementById("buttonPorcentaje");
    buttonPorcentaje.addEventListener("click", function () {
        operate(OPERACION_PORCENTAJE)
    });
    let buttonCalcular = document.getElementById("buttonCalcular");
    buttonCalcular.addEventListener("click", function () {
        stateMachine(ACTION_RESULT);
    });
    
    // AGREGADO: Evento para el botón de Borrar (AC)
    let buttonLimpiar = document.getElementById("buttonLimpiar");
    buttonLimpiar.addEventListener("click", function () {
        stateMachine(ACTION_CLEAR);
    });
    
    state = ESTADO_INICIAL;
}


///////// Funciones de la calculadora

function suma(a, b) {
    return a+b;
}

function resta(a, b) {
    return a - b;
}

function multiplica (a, b) {
    return a * b;
}

function divide (a, b) {
    // CORRECCIÓN: Manejar la división por cero
    if (b === 0) return "Error";
    return a/b;
}

function porcentaje (a, b) {
    return a * b / 100;
}

//// Funciones de la interfaz de la calculadora

function pressNumber(i) {
    console.log("Presionando numero: "+i+" - state: "+state)
    stateMachine(ACTION_NUMBER);
    addDisplay(i);
}

function cleanDisplay() {
    let display = document.getElementById("display");
    display.value = "";
}

function addDisplay(value) {
    console.log("Agregando al display: "+value)
    let display = document.getElementById("display");
    let currentValue = display.value;
    
    // CORRECCIÓN CLAVE: Si estamos esperando el segundo número (ESTADO_CALCULO) o después de un resultado,
    // reiniciamos el display, y el estado debe cambiar a ESTADO_CAPTURA_B
    if (state === ESTADO_CALCULO || state === ESTADO_RESULTADO) {
        if (value === ".") {
             display.value = "0.";
        } else {
             display.value = value;
        }
        // CRÍTICO: Cambia el estado para que los siguientes números se concatenen
        if (state === ESTADO_CALCULO) {
            state = ESTADO_CAPTURA_B;
        }
        return; // Termina aquí después de reiniciar
    }
    
    // Manejar el "0" inicial y la concatenación
    if (currentValue === "0" && value !== ".") {
        display.value = value;
    } 
    // Evitar múltiples puntos decimales
    else if (value === "." && currentValue.includes(".")) {
        return;
    }
    else {
        display.value = display.value + value;
    }
}

function operate(operator) {
    console.log("Presionando operacion: "+operator+" - state: "+state)
    stateMachine(ACTION_OPERATION, operator);
}

function stateMachine(action, parameter) {
    let displayValue = document.getElementById("display").value;
    
    // AGREGADO: Manejar la acción de Borrar (AC)
    if (action == ACTION_CLEAR) {
        numero1 = 0;
        numero2 = null;
        operation = null;
        state = ESTADO_INICIAL;
        document.getElementById("display").value = "0";
        return;
    }

    if(state == ESTADO_INICIAL && action == ACTION_NUMBER) {
        state = ESTADO_CAPTURA_A;
    } 
    // CORRECCIÓN: Permite la entrada continua de N1
    else if(state == ESTADO_CAPTURA_A && action == ACTION_NUMBER) {
        state = ESTADO_CAPTURA_A;
    } 
    // CRÍTICO: Captura N1 y espera N2
    else if(state == ESTADO_CAPTURA_A && action == ACTION_OPERATION) {
        state = ESTADO_CALCULO;
        operation = parameter;
        // CORRECCIÓN: Usar parseFloat para manejar decimales
        numero1 = parseFloat(displayValue); 
    } 
    // Permite cambiar la operación antes de capturar N2
    else if (state == ESTADO_CALCULO && action == ACTION_OPERATION) {
        operation = parameter; 
        state = ESTADO_CALCULO;
    }  
    // CRÍTICO: Lógica de la captura de N2 después de una operación o resultado
    // El cambio de estado a ESTADO_CAPTURA_B ahora ocurre en addDisplay, 
    // pero mantenemos esta lógica de transición por si hace falta.
    else if ((state == ESTADO_CALCULO || state == ESTADO_RESULTADO) && action == ACTION_NUMBER) {
        console.log("cambiando a estado de capturando segundo numero");
        // state = ESTADO_CAPTURA_B; // Esta línea se mueve a addDisplay
    } 
    // Lógica de Cálculo con OPERACIÓN o RESULTADO
    else if (state == ESTADO_CAPTURA_B 
             && (action == ACTION_OPERATION || action == ACTION_RESULT)) {
        
        // CORRECCIÓN: Usar parseFloat
        numero2 = parseFloat(displayValue); 
        let resultado = calcular(); 

        // Manejar encadenamiento de operaciones
        if (action == ACTION_OPERATION) {
            numero1 = resultado;
            operation = parameter;
            state = ESTADO_CALCULO;
        } 
        // Manejar el resultado final con '='
        else {
            state = ESTADO_RESULTADO;
            numero1 = resultado;
        }
    } 
    // AGREGADO: Caso especial N1 + = (usa N1 como N2)
    else if (state == ESTADO_CALCULO && action == ACTION_RESULT) {
        numero2 = numero1;
        state = ESTADO_RESULTADO;
        numero1 = calcular();
    }
}

function calcular() {
    console.log("Calculando: "+numero1+" --- "+numero2+" --- "+ state+" --- "+operation);
    let resultado;
    const a = parseFloat(numero1);
    // Usar N2 si existe, o usar N1 (para repetición de '=').
    const b = (numero2 !== null) ? parseFloat(numero2) : a; 

    // CORRECCIÓN: Agregadas todas las operaciones
    if(operation === OPERACION_SUMA) {
        resultado = suma(a, b);
    } else if (operation === OPERACION_RESTA) {
        resultado = resta(a, b);
    } else if (operation === OPERACION_MULTIPLICACIONA) {
        resultado = multiplica(a, b);
    } else if (operation === OPERACION_DIVISION) {
        resultado = divide(a, b);
    } else if (operation === OPERACION_PORCENTAJE) {
        resultado = porcentaje(a, b);
    } else {
        resultado = a;
    }

    // Manejo de error
    if (resultado === "Error" || isNaN(resultado)) {
        document.getElementById("display").value = "Error";
        return 0;
    }
    
    // CORRECCIÓN: Manejar precisión de punto flotante de JS y actualizar el display
    resultado = parseFloat(resultado.toFixed(8));
    document.getElementById("display").value = resultado;

    
    
    // Retorna el resultado para que stateMachine pueda encadenar
    return resultado;
}
