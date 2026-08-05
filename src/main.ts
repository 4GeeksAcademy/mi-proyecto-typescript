type MatrizAsientos = number[][];
type PosicionAsiento = [number, number];
type ParContiguo = [PosicionAsiento, PosicionAsiento] | null;
type ConteoAsientos = [number, number];
const FILAS_SALA = 8;
const COLUMNAS_SALA = 10;

function inicializarMatrizAsientos(filas = FILAS_SALA, columnas = COLUMNAS_SALA): MatrizAsientos {
  return Array.from({ length: filas }, () => Array(columnas).fill(0));
}

function esPosicionValida(matriz: MatrizAsientos, fila: number, columna: number): boolean {
  const filaValida = fila >= 0 && fila < matriz.length;
  const columnaValida = filaValida && columna >= 0 && columna < matriz[fila].length;
  return filaValida && columnaValida;
}

function reservarAsientoEnMatriz(matriz: MatrizAsientos, fila: number, columna: number): string {
  if (!esPosicionValida(matriz, fila, columna)) {
    return `Fallo: posicion [${fila}, ${columna}] fuera de rango.`;
  }

  if (matriz[fila][columna] === 1) {
    return `Fallo: el asiento [${fila}, ${columna}] ya esta ocupado.`;
  }

  matriz[fila][columna] = 1;
  return `Exito: asiento [${fila}, ${columna}] reservado.`;
}

function contarAsientosEnMatriz(matriz: MatrizAsientos): ConteoAsientos {
  let ocupados = 0;
  let disponibles = 0;

  for (let fila = 0; fila < matriz.length; fila++) {
    for (let columna = 0; columna < matriz[fila].length; columna++) {
      if (matriz[fila][columna] === 1) {
        ocupados++;
      } else {
        disponibles++;
      }
    }
  }

  return [ocupados, disponibles];
}

function buscarPrimerParContiguoHorizontal(matriz: MatrizAsientos): ParContiguo {
  for (let fila = 0; fila < matriz.length; fila++) {
    let columna = 0;

    while (columna < matriz[fila].length - 1) {
      if (matriz[fila][columna] === 0 && matriz[fila][columna + 1] === 0) {
        return [
          [fila, columna],
          [fila, columna + 1],
        ];
      }

      columna++;
    }
  }

  return null;
}

function buscarDosAsientosLibresContiguos(matriz: MatrizAsientos): string {
  const par = buscarPrimerParContiguoHorizontal(matriz);

  if (par) {
    return JSON.stringify({
      encontrado: true,
      mensaje: "Exito: se encontro el primer par de asientos contiguos libres.",
      asientos: par,
    });
  }

  return JSON.stringify({
    encontrado: false,
    mensaje: "No hay asientos contiguos libres en la sala.",
    asientos: null,
  });
}

function construirMatrizTextoConIndices(
  matriz: MatrizAsientos,
  simboloLibre = "l",
  simboloOcupado = "x"
): string {
  if (matriz.length === 0 || matriz[0].length === 0) {
    return "Sala vacia";
  }

  const encabezado = `     ${Array.from(
    { length: matriz[0].length },
    (_, columna) => columna.toString().padStart(2, " ")
  ).join(" ")}`;

  const lineas: string[] = [encabezado];

  for (let fila = 0; fila < matriz.length; fila++) {
    const celdas = matriz[fila]
      .map((valor) => (valor === 1 ? simboloOcupado : simboloLibre).padStart(2, " "))
      .join(" ");

    lineas.push(`${fila.toString().padStart(2, " ")} | ${celdas}`);
  }

  return lineas.join("\n");
}

function imprimirEstadoParaPersonal(matriz: MatrizAsientos, contexto: string): void {
  const [ocupados, disponibles] = contarAsientosEnMatriz(matriz);
  const total = ocupados + disponibles;
  const resultadoJSON = buscarDosAsientosLibresContiguos(matriz);
  const resultado = JSON.parse(resultadoJSON) as {
    encontrado: boolean;
    mensaje: string;
    asientos: [PosicionAsiento, PosicionAsiento] | null;
  };

  console.log("\n================ ESTADO DE SALA ================");
  console.log(`Contexto: ${contexto}`);
  console.log("Leyenda: l = libre, x = ocupado");
  console.log(construirMatrizTextoConIndices(matriz));
  console.log(`Resumen -> Total: ${total}, Ocupados: ${ocupados}, Disponibles: ${disponibles}`);

  if (resultado.encontrado && resultado.asientos) {
    console.log(
      `Sugerencia -> fila ${resultado.asientos[0][0]}, columnas ${resultado.asientos[0][1]} y ${resultado.asientos[1][1]}`
    );
  } else {
    console.log(`Sugerencia -> ${resultado.mensaje}`);
  }

  console.log("=================================================\n");
}

function renderMapaAsientos(matriz: MatrizAsientos): string {
  const columnas = matriz[0]?.length ?? 0;
  const encabezado = Array.from({ length: columnas }, (_, columna) => {
    return `<span class="flex h-8 w-8 items-center justify-center text-xs font-semibold text-slate-500">${columna}</span>`;
  }).join("");

  const filas = matriz
    .map((fila, indiceFila) => {
      const asientos = fila
        .map((valor, indiceColumna) => {
          const ocupado = valor === 1;
          const estilo = ocupado
            ? "bg-rose-500 text-white cursor-not-allowed"
            : "bg-emerald-500 text-white hover:bg-emerald-600";

          return `
            <button
              type="button"
              data-fila="${indiceFila}"
              data-columna="${indiceColumna}"
              ${ocupado ? "disabled" : ""}
              class="h-8 w-8 rounded-md text-xs font-bold transition ${estilo}"
              title="Fila ${indiceFila}, Columna ${indiceColumna}"
            >
              ${valor}
            </button>
          `;
        })
        .join("");

      return `
        <div class="flex items-center gap-2">
          <span class="w-8 text-right text-xs font-semibold text-slate-500">${indiceFila}</span>
          <div class="grid gap-1" style="grid-template-columns: repeat(${columnas}, minmax(0, 1fr));">${asientos}</div>
        </div>
      `;
    })
    .join("");

  return `
    <div class="flex items-center gap-2">
      <span class="w-8"></span>
      <div class="grid gap-1" style="grid-template-columns: repeat(${columnas}, minmax(0, 1fr));">${encabezado}</div>
    </div>
    ${filas}
  `;
}

