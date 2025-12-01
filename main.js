// fila.js

const readline = require("readline");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

// Helper pra usar pergunta() com async/await
function perguntar(pergunta) {
  return new Promise((resolve) => {
    rl.question(pergunta, (resposta) => resolve(resposta));
  });
}

// ===== SIMULAÇÃO =====
function simular(n, chegadas, servicos) {
  const temposChegada = [];
  const temposInicio = [];
  const temposFim = [];
  const esperas = [];
  const filaMomento = [];

  // 1) transformar intervalos em tempos de chegada acumulados
  let acumulado = 0;
  for (const tempo of chegadas) {
    acumulado += tempo;
    temposChegada.push(acumulado);
  }

  // 2) calcular início, fim de atendimento e espera
  for (let i = 0; i < n; i++) {
    let inicio;
    if (i === 0) {
      inicio = temposChegada[0];
    } else {
      inicio = Math.max(temposChegada[i], temposFim[i - 1]);
    }

    const fim = inicio + servicos[i];

    temposInicio.push(inicio);
    temposFim.push(fim);
    esperas.push(inicio - temposChegada[i]); // espera = início - chegada
  }

  // 3) tamanho da fila no momento da chegada de cada cliente
  for (let i = 0; i < n; i++) {
    let fila = 0;
    for (let j = 0; j < i; j++) {
      if (temposFim[j] > temposChegada[i]) {
        fila++;
      }
    }
    filaMomento.push(fila);
  }

  return {
    temposChegada,
    temposInicio,
    temposFim,
    esperas,
    filaMomento,
  };
}

// ===== MÉTRICAS =====
function calcularMetricas(chegadas, servicos, esperas, fila) {
  const intervaloMedio =
    chegadas.reduce((soma, v) => soma + v, 0) / chegadas.length;

  const duracaoMedia =
    servicos.reduce((soma, v) => soma + v, 0) / servicos.length;

  const esperaMedia =
    esperas.reduce((soma, v) => soma + v, 0) / esperas.length;

  const filaMedia = fila.reduce((soma, v) => soma + v, 0) / fila.length;

  return {
    intervaloMedio,
    duracaoMedia,
    esperaMedia,
    filaMedia,
  };
}

// ===== TABELA =====
function mostrarTabela(temposChegada, temposInicio, temposFim, esperas, fila) {
  console.log("\n===== TABELA DE SIMULAÇÃO =====");
  console.log("Cliente | Chegada | Início Atend. | Fim Atend. | Espera | Fila");
  console.log("----------------------------------------------------------------");

  for (let i = 0; i < temposChegada.length; i++) {
    const linha =
      String(i + 1).padStart(7) +
      " | " +
      temposChegada[i].toFixed(2).padStart(7) +
      " | " +
      temposInicio[i].toFixed(2).padStart(14) +
      " | " +
      temposFim[i].toFixed(2).padStart(10) +
      " | " +
      esperas[i].toFixed(2).padStart(6) +
      " | " +
      String(fila[i]).padStart(4);

    console.log(linha);
  }
}

// ===== MAIN (com perguntas para a pessoa) =====
async function main() {
  console.log("=== SIMULADOR DE FILA (JavaScript) ===\n");

  // 1) quantidade de clientes
  let n;
  while (true) {
    const resp = await perguntar("Quantidade de clientes: ");
    const valor = parseInt(resp.trim(), 10);

    if (Number.isInteger(valor) && valor > 0) {
      n = valor;
      break;
    } else {
      console.log("❌ Digite um número inteiro positivo.\n");
    }
  }

  // 2) intervalos entre chegadas
  let chegadas;
  while (true) {
    const resp = await perguntar(
      "\nInforme os intervalos entre chegadas (separados por espaço). Ex: 3 4 2 5\n> "
    );

    const partes = resp.trim().split(/\s+/).filter(Boolean);
    const numeros = partes.map((p) => Number(p));

    const valido =
      numeros.length === n && numeros.every((v) => !Number.isNaN(v));

    if (!valido) {
      console.log(
        `❌ Você deve informar exatamente ${n} valores numéricos.\n`
      );
      continue;
    }

    chegadas = numeros;
    break;
  }

  // 3) durações do atendimento
  let servicos;
  while (true) {
    const resp = await perguntar(
      "\nInforme as durações do atendimento (separadas por espaço). Ex: 5 4 6 3\n> "
    );

    const partes = resp.trim().split(/\s+/).filter(Boolean);
    const numeros = partes.map((p) => Number(p));

    const valido =
      numeros.length === n && numeros.every((v) => !Number.isNaN(v));

    if (!valido) {
      console.log(
        `❌ Você deve informar exatamente ${n} valores numéricos.\n`
      );
      continue;
    }

    servicos = numeros;
    break;
  }

  // roda simulação
  const {
    temposChegada,
    temposInicio,
    temposFim,
    esperas,
    filaMomento,
  } = simular(n, chegadas, servicos);

  // calcula métricas
  const {
    intervaloMedio,
    duracaoMedia,
    esperaMedia,
    filaMedia,
  } = calcularMetricas(chegadas, servicos, esperas, filaMomento);

  // mostra resultados
  mostrarTabela(temposChegada, temposInicio, temposFim, esperas, filaMomento);

  console.log("\n===== MÉTRICAS =====");
  console.log(
    `Intervalo médio entre chegadas: ${intervaloMedio.toFixed(2)}`
  );
  console.log(`Duração média do atendimento:  ${duracaoMedia.toFixed(2)}`);
  console.log(`Tempo médio de espera:         ${esperaMedia.toFixed(2)}`);
  console.log(`Tamanho médio da fila:         ${filaMedia.toFixed(2)}`);

  rl.close();
}

main().catch((err) => {
  console.error("Erro inesperado:", err);
  rl.close();
});