function renderApp(app: HTMLDivElement, matriz: MatrizAsientos, mensaje = ""): void {
  const [ocupados, disponibles] = contarAsientosEnMatriz(matriz);
  const resultadoBusqueda = JSON.parse(buscarDosAsientosLibresContiguos(matriz)) as {
    encontrado: boolean;
    mensaje: string;
    asientos: [PosicionAsiento, PosicionAsiento] | null;
  };

  const sugerencia = resultadoBusqueda.encontrado && resultadoBusqueda.asientos
    ? `Sugerencia: fila ${resultadoBusqueda.asientos[0][0]}, columnas ${resultadoBusqueda.asientos[0][1]} y ${resultadoBusqueda.asientos[1][1]}.`
    : resultadoBusqueda.mensaje;

  app.innerHTML = `
    <section class="w-full max-w-4xl rounded-3xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/60">
      <h1 class="text-2xl font-extrabold tracking-tight text-slate-900">Gestor de Asientos de Cine</h1>
      <p class="mt-2 text-sm text-slate-600">Haz clic en un asiento verde para reservarlo.</p>

      <div class="mt-4 flex flex-wrap gap-4 text-sm">
        <span class="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-emerald-700">
          <span class="h-3 w-3 rounded-full bg-emerald-500"></span> Disponible (0)
        </span>
        <span class="inline-flex items-center gap-2 rounded-full bg-rose-50 px-3 py-1 text-rose-700">
          <span class="h-3 w-3 rounded-full bg-rose-500"></span> Ocupado (1)
        </span>
      </div>

      <div class="mt-5 rounded-2xl bg-slate-100 p-4">
        <div class="mx-auto mb-4 h-2 w-52 rounded-full bg-slate-300"></div>
        <p class="mb-4 text-center text-xs font-semibold uppercase tracking-wider text-slate-500">Pantalla</p>
        <div class="space-y-1 font-mono">${renderMapaAsientos(matriz)}</div>
      </div>

      <div class="mt-5 grid gap-2 text-sm text-slate-700 sm:grid-cols-2">
        <p>Total de asientos: <strong>${ocupados + disponibles}</strong></p>
        <p>Ocupados: <strong>${ocupados}</strong></p>
        <p>Disponibles: <strong>${disponibles}</strong></p>
        <p>${sugerencia}</p>
      </div>

      <p class="mt-4 min-h-6 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-700">${mensaje || "Selecciona un asiento para comenzar."}</p>
    </section>
  `;
}

function iniciarAplicacionWeb(): void {
  const app = document.querySelector<HTMLDivElement>("#app");

  if (!app) {
    return;
  }

  const matriz = inicializarMatrizAsientos(FILAS_SALA, COLUMNAS_SALA);
  renderApp(app, matriz);
  imprimirEstadoParaPersonal(matriz, "Inicio del sistema");

  app.addEventListener("click", (evento) => {
    const elemento = evento.target;

    if (!(elemento instanceof HTMLButtonElement)) {
      return;
    }

    const fila = Number(elemento.dataset.fila);
    const columna = Number(elemento.dataset.columna);

    if (Number.isNaN(fila) || Number.isNaN(columna)) {
      return;
    }

    const mensaje = reservarAsientoEnMatriz(matriz, fila, columna);
    renderApp(app, matriz, mensaje);
    imprimirEstadoParaPersonal(matriz, `Intento de reserva en [${fila}, ${columna}]`);
  });
}

function ejecutarDemoConsola(): void {
  const matriz = inicializarMatrizAsientos(FILAS_SALA, COLUMNAS_SALA);

  imprimirEstadoParaPersonal(matriz, "Estado inicial");

  console.log(reservarAsientoEnMatriz(matriz, 0, 0));
  console.log(reservarAsientoEnMatriz(matriz, 0, 1));
  console.log(reservarAsientoEnMatriz(matriz, 0, 0));
  console.log(reservarAsientoEnMatriz(matriz, 12, 3));

  imprimirEstadoParaPersonal(matriz, "Estado despues de reservas de prueba");

  const resultadoBusqueda = JSON.parse(buscarDosAsientosLibresContiguos(matriz)) as {
    encontrado: boolean;
    mensaje: string;
    asientos: [PosicionAsiento, PosicionAsiento] | null;
  };

  if (resultadoBusqueda.encontrado && resultadoBusqueda.asientos) {
    console.log(
      `Busqueda horizontal -> Primer par libre en fila ${resultadoBusqueda.asientos[0][0]} columnas ${resultadoBusqueda.asientos[0][1]} y ${resultadoBusqueda.asientos[1][1]}`
    );
  } else {
    console.log(`Busqueda horizontal -> ${resultadoBusqueda.mensaje}`);
  }
}

if (typeof document !== "undefined") {
  import("./style.css").then(() => {
    iniciarAplicacionWeb();
  });
} else {
  ejecutarDemoConsola();
}

export {};
